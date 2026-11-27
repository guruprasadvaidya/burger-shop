// Unlike parse(), safeParse() returns a result instead of throwing an error.
//Valid data → next() and continue.
//Invalid data → next(error) and your existing global error middleware handles it.

import type { Request, Response, NextFunction } from "express";
import {z} from "zod";
import ApiError from "../utils/ApiError.js";



const validate = (
    //schema: Which Zod rules should we apply?
    schema: z.ZodType,
    //property:Where is the incoming data located?
    property: "body" | "query" | "params"
) => 
    { 
        return (req: Request, res: Response, next: NextFunction) => {

const data = req[property];
const result = schema.safeParse(data);
// safeParse() is synchronous(It doesn't wait for a database or network request,It validates the data immediately.) already so we are not using async/await here
if (!result.success) 
    { 
       
        return next(new ApiError(400,"invalid request data",))
        
    }
        res.locals.validateData = result.data;
        return next();
}
}


export default validate;

/*
safeParse() → validates.



result.success → tells us whether validation passed.



result.data → contains validated and converted data.



res.locals → temporarily stores data for later middleware/controllers.



next() → moves forward.



next(error) → moves to global error middleware.


*/