import { prisma } from "../config/prisma.js";
import ApiError from "../utils/ApiError.js";
import type { MenuItemData, MenuItemsQuery } from "../schemas/menu.schema.js"; //import type imports something used only for TypeScript checking.A TypeScript type doesn't exist in the JavaScript runtime after compilation.
import type { Prisma } from "../generated/prisma/client.js";

// *** Public menu operations

//describes exactly what the getAllCategories  function does which we are importing in menu.controller file.
export const getAllCategories = async () => {
  //Fetches all categories from the database that is findMany do.
  const categories = await prisma.categories.findMany();

  //// Returns the fetched categories to the controller.
  return categories;
};

export const getMenuItemById = async (menuItemId: number) => {
  const menuItem = await prisma.menu_items.findUnique({
    where: {
      id: menuItemId,
    },
  });

  if (!menuItem) {
    throw new ApiError(404, "menu item not found");
  }

  return menuItem;
};

export const getAllMenuItems = async (query: MenuItemsQuery) => {
  //// Prisma's type that ensures our menu_items database filters are valid.
  const where: Prisma.menu_itemsWhereInput = {
    ...(query.category && {
      categories: {
        is: {
          name: {
            equals: query.category,

            mode: "insensitive",
          },
        },
      },
    }),
    ...(query.search && {
      name: {
        contains: query.search,
        mode: "insensitive",
      },
    }),
    ...(query.featured !== undefined && {
      is_featured: query.featured,
    }),
  };

  //menuItems = actual records for the requested page.
  const menuItems = await prisma.menu_items.findMany({
    include: {
      categories: true,
    },
    //If category exists → spread the filter into the object.
    //If category doesn't exist → query.category && {...} evaluates to undefined.

    /* 
where → filter records.
orderBy → sort records by ID ascending.
skip → skip records from previous pages.
take → fetch the requested number.

*/
    where: where,

    orderBy: {
      id: "asc",
    },

    skip: (query.page - 1) * query.limit,
    take: query.limit,
  });
  //totalItems = total matching records across all pages.
  const totalItems = await prisma.menu_items.count({
    where: where,
  });
  const totalPages = Math.ceil(totalItems / query.limit);

  return {
    items: menuItems,
    pagination: {
      currentPage: query.page,
      limit: query.limit,
      totalItems: totalItems,
      totalPages: totalPages,
    },
  };
};

// **** ADMIN MENU MANAGEMENT

// create Item :When the admin adds a new burger through the dashboard, this function saves it in the menu_items table.

export const createItem = async (data: MenuItemData) => {
  // 1. Check whether the category exists
  const category = await prisma.categories.findUnique({
    where: {
      id: data.categoryId,
    },
  });

  // 2. If not, throw a 404 ApiError

  if (!category) {
    throw new ApiError(404, "category not found");
  }

  // 3. Create the menu item using Prisma

  const newItem = await prisma.menu_items.create({
    data: {
      name: data.name,
      description: data.description,
      price: data.price,
      category_id: data.categoryId,
      image_url: data.imageUrl,
      is_veg: data.isVeg,
    },
  });

  // 4. Return the created item

  return newItem;
};

// updateItem :Let the admin edit an existing menu item's details without deleting and recreating it.

export const updateItem = async (menuItemId: number, data: MenuItemData) => {
  //because we want to retrieve an existing menu item by primary key i.e  ID
  const menuItem = await prisma.menu_items.findUnique({
    where: {
      id: menuItemId,
    },
  });

  if (!menuItem) {
    throw new ApiError(404, "Menu Item not found");
  }

  //An admin might move a burger from one category to another.
  const category = await prisma.categories.findUnique({
    where: {
      id: data.categoryId,
    },
  });

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  // exact update operation
  //The admin has selected an existing burger and submitted its new details. We need to save those changes in PostgreSQL.

  const updatedItem = await prisma.menu_items.update({
    //where identifies which menu item to update.
    where: {
      id: menuItemId,
    },
    //data contains what changes to make.
    data: {
      // Updated fields go here
      name: data.name,
      description: data.description,
      price: data.price,
      category_id: data.categoryId,
      image_url: data.imageUrl,
      is_veg: data.isVeg,
    },
  });

  return updatedItem;
};

// setAvailability() : The admin wants to temporarily stop selling a burger without deleting it.
// ex:Ingredients run out → admin switches it to false, when arrives swithc back to true

export const setAvailability = async (
  menuItemId: number,
  isAvailable: boolean,
) => {
  const menuItem = await prisma.menu_items.findUnique({
    where: {
      id: menuItemId,
    },
  });

  if (!menuItem) {
    throw new ApiError(404, "Menu Item not found");
  }

  const updateItem = await prisma.menu_items.update({
    where: {
      id: menuItemId,
    },
    data: {
      is_available: isAvailable,
    },
  });
  return updateItem;
};

// deleteItem
export const deleteItem = async (menuItemId: number) => {
  return prisma.$transaction(async (tx) => {
    // 1. Check whether the menu item exists
    const menuItem = await tx.menu_items.findUnique({
      where: { id: menuItemId },
    });

    if (!menuItem) {
      throw new ApiError(404, "Menu item not found");
    }

    // 2. Check whether this item is used in any order
    const orderItemCount = await tx.order_items.count({
      where: { menu_item_id: menuItemId },
    });

    // 3. If used in orders, soft delete it
    if (orderItemCount > 0) {
      const updatedItem = await tx.menu_items.update({
        where: { id: menuItemId },
        data: { is_available: false },
      });

      return {
        message: "Menu item marked as unavailable",
        data: updatedItem,
      };
    }

    // 4. Otherwise, remove associated cart items first
    await tx.cart_items.deleteMany({
      where: { menu_item_id: menuItemId },
    });

    // 5. Hard delete the menu item
    await tx.menu_items.delete({
      where: { id: menuItemId },
    });

    return {
      message: "Menu item deleted successfully",
      data: null,
    };
  });
};
