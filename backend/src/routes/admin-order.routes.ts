import { Router } from "express";
import type { Request, Response, NextFunction } from "express";

import authenticate from "../middlewares/auth.middleware.js";
import authorize from "../middlewares/authorize.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import {
  adminOrdersQuerySchema,
  orderIdParamSchema,
  updateOrderStatusSchema,
} from "../schemas/order.schema.js";

import ApiError from "../utils/ApiError.js";

import {
  listAdminOrdersController,
  getAdminOrderController,
  updateAdminOrderStatusController,
} from "../controllers/admin-order.controller.js";

const router = Router();

// Validate order ID and status together so neither overwrites the other.
const validateStatusUpdate = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const paramsResult = orderIdParamSchema.safeParse(req.params); //Checks whether the order ID is valid.( ID must be a number)
  const bodyResult = updateOrderStatusSchema.safeParse(req.body); //Checks whether the requested status is valid.(only mentioned ENUMs)

  //Check whether either validation failed
  if (!paramsResult.success || !bodyResult.success) {
    return next(new ApiError(400, "Invalid request data"));
  }

  // if passed, then Combine both validated results into one obj,
  //Now the controller can access both values from res.locals.validateData.
  res.locals.validateData = {
    ...paramsResult.data,
    ...bodyResult.data,
  };

  next(); //Validation passed. Move to the next middleware/controller.
};

// Only authenticated admins can access these routes.
router.use(authenticate, authorize("ADMIN"));

router.get(
  "/orders",
  validate(adminOrdersQuerySchema, "query"),
  listAdminOrdersController,
);

router.get(
  "/orders/:id",
  validate(orderIdParamSchema, "params"),
  getAdminOrderController,
);

router.patch(
  "/orders/:id/status",
  validateStatusUpdate,
  updateAdminOrderStatusController,
);

export default router;