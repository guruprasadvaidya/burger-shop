import { Router } from "express";
import * as menuController from "../controllers/menu.controller.js";
import validate from "../middlewares/validate.middleware.js";
import {menuItemIdParamSchema} from "../schemas/menu.schema.js";



const router = Router();

// GET route
router.get("/categories", menuController.getCategories);

//Express uses :id as a dynamic route parameter. ex :GET /api/menu/items/5
router.get("/items/:id", validate(menuItemIdParamSchema,"params"), menuController.getMenuItemById);
// execution order: 1.Request arrives with an ID. 2. Validation middleware validates and converts the ID. 3.Controller receives the validated data.

export default router;