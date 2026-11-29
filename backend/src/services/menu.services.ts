import { prisma } from  "../config/prisma.js";
import ApiError from "../utils/ApiError.js";
import type { MenuItemsQuery } from "../schemas/menu.schema.js";  //import type imports something used only for TypeScript checking.A TypeScript type doesn't exist in the JavaScript runtime after compilation.
import type { Prisma } from "../generated/prisma/client.js";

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
  

export const getAllMenuItems = async (query: MenuItemsQuery) => {
   
    //// Prisma's type that ensures our menu_items database filters are valid.
   const where: Prisma.menu_itemsWhereInput = {

            ...(query.category && 
        {
            categories:{
            is:{
              name: {
             equals: query.category,
             
             mode: "insensitive"
            }
            
            }

            }
           
        })
        ,
        
       ...(query.search && {
        name: {
            contains: query.search,
            mode: "insensitive"
        }
    }),
    ...(query.featured !== undefined && {
        is_featured: query.featured
    })
    }
   
    //menuItems = actual records for the requested page.
    const menuItems = await prisma.menu_items.findMany({


        include:{
            categories:true
        },
//If category exists → spread the filter into the object.
//If category doesn't exist → query.category && {...} evaluates to undefined.

/* 
where → filter records.
orderBy → sort records by ID ascending.
skip → skip records from previous pages.
take → fetch the requested number.

*/
        where:where,
        
        orderBy: {
    id: "asc"
},

      skip: (query.page - 1) * query.limit,
    take: query.limit
    


}
);
//totalItems = total matching records across all pages.
 const totalItems = await prisma.menu_items.count({
    where:where
    
 });
 const totalPages = Math.ceil(totalItems / query.limit);

return {
    items: menuItems,
    pagination: {
        currentPage: query.page,
        limit: query.limit,
        totalItems: totalItems,
        totalPages: totalPages
    }
};

};