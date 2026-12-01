import type { Request, Response } from "express";
import { signupUser } from "../services/auth.service.js";

export const  signup = async (

    req: Request,
    res: Response

) => {
    // This adds a Set-Cookie HEADER to the HTTP response.
   const data = res.locals.validateData;
   const result = await signupUser(data);
   res.cookie ("token", result.token, {
    httpOnly:true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000
   });

   // this is Response body, This sends JSON data to the frontend.
res.status(201).json({
    success:true,
    message: "User registered successfully",
    data:{
        user: result.user
    },
});

}