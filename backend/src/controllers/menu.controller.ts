import type { Request, Response, NextFunction } from "express";
import { getAllCategories } from "../services/menu.services.js";
import createApiResponse from "../utils/ApiResponse.js";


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