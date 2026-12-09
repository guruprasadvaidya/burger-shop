import { Router } from "express";
import * as cartController from "../controllers/cart.controller.js";
import authenticate from "../middlewares/auth.middleware.js";
import authorize from "../middlewares/authorize.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import validateCartItemUpdate from "../middlewares/cart-validation.middleware.js";
import {
  addCartItemSchema,
  cartItemIdParamSchema,
} from "../schemas/cart.schema.js";

const router = Router()

// all cart routes require authentication and CUSTOMER role(authorization), EVEN ADMIN CANT ACCESS CUSTOMERS ROUTES
router.use(authenticate,authorize("CUSTOMER"))


// fetch the login CUSTOMERs cart
router.get("/",cartController.getCartController);

// Add an item to the cart.
router.post(
  "/items",
  validate(addCartItemSchema, "body"),
  cartController.addCartItemController
);

// Update an existing cart item's quantity.
router.patch(
  "/items/:itemId",
  validateCartItemUpdate,
  cartController.updateCartItemController
);

// Remove one specific item from the cart.
router.delete(
  "/items/:itemId",
  validate(cartItemIdParamSchema, "params"),
  cartController.removeCartItemController
);

// Remove all items from the cart.
router.delete("/", cartController.clearCartController);

export default router;
