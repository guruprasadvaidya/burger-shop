import { Router } from "express";
import {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} from "../controllers/address.controller.js";
import authenticate from "../middlewares/auth.middleware.js";
import authorize from "../middlewares/authorize.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  createAddressSchema,
  updateAddressSchema,
} from "../schemas/address.schema.js";
import { menuItemIdParamSchema } from "../schemas/menu.schema.js";
// creates a router
const router = Router();

//Protects every address endpoint. Requests without a valid login receive 401; authenticated ADMIN users receive 403.
// no need to write same middleware(auth,authorize) multiple times in register endpoints so we made this
router.use(authenticate, authorize("CUSTOMER"));


// register endpoints
router.get("/", getAddresses);
router.post("/", validate(createAddressSchema, "body"), createAddress);

router.put(
  "/:id",
  validate(menuItemIdParamSchema, "params"),
  validate(updateAddressSchema, "body"),
  updateAddress,
);

router.delete("/:id",
   validate(menuItemIdParamSchema, "params"),
  deleteAddress);




export default router;