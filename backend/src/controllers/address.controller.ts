import type { Request, Response, NextFunction } from "express";
import {
  listAddresses,
  createAddress  as createAddressService,
  updateAddress as updateAddressService,
  deleteAddress as deleteAddressService,
} from "../services/address.service.js";

export const getAddresses = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = res.locals.user.id;

    const addresses = await listAddresses(userId);

    res.status(200).json({
      success: true,
      data: addresses,
    });
  } catch (error) {
    next(error);
  }
};


export const createAddress = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = res.locals.user.id;

    const address = await createAddressService(userId, res.locals.validateData);

    res.status(201).json({
      success: true,
      message: "Address created successfully",
      data: address,
    });
  } catch (error) {
    next(error);
  }
};

// update 
export const updateAddress = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = res.locals.user.id;
    const addressId = Number(req.params.id);

    const address = await updateAddressService(
      userId,
      addressId,
        res.locals.validateData,
    );

    res.status(200).json({
      success: true,
      message: "Address updated successfully",
      data: address,
    });
  } catch (error) {
    next(error);
  }
};

// delete

export const deleteAddress = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = res.locals.user.id;
    const addressId = Number(req.params.id);

    await deleteAddressService(userId, addressId);

    res.status(200).json({
      success: true,
      message: "Address deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};