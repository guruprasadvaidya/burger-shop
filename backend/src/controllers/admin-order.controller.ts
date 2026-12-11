import type { Request, Response, NextFunction } from "express";
import {
  listAdminOrders,
  getAdminOrder,
  updateAdminOrderStatus,
} from "../services/order.service.js";

export const listAdminOrdersController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const result = await listAdminOrders(res.locals.validateData);

    res.status(200).json({
      success: true,
      message: "Orders fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminOrderController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = res.locals.validateData;
    const order = await getAdminOrder(id);

    res.status(200).json({
      success: true,
      message: "Order fetched successfully",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

export const updateAdminOrderStatusController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id, status } = res.locals.validateData;

    const order = await updateAdminOrderStatus(
      res.locals.user.id,
      id,
      status
    );

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// file purpose :It receives the request, takes the already-validated data, calls the correct service, and sends the response.
//example, when the admin requests a status change, the controller passes the admin's ID, order ID, and new status to updateAdminOrderStatus().