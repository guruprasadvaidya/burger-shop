import { prisma } from  "../config/prisma.js";
import ApiError from "../utils/ApiError.js";

//describes exactly what the getAllCategories  function does which we are importing in menu.controller file.
export const getAllCategories = async ( ) => {

    //Fetches all categories from the database that is findMany do.
const categories = await prisma.categories.findMany();

//// Returns the fetched categories to the controller.
return categories;

};

export const getMenuItemById = async (menuItemId: number) => {
    const menuItem = await prisma.menu_items.findUnique({
        where: {
            id: menuItemId
        }
    });
    
   if (!menuItem) {
        throw new ApiError(404, "menu item not found");
    }

    return menuItem;

    
};
  