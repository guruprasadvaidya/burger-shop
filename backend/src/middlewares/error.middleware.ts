import { Request, Response, NextFunction } from "express";
import ApiError from "../utils/ApiError.js";
import jwt from "jsonwebtoken";

const errorMiddleware = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.error(err);
  let statusCode: number;
  let errorMessage: string;

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    errorMessage = err.message;
  } else if (err instanceof jwt.TokenExpiredError) {
    statusCode = 401;
    errorMessage = "Token expired";
  } else if (err instanceof jwt.JsonWebTokenError) {
    statusCode = 401;
    errorMessage = "Invalid token";
  } else {
    statusCode = 500;
    errorMessage = "Internal server error";
  }
  return res.status(statusCode).json({
    success: false,
    message: errorMessage,
  });
};
export default errorMiddleware;
