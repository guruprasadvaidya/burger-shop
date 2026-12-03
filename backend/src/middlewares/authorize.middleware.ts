import type {Request, Response, NextFunction} from "express";
import ApiError from "../utils/ApiError.js";

const authorize = (requiredRole: string) => {

return(req: Request, res: Response, next: NextFunction) => {

//Retrieves the user record that authenticate() fetched from PostgreSQL.    
const user = res.locals.user;
//Check whether user exists.
if(!user) {
    throw new ApiError(401, "Unauthorized: User not authenticated.");
}

// Check whether user.role matches requiredRole.
if(user.role !== requiredRole) {
    throw new ApiError(403, "Forbidden: You do not have permission to access this resource.");
}
next();


};

};

export default authorize;