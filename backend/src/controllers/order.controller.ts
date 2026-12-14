import type { Request, Response, NextFunction } from "express";
import {
  placeOrder as placeOrderService,
  listOrders as listOrdersService,
  getOrder as getOrderService,
  cancelOrder as cancelOrderService
} from "../services/order.service.js";

// Lists the authenticated customer's own orders, newest first, with pagination.
// page/limit were already validated and defaulted by ordersQuerySchema.
export const listOrders = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.user.id;

    const result = await listOrdersService(userId, res.locals.validateData);

    return res.status(200).json({
      success: true,
      message: "Orders fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Places a new order using the customer's cart and address.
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

// Fetches a specific order belonging to the authenticated customer.
export const getOrder = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.user.id;
    const { id } = res.locals.validateData;

    // TEMPORARY DEBUG LOGS
    console.log("Authenticated user ID:", userId);
    console.log("Requested order ID:", id);

    const order = await getOrderService(userId, id);

    return res.status(200).json({
      success: true,
      message: "Order fetched successfully",
      data: order
    });
  } catch (error) {
    next(error);
  }
};

// Cancels an order if its current status is PLACED.
export const cancelOrder = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.user.id;
    const { id } = res.locals.validateData;

    const order = await cancelOrderService(userId, id);

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      data: order
    });
  } catch (error) {
    next(error);
  }
};