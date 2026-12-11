import type { Request, Response, NextFunction } from "express";
import createApiResponse from "../utils/ApiResponse.js";
import {
  getAllCategories,
  getMenuItemById as fetchMenuItemById,
  getAllMenuItems as fetchAllMenuItems,
  createItem as createMenuItemService,
  updateItem as updateMenuItemService,
  setAvailability as setAvailabilityService,
  deleteItem as deleteMenuItemService,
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
const result = await fetchAllMenuItems(query);

res.status(200).json(
  createApiResponse("Menu items fetched successfully", result)
);
} catch (error) {
  next(error);
}
}

// *** ADMIN CONTROLLER

  // createMenuItem :Receive the admin's POST request, extract validated body data, call createItem() and return the newly created menu item.

  export const createMenuItem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = res.locals.validateData;

    const menuItem = await createMenuItemService(data);

    res.status(201).json(
      createApiResponse("Menu item created successfully", menuItem)
    );
  } catch (error) {
    next(error);
  }
};

//updateMenuItem :When the admin edits a burger's details, this controller receives the menu item ID from the URL and updated details from the request body.

export const updateMenuItem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const menuItemId = res.locals.validateData.id;
    const data = res.locals.validateData.body;

    const menuItem = await updateMenuItemService(menuItemId, data);

    res.status(200).json(
      createApiResponse("Menu item updated successfully", menuItem)
    );
  } catch (error) {
    next(error);
  }
};

// setMenuItemAvailability : This controller handles the admin's availability toggle.

export const setMenuItemAvailability = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const menuItemId = res.locals.validateData.id;
    const { isAvailable } = res.locals.validateData.body;

    const menuItem = await setAvailabilityService(
      menuItemId,
      isAvailable
    );

    res.status(200).json(
      createApiResponse("Menu item availability updated successfully", menuItem)
    );
  } catch (error) {
    next(error);
  }
};

//deleteMenuItem().:When the admin removes a burger from the menu, this controller calls our existing deleteItem() service.


export const deleteMenuItem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const menuItemId = res.locals.validateData.id;

    const result = await deleteMenuItemService(menuItemId);

    res.status(200).json(
      createApiResponse(result.message, result.data)
    );
  } catch (error) {
    next(error);
  }
};