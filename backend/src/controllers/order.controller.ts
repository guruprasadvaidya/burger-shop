import type { Request, Response, NextFunction } from "express";
import { placeOrder as placeOrderService } from "../services/order.service.js";

export const placeOrder = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.user.id;

    const order = await placeOrderService(
      userId,
      res.locals.validateData
    );

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};