import type { Request, Response, NextFunction } from "express";
import { getAllCategories } from "../services/menu.services.js";
import createApiResponse from "../utils/ApiResponse.js";
import  {getMenuItemById as fetchMenuItemById }  from "../services/menu.services.js";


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