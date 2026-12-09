import type { Request, Response, NextFunction } from "express";
import { cartItemIdParamSchema, updateCartItemSchema } from "../schemas/cart.schema.js";
import ApiError from "../utils/ApiError.js";


// Purpose: Validate the item ID and quantity together, then store both separately for the controller.
const validateCartItemUpdate = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const paramsResult = cartItemIdParamSchema.safeParse(req.params);
  const bodyResult = updateCartItemSchema.safeParse(req.body);

  if (!paramsResult.success || !bodyResult.success) {
    return next(new ApiError(400, "Invalid cart item update data"));
  }

  res.locals.cartItemId = paramsResult.data.itemId;
  res.locals.cartQuantity = bodyResult.data.quantity;

  return next();
};

export default validateCartItemUpdate;