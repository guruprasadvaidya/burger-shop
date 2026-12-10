import { Router } from "express";
import {
  placeOrder,
  getOrder,
  cancelOrder,
} from "../controllers/order.controller.js";
import authenticate from "../middlewares/auth.middleware.js";
import authorize from "../middlewares/authorize.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  placeOrderSchema,
  orderIdParamSchema,
} from "../schemas/order.schema.js";

const router = Router();

router.use(authenticate, authorize("CUSTOMER"));

//// Places a new order using the customer's cart and selected delivery address.
router.post("/", validate(placeOrderSchema, "body"), placeOrder);

// Fetches a specific order belonging to the authenticated customer.
router.get("/:id", validate(orderIdParamSchema, "params"), getOrder);

// Cancels an order if its current status is PLACED.
router.patch(
  "/:id/cancel",
  validate(orderIdParamSchema, "params"),
  cancelOrder,
);

export default router;
