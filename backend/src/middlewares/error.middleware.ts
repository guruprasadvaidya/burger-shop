import { Request, Response, NextFunction  } from "express";
import ApiError from "../utils/ApiError.js"


const errorMiddleware =
    (
        err: Error,
        req: Request,
        res: Response,
        next: NextFunction
    ) =>
         {
            console.error(err);
           let statusCode: number;
         let errorMessage: string;

if (err instanceof ApiError) {
    statusCode = err.statusCode;
    errorMessage = err.message;
} else {
    statusCode = 500;
    errorMessage = "internal server error"
}
return res.status(statusCode).json({
    "success": false,
  "message": errorMessage}
)

        };

        export default errorMiddleware;