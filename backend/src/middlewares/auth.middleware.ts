import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/env.js";
import {prisma} from "../config/prisma.js";
import ApiError from "../utils/ApiError.js";

type jwtPayload = {
    userId: number,
}
const authenticate = async (

    req: Request,
    res: Response,
    next: NextFunction

) => {
// . Check if the request has a token in cookies
// Why? near cookies?. safely checks whether cookies exist before accessing token.

if (!req.cookies?.token) {
    throw new ApiError(401,"unauthorized request")
}

//The cookie contains our JWT. We extract it and store it in a variable so we can verify it
const token = req.cookies.token;

// token contains info of payload and jwt secret means a the  long string generated cryptographically using the header, payload and secret key. (signature) to verify
// ex: token = A sealed identity document. and JWT_SECRET = The secret key used to seal and verify that document.
// we use bcoz we want TypeScript to treat the decoded JWT as our JwtPayload type
 const decoded = jwt.verify(token, JWT_SECRET) as jwtPayload;

 if (typeof decoded !== "object" || decoded === null ){
    throw new ApiError(401,"Invalid token")
 }

// number check: This rejects strings, decimals and non-number values.
if(!Number.isInteger(decoded.userId)) {
    throw new ApiError(401,"Invalid token")
}

 // // Extract the user ID from the verified JWT payload.
 const userId = decoded.userId;
 
//Now we check whether this user actually exists in our database.
//Imagine someone has a valid JWT, but their account has since been deleted.
//  We shouldn't allow them to access protected APIs.
 const user = await prisma.users.findUnique(
    {
        where:{
            id: userId
        },
        select:{
            id:true,
            name:true,
            email:true,
            role:true 
               

        }
        
    }
    
 )
 

 if(!user){
    throw new ApiError(401,"User not found")
 }


 // store the database user record in res.locals.user so,
 // the next middleware or controller can access it.
 res.locals.user = user;
 return next();

   }

   export default authenticate;