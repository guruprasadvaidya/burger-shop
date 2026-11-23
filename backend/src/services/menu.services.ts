import { prisma } from  "../config/prisma.js";


//describes exactly what the getAllCategories  function does which we are importing in menu.controller file.
export const getAllCategories = async ( ) => {

    //Fetches all categories from the database that is findMany do.
const categories = await prisma.categories.findMany();

//// Returns the fetched categories to the controller.
return categories;

}