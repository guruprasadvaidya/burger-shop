import type { Request, Response, NextFunction } from "express";
import createApiResponse from "../utils/ApiResponse.js";
import {
    getAllCategories,
    getMenuItemById as fetchMenuItemById,
    getAllMenuItems as fetchAllMenuItems
} from "../services/menu.services.js";

export const getCategories = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const categories = await getAllCategories();

    res.status(200).json(
      createApiResponse("Categories fetched successfully", categories)
    );
  } catch (error) {
    next(error);
  }
};

export const getMenuItemById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {

    const menuItemId =  res.locals.validateData.id;
    const menuItem = await fetchMenuItemById(menuItemId);
    res.status(200).json(
      createApiResponse("Menu item fetched successfully", menuItem)
    );

  } catch (error) {
    next(error);
  }
}

//fetchAllMenuItems → service function.
//getAllMenuItems → controller function.
export const getAllMenuItems = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
try{
  //res.locals.validateData → Validated and parsed query parameters. stores them in a variable called query.
const query = res.locals.validateData

//The controller needs the fetched menu items to send them to the frontend through our API response.
const menuItems = await fetchAllMenuItems(query);

res.status(200).json(
  createApiResponse("Menu items fetched successfully", menuItems)
);
} catch (error) {
  next(error);
}
}