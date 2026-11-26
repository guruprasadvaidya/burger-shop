import { Router } from "express";
import * as menuController from "../controllers/menu.controller.js";




const router = Router();

// GET route
router.get("/categories", menuController.getCategories);



export default router;