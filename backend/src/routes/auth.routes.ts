import { Router } from "express";
import { signup } from "../controllers/auth.controller.js";
import validate  from "../middlewares/validate.middleware.js";
import { signupSchema } from "../schemas/auth.schema.js";
 
const router = Router();

router.post("/signup", validate(signupSchema, "body"), signup )

export default router;