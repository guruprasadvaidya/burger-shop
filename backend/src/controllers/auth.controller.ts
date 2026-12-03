import type { Request, Response } from "express";
import { signupUser, loginUser } from "../services/auth.service.js";

// for signUp users(new one)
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

};

// logIn Users(existing one)

export const login = async (

    req: Request,
    res: Response

) => {

// 1. Get Validated login data

const data = res.locals.validateData;

// 2. call login service

const result = await loginUser(data);

// 3. set JWT Cookie

// syntax: cookieName, value , options
res.cookie("token", result.token, {
httpOnly:true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,

});

// 4. send Response 

// Login authenticates an existing user → 200 OK.
res.status(200).json({
    success:true,
    message:"User logged In Successfully!",
    data: {
        user: result.user
    }
});
};

// authentication
export const getCurrentUser = async (
      req: Request,
    res: Response
) => {

 //This retrieves the authenticated user's database record that  authMiddleware stored
const user = res.locals.user;

res.status(200).json({
    success:true,
    message:"user fetched successfully",
    data:{
        user
    }
})

}

// LOGOUT 

export const logout = async (
    req: Request,
    res: Response
) => {

res.clearCookie("token", {
    httpOnly:true,

    //Controls whether the browser sends the cookie over HTTPS only.
    // production → secure: true → Cookie is sent only over HTTPS. development → secure: false → Cookie can work over local HTTP (localhost).
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",  //samesite =Controls cross-site cookie sending.Helps reduce CSRF
});

res.status(200).json({
    success:true,
    message: "User Logged Out Successfully",
})

}