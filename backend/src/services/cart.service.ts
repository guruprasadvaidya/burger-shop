
import { prisma } from "../config/prisma.js";
import ApiError from "../utils/ApiError.js";
import { calculateTotals } from "../utils/cart.utils.js";

// 1. This upsert() performs READ + CREATE:
// Cart exists → returns the existing cart (READ). else ,Cart doesn't exist → creates a new cart (CREATE)  including its items and current menu details
// this upsert manages the customer's cart.
export const getCart = async (userId: number) => {
  // Find the customer's cart; if found, return it unchanged; otherwise, create one.
  const cart = await prisma.carts.upsert({
    where: {
      user_id: userId,
    },
    update: {},
    create: {
      user_id: userId,
    },
    // fetched its existing cart items and their current menu details (name, price, image).
    //include only fetches related records. It does NOT create cart items or menu items.
    include: {
      cart_items: {
        include: {
          menu_items: {
            select: {
              name: true,
              price: true,
              image_url: true,
            },
          },
        },
      },
    },
  });

  // Calculate subtotal in paise using current menu prices and item quantities.

  //We are looping through all cart items.
  const subtotalPaise = cart.cart_items.reduce((sum, item) => {
    // reduce()  is Previous total + Current item's total = New total.

    //Converts the current menu item's price from rupees to paise.
    const pricePaise = item.menu_items.price.mul(100).toNumber();

    return sum + pricePaise * item.quantity;
  }, 0); //Starting value

  // Calculate delivery fee, tax and final total.
  const totals = calculateTotals(subtotalPaise);

  // This block transforms database records and calculated amounts into the final JSON-friendly cart response
  return {
    //map() only transforms the data; it doesn't modify the database.
    items: cart.cart_items.map((item) => ({
      id: item.id,
      menuItemId: item.menu_item_id,
      name: item.menu_items.name,
      price: item.menu_items.price.toFixed(2),
      image: item.menu_items.image_url,
      quantity: item.quantity,
      lineTotal: item.menu_items.price.mul(item.quantity).toFixed(2),
    })),
    subtotal: (totals.subtotalPaise / 100).toFixed(2),
    deliveryFee: (totals.deliveryFeePaise / 100).toFixed(2),
    tax: (totals.taxPaise / 100).toFixed(2),
    total: (totals.totalPaise / 100).toFixed(2), // Convert paise to rupees and format to 2 decimal places , Example: 13500 paise → ₹135.00
  };
};

// 2. addItem(), Add a menu item to the customer's cart, or increase its quantity if it already exists, without allowing the resulting quantity to exceed 10

export const addItem = async (
  userId: number,
  menuItemId: number,
  quantity: number,
) => {
  //Ensure all database operations for adding an item succeed together or roll back together if something fails.
  return prisma.$transaction(async (tx) => {
    // Find or create the customer's cart.
    const cart = await tx.carts.upsert({
      where: {
        user_id: userId,
      },
      update: {},
      create: {
        user_id: userId,
      },
    });

    // Locks the customer's cart so simultaneous requests cannot modify it at the same time.
    await tx.$queryRaw`
      SELECT id FROM carts
      WHERE id = ${cart.id}
      FOR UPDATE
    `;

    // Check whether the menu item exists and is available.
    const menuItem = await tx.menu_items.findUnique({
      where: {
        id: menuItemId,
      },
    });

    if (!menuItem) {
      throw new ApiError(404, "Menu item not found");
    }

    if (!menuItem.is_available) {
      throw new ApiError(400, "Menu item is currently unavailable");
    }

    // Check whether this menu item already exists in the customer's cart.
    const existingItem = await tx.cart_items.findUnique({
      where: {
        cart_id_menu_item_id: {
          cart_id: cart.id,
          menu_item_id: menuItemId,
        },
      },
    });

    // Calculate the resulting quantity and enforce the maximum limit.
    const newQuantity = (existingItem?.quantity ?? 0) + quantity;

    if (newQuantity > 10) {
      throw new ApiError(400, "Maximum quantity per item is 10");
    }

    // Create the cart item or update its existing quantity.
    // upsert manages individual items inside that cart.
    return tx.cart_items.upsert({
      where: {
        cart_id_menu_item_id: {
          cart_id: cart.id,
          menu_item_id: menuItemId,
        },
      },
      update: {
        quantity: newQuantity,
      },
      create: {
        cart_id: cart.id,
        menu_item_id: menuItemId,
        quantity: newQuantity,
      },
      include: {
        menu_items: {
          select: {
            name: true,
            price: true,
            image_url: true,
          },
        },
      },
    });
  });
};


// 3. updateItem()
//Purpose: Update an item's quantity; if quantity is 0, remove it.
// means from the card directly customer can add or minus the quanity of items in the cart thats it, so customer needs to just clicks on the + or - buttons of that quantity thats it!
// It does not add a new food item. That's addItem()'s job.

export const updateItem = async (
  userId: number,
  itemId: number,
  quantity: number
) => {
  return prisma.$transaction(async (tx) => {

    // Find the customer's cart.
    const cart = await tx.carts.findUnique({
      where: {
        user_id: userId,
      },
    });

    if (!cart) {
      throw new ApiError(404, "Cart item not found");
    }

    // Lock the cart to prevent conflicting simultaneous updates(acciednet double clicking).
    await tx.$queryRaw`
      SELECT id FROM carts
      WHERE id = ${cart.id}
      FOR UPDATE
    `;

 

    // Verify that this item belongs to the specifc customer's cart.
    // to prevent one customer to not modify another customers cart item
    const cartItem = await tx.cart_items.findFirst({
      where: {
        id: itemId,
        cart_id: cart.id,
      },
    });

    if (!cartItem) {
      throw new ApiError(404, "Cart item not found");
    }


    // Quantity zero means remove the item.
    if (quantity === 0) {
      return tx.cart_items.delete({
        where: {
          id: cartItem.id,
        },
      });
    }

    // Update the existing item's quantity byupdating the existing row, and dont create another row.
    return tx.cart_items.update({
      where: {
        id: cartItem.id,
      },
      data: {
        quantity,
      },
    });
  });
};


// removeItem ()
// purpose :: remove a specific food item from the customers cart

export const removeItem = async (
  userId: number,
  itemId: number
) => {
  return prisma.$transaction(async (tx) => {

    // Find the customer's cart.
    const cart = await tx.carts.findUnique({
      where: {
        user_id: userId,
      },
    });

    if (!cart) {
      throw new ApiError(404, "Cart item not found");
    }

    // Lock the cart to prevent conflicting simultaneous updates.
    await tx.$queryRaw`
      SELECT id FROM carts
      WHERE id = ${cart.id}
      FOR UPDATE
    `;

    // Remove only the requested item belonging to this customer's cart.
    const result = await tx.cart_items.deleteMany({
      where: {
        id: itemId,
        cart_id: cart.id,
      },
    });

    if (result.count === 0) {
      throw new ApiError(404, "Cart item not found");
    }

 return { deletedCount: result.count };
  });
};


// clearCart()
// Remove all food items from the customer's cart in one request, while keeping the cart record.

export const clearCart = async (userId: number) => {
  return prisma.$transaction(async (tx) => {

    // Find the customer's cart.
    const cart = await tx.carts.findUnique({
      where: {
        user_id: userId,
      },
    });

    if (!cart) {
      throw new ApiError(404, "Cart not found");
    }

    // Lock the cart.
    await tx.$queryRaw`
      SELECT id FROM carts
      WHERE id = ${cart.id}
      FOR UPDATE
    `;

    // Delete all items from the cart.
    const result = await tx.cart_items.deleteMany({
      where: {
        cart_id: cart.id,
      },
    });

    return { deletedCount: result.count };
  });
};
