import { Router } from "express";
import {
  placeOrder,
  listOrders,
  getOrder,
  cancelOrder,
} from "../controllers/order.controller.js";
import authenticate from "../middlewares/auth.middleware.js";
import authorize from "../middlewares/authorize.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  placeOrderSchema,
  ordersQuerySchema,
  orderIdParamSchema,
} from "../schemas/order.schema.js";

const router = Router();

router.use(authenticate, authorize("CUSTOMER"));

//// Places a new order using the customer's cart and selected delivery address.
router.post("/", validate(placeOrderSchema, "body"), placeOrder);

// Lists the customer's own orders (My Orders page). Query: ?page=1&limit=10 (limit max 50).
router.get("/", validate(ordersQuerySchema, "query"), listOrders);

// Fetches a specific order belonging to the authenticated customer.
router.get("/:id", validate(orderIdParamSchema, "params"), getOrder);

// Cancels an order if its current status is PLACED.
router.patch(
  "/:id/cancel",
  validate(orderIdParamSchema, "params"),
  cancelOrder,
);

export default router;
