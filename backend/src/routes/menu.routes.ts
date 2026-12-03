import { Router } from "express";
import * as menuController from "../controllers/menu.controller.js";
import validate from "../middlewares/validate.middleware.js";
import {menuItemIdParamSchema, menuItemsQuerySchema} from "../schemas/menu.schema.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import authorize from "../middlewares/authorize.middleware.js";

const router = Router();

// GET route
router.get("/categories", menuController.getCategories);

//Express uses :id as a dynamic route parameter. ex :GET /api/menu/items/5
router.get("/items/:id", validate(menuItemIdParamSchema,"params"), menuController.getMenuItemById);
// execution order: 1.Request arrives with an ID. 2. Validation middleware validates and converts the ID. 3.Controller receives the validated data.

// to fetch all menu items
// This schema defines the allowed query parameters (category, search, featured, page, limit)
//ex:GET /api/menu/items?category=Burgers&page=1
router.get("/items", validate(menuItemsQuerySchema, "query"), menuController.getAllMenuItems);  

// temporary test for authorization for admin role
// router.get("/test-admin" ,authMiddleware, authorize("ADMIN"), (req,res)=> {
//     res.status(200).json({
//         success:true,
//         message:"Admin access granted."
//     })
// }); 


export default router;