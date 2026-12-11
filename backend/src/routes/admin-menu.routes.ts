import { Router, type Request, type Response, type NextFunction } from "express";
import authenticate from "../middlewares/auth.middleware.js";
import authorize from "../middlewares/authorize.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import * as menuController from "../controllers/menu.controller.js";
import {
  menuItemSchema,
  menuItemAvailabilitySchema,
  menuItemIdParamSchema,
} from "../schemas/menu.schema.js";
import ApiError from "../utils/ApiError.js";

const router = Router();

// middlewares :

// Used when the admin updates menu details
const validateMenuItemUpdate = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const paramsResult = menuItemIdParamSchema.safeParse(req.params);
  const bodyResult = menuItemSchema.safeParse(req.body);

  if (!paramsResult.success || !bodyResult.success) {
    return next(new ApiError(400, "Invalid request data"));
  }

  res.locals.validateData = {
    ...paramsResult.data,
    body: bodyResult.data,
  };

  next();
};

//updating a menu item's details requires menuItemSchema(above middleware) , whereas changing availability requires only (below middleware) menuItemAvailabilitySchema.

// avaiblity middleware :
//Used when the admin changes availability.
const validateAvailabilityUpdate = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const paramsResult = menuItemIdParamSchema.safeParse(req.params);
  const bodyResult = menuItemAvailabilitySchema.safeParse(req.body);

  if (!paramsResult.success || !bodyResult.success) {
    return next(new ApiError(400, "Invalid request data"));
  }

  res.locals.validateData = {
    ...paramsResult.data,
    body: bodyResult.data,
  };

  next();
};

// Only authenticated admins can access these routes.
router.use(authenticate, authorize("ADMIN"));

//Every route registered in this file automatically passes through:
//authenticate → authorize("ADMIN") → route validation → controller

router.use(authenticate, authorize("ADMIN"));

// Create menu item : Creating a burger requires its details.
router.post(
  "/menu/items",
  validate(menuItemSchema, "body"), 
  menuController.createMenuItem
);

// Update menu item :Updating a burger requires its ID and new details.
router.put(
  "/menu/items/:id",
  validateMenuItemUpdate,
  menuController.updateMenuItem
);

// Update availability : Changing availability requires only a boolean and ID.
router.patch(
  "/menu/items/:id/availability",
  validateAvailabilityUpdate,
  menuController.setMenuItemAvailability
);

// Delete menu item : Deleting requires only its ID.
router.delete(
  "/menu/items/:id",
  validate(menuItemIdParamSchema, "params"),
  menuController.deleteMenuItem
);

export default router;