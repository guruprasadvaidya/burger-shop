import { Router } from "express";
import { login, signup } from "../controllers/auth.controller.js";
import validate  from "../middlewares/validate.middleware.js";
import { loginSchema, signupSchema } from "../schemas/auth.schema.js";
 
const router = Router();

// signup
router.post("/signup", validate(signupSchema, "body"), signup );

// login
router.post("/login", validate(loginSchema, "body"), login );

export default router;