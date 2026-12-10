import { Router } from "express";
import { placeOrder } from "../controllers/order.controller.js";
import authenticate from "../middlewares/auth.middleware.js";
import authorize from "../middlewares/authorize.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { placeOrderSchema } from "../schemas/order.schema.js";

const router = Router();

router.use(authenticate, authorize("CUSTOMER"));

router.post("/", validate(placeOrderSchema,"body"),placeOrder )

export default router