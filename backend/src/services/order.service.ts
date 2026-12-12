import { prisma } from "../config/prisma.js";
import ApiError from "../utils/ApiError.js";
import { calculateTotals } from "../utils/cart.utils.js";
import type { PlaceOrderData, AdminOrdersQuery, OrdersQuery } from "../schemas/order.schema.js";
import { assertTransition } from "../utils/order-status.utils.js";

//1. This block finds the customer's cart and protects it while we process their order.
export const placeOrder = async (userId: number, data: PlaceOrderData) => {
  return await prisma.$transaction(async (tx) => {
    //1. Finds the customer's cart.
   
    const cart = await tx.carts.findUnique({
      where: { user_id: userId },
    });

    if (!cart) {
      throw new ApiError(400, "Cart is empty");
    }

    //It tells PostgreSQL: "I'm processing this cart for checkout. Don't let another transaction modify this cart until I'm finished."
    await tx.$queryRaw`
      SELECT id FROM carts
      WHERE id = ${cart.id}
      FOR UPDATE
    `;

    // 2. Fetch all products currently in the customer's cart, along with their latest database details.
    const cartItems = await tx.cart_items.findMany({
      where: { cart_id: cart.id },
      include: {
        menu_items: {
          select: {
            id: true,
            name: true,
            price: true,
            is_available: true,
          },
        },
      },
    });

    if (cartItems.length === 0) {
      throw new ApiError(400, "Your cart is empty");
    }

    // 3. Check item availability

    //Loops through every cart item.
    for (const item of cartItems) {
      //checks the latest availability from the database.
      if (!item.menu_items.is_available) {
        throw new ApiError(
          400,
          `${item.menu_items.name} is currently unavailable`,
        );
      }
    }

    // 4. calulate order subtotal n total
    //Calculate the actual bill using current database prices and enforce the minimum order value of ₹100.
    const subtotalPaise = cartItems.reduce((sum, item) => {
      const pricePaise = item.menu_items.price
        .mul(100) //Converts the Prisma Decimal price from rupees to paise.
        .toNumber();

      return sum + pricePaise * item.quantity;
    }, 0);

    const totals = calculateTotals(subtotalPaise);

    if (totals.subtotalPaise < 10000) {
      throw new ApiError(400, "Minimum order value is ₹100");
    }

    // 5. delivery address

    let addressSnapshot;

    // Customer selects a saved address
    if (data.addressId !== undefined) {
      const address = await tx.addresses.findFirst({
        where: {
          id: data.addressId,
          user_id: userId,
        },
      });

      if (!address) {
        throw new ApiError(404, "Address not found");
      }

      addressSnapshot = {
        fullName: address.full_name,
        phone: address.phone,
        line1: address.line1,
      landmark: address.landmark ?? null,
        city: address.city,
        pincode: address.pincode,
      };
    }

    //Customer enters a new address
    // Takes these address details from data -> Copies them into addressSnapshot -> Prepares the address to be saved with the order.
    else {
      addressSnapshot = {
        //! is TypeScript's non-null assertion operator. it says ro JS "Trust me, this value is present here."
        fullName: data.fullName!,
        phone: data.phone!,
        line1: data.line1!,
       landmark: data.landmark ?? null, 
        city: data.city!,
        pincode: data.pincode!,
      };
    }

    // GENERATE A UNIQUE , SEQUENTIAL ORDER NUMBER FOR EVERY ORDER

    //Generate today's date in Indian Standard Time.
    const date = new Date()
      .toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
      .replaceAll("-", "");

    //Create the order prefix, e.g. BRG-20261209-.
    const orderPrefix = `BRG-${date}-`;

    // Prevent two concurrent transactions from generating the same daily sequence.
   await tx.$queryRaw`
  SELECT 1::int AS locked
  FROM (
    SELECT pg_advisory_xact_lock(hashtext(${orderPrefix})::bigint)
  ) AS lock_result
`;

// const dbInfo = await tx.$queryRaw`
//   SELECT
//     current_database() AS database,
//     current_schema() AS schema,
//     current_setting('search_path') AS search_path
// `;

// console.log("Transaction DB:", dbInfo);

    // Find the highest order sequence generated for today.
 // Find the highest order sequence generated for today.
const sequenceRows = await tx.$queryRaw<{ sequence: number }[]>`
  SELECT COALESCE(
    MAX(SPLIT_PART(order_number, '-', 3)::INTEGER),
    0
  )::INTEGER AS sequence
  FROM orders
  WHERE order_number ~ ('^' || ${orderPrefix})
`;



    //Increment it by one.
    const nextSequence = sequenceRows[0].sequence + 1;

    //Generate the final order number.
    const orderNumber = `${orderPrefix}${String(nextSequence).padStart(4, "0")}`;



    // 6. create order order items and status history

    //Creates the main order record containing customer ID, address snapshot, bill, payment method and status.
    const order = await tx.orders.create({
      data: {
        order_number: orderNumber,
        user_id: userId,
        address_snapshot: addressSnapshot,
        subtotal: (subtotalPaise / 100).toFixed(2),
        delivery_fee: (totals.deliveryFeePaise / 100).toFixed(2),
        tax: (totals.taxPaise / 100).toFixed(2),
        total: (totals.totalPaise / 100).toFixed(2),
        payment_method: data.paymentMethod,
        status: "PLACED",
        note: data.note,
      },
    });

    //Creates a separate database record for each purchased item.
    // we preserve the purchase-time details, if the prices or names changes in future but must show what was it in past originally
    await tx.order_items.createMany({
      data: cartItems.map((item) => ({
        order_id: order.id,
        menu_item_id: item.menu_items.id,
        name_snapshot: item.menu_items.name,
        price_snapshot: item.menu_items.price,
        quantity: item.quantity,
        line_total: item.menu_items.price.mul(item.quantity),
      })),
    });

    // Records the initial status PLACED and who placed the order.
    // This gives us a history when the order status changes later.
    await tx.order_status_history.create({
      data: {
        order_id: order.id,
        status: "PLACED",
        changed_by: userId,
        
      },
    });


    // 7. Clear cart and return the order
    //Once the order is successfully created, we need to:
    // 1.Remove the purchased items from the customer's cart
    //2. Return the newly created order with its items and status history.

    //We keep the cart itself. We only empty it.
    await tx.cart_items.deleteMany({
      where: {
        cart_id: cart.id,
      },
    });

    return await tx.orders.findUnique({
      where: {
        id: order.id,
      },
      include: {
        order_items: true,
        order_status_history: true,
      },
    });
  });
};


// listOrders(), Fetch the logged-in customer's orders.
//The customer needs a My Orders page showing their order history.

export const listOrders = async (userId: number, query: OrdersQuery) => {

const orders = await prisma.orders.findMany({
    where: {
        user_id: userId //Only this customer's orders.
    },
    orderBy: {
        created_at: "desc" //Newest orders first.
    },
    
    skip: (query.page - 1) * query.limit,  //Skip orders from previous pages.
    take: query.limit,  //Fetch only the requested number.
   include:{
     _count: {
    select: {
        order_items: true
    }
}
   }
});

// pagination stuff
const totalItems = await prisma.orders.count({
    where: {
        user_id: userId
    }
});

const totalPages = Math.ceil(totalItems / query.limit);
return {
    items: orders,
    pagination: {
        currentPage: query.page,
        limit: query.limit,
        totalItems,
        totalPages
    }
};
};

// getOrder() When a customer clicks an order in My Orders, this service fetches its complete details.
export const getOrder = async (userId: number, orderId: number) => {

const order = await prisma.orders.findFirst({
    where: {
        id: orderId,
        user_id: userId
    },
    include: {
        order_items: true,
        order_status_history: {
            orderBy: {
                changed_at: "asc"
            }
        }
    }
});

if (!order) {
    throw new ApiError(404, "Order not found");
}

return order;

};

// cancel order

export const  cancelOrder = async (userId: number, orderId: number) => {
  //Cancellation requires two transactional database operations, either both pass together, else one fail, both are rolled:
  //1. Update the order status to CANCELLED 2. insert a CANCELLED record into status history record
return await prisma.$transaction(async (tx) => {

  // Check whether the order belongs to the customer and is cancellable 
  // Updates only if all three conditions match.
  const result = await tx.orders.updateMany({
    where: {
        id: orderId,
        user_id: userId,
        status: "PLACED"
    },
    data: {
      //decides what changes to make.
        status: "CANCELLED"
    }
});

// out of above 3 conditions , If even one condition fails, result.count becomes 0.
if (result.count === 0) {
    const order = await tx.orders.findFirst({
        where: {
            id: orderId,
            user_id: userId
        },
        select: {
            id: true
        }
    });

    // Order doesn't exist or belongs to someone else → 404
    if (!order) {
        throw new ApiError(404, "Order not found");
    }

    //Order exists but status isn't PLACED → 400
    throw new ApiError(400, "Only placed orders can be cancelled");
}

//Changing the order's current status isn't enough. We also need a permanent record of that change.
await tx.order_status_history.create({
    data: {
        order_id: orderId,
        status: "CANCELLED",
        changed_by: userId
    }
});

// Return the updated order
// After cancellation, the frontend should receive the updated order, including:
// New status: CANCELLED , order items, complete status history
const updatedOrder = await tx.orders.findUnique({
    where: {
        id: orderId
    },
    include: {
        order_items: true,
        order_status_history: {
            orderBy: {
                changed_at: "asc"
            }
        }
    }
});

if (!updatedOrder) {
    throw new ApiError(404, "Order not found");
}

return updatedOrder;


});
}


// listAdminOrders()
//fetches every customer's orders for ADMIN, applies optional filters, sorts newest first, and paginates
// FLOW :Receive filters → Build database conditions → Fetch matching orders → Count all matching orders → Return orders with pagination details.
// listAdminOrders() only fetches and displays order data. It does not modify orders or their statuses.
export const listAdminOrders = async (query: AdminOrdersQuery) => {
  //  //Purpose: Decide WHAT orders to find, EX:PLACED, with date to
  const where = {
    ...(query.status && {
      status: { in: query.status },
    }),
    ...(query.date && {
      created_at: {
        gte: new Date(`${query.date}T00:00:00+05:30`),
        lt: new Date(
          new Date(`${query.date}T00:00:00+05:30`).getTime() +
            24 * 60 * 60 * 1000
        ),
      },
    }),
  };

  const [orders, totalItems] = await prisma.$transaction([
    prisma.orders.findMany({
    // The database returns orders matching your filters.(Get order and customer details)
      where,
      orderBy: { created_at: "desc" },

      //Control how many orders appear on one page
      skip: (query.page - 1) * query.limit,
      take: query.limit,
      include: {
        users: {
          select: {
            name: true,
            phone: true,
          },
        },
         order_items: {
    select: {
      //We use snapshots because historical orders must not change when the shop updates its menu later.
      name_snapshot: true,
      quantity: true,
      price_snapshot: true,
      line_total: true,
    },
  },
      },
    }),
    prisma.orders.count({ where }),
  ]);

  //Return data to admin dashboard
  return {
    items: orders,
    pagination: {
      currentPage: query.page,
      limit: query.limit,
      totalItems,
      totalPages: Math.ceil(totalItems / query.limit),
    },
  };
};

//getAdminOrder()
//etches one complete order, including customer details, items, and status history. if missing order -> 404

export const getAdminOrder = async (orderId: number) => {
  const order = await prisma.orders.findUnique({
    where: { id: orderId },
    include: {
      users: {
        select: {
          name: true,
          email: true,
          phone: true,
        },
      },
      order_items: true,
      order_status_history: {
        orderBy: { changed_at: "asc" },
        include: {
          users: {
            select: { name: true },
          },
        },
      },
    },
  });

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  return order;
};

//UpdateAdminOrderStatus():
//The order update and history record happen in the same transaction. If either fails, neither is saved.

export const updateAdminOrderStatus = async (
  adminId: number,
  orderId: number,
  nextStatus: string
) => {
  return prisma.$transaction(async (tx) => {
    const order = await tx.orders.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new ApiError(404, "Order not found");
    }

    //Validate the transition
    //We don't allow the shop owner to skip steps or reopen completed orders.
    assertTransition(order.status, nextStatus);

    //Updates the order's status.
    const updated = await tx.orders.updateMany({
      where: {
        id: orderId,
        status: order.status,  // avoid overwrite the status
      },
      data: {
        status: nextStatus,
        updated_at: new Date(),
      },
    });

    //Check whether the update succeeded
    if (updated.count === 0) {
      throw new ApiError(400, "Order status changed. Please try again.");
    }

    //Save status history
    await tx.order_status_history.create({
      data: {
        order_id: orderId,
        status: nextStatus,
        changed_by: adminId,
      },
    });

    return tx.orders.findUnique({
      where: { id: orderId },
      include: {
        order_items: true,
        order_status_history: {
          orderBy: { changed_at: "asc" },
        },
      },
    });
  });
};