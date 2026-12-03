import { Router } from "express";
import { getCurrentUser, login, signup ,logout } from "../controllers/auth.controller.js";
import validate  from "../middlewares/validate.middleware.js";
import { loginSchema, signupSchema } from "../schemas/auth.schema.js";
import authMiddleware from "../middlewares/auth.middleware.js";
const router = Router();

// signup
router.post("/signup", validate(signupSchema, "body"), signup );

// login
router.post("/login", validate(loginSchema, "body"), login );

// authentication
router.get("/me",authMiddleware, getCurrentUser ); // Example of a protected route that requires authentication)

// Logout
router.post("/logout" , authMiddleware, logout );

export default router;