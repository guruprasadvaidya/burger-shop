import type { Request, Response, NextFunction } from "express";
import createApiResponse from "../utils/ApiResponse.js";

import {
  getCart as fetchCart,
  addItem as addCartItem,
  updateItem as updateCartItem,
  removeItem as removeCartItem,
  clearCart as clearCustomerCart,
} from "../services/cart.service.js";

//Get the logged-in customer's ID, fetch their cart through the service, and return it as an API response.
//Example: Rahul logs in → his user ID is extracted → his cart is fetched.
export const getCartController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.user.id;

    const cart = await fetchCart(userId);

    res.status(200).json(
      createApiResponse("Cart fetched successfully", cart)
    );
  } catch (error) {
    next(error);
  }
};


// puprose :The controller gets the logged-in user's ID and validated menuItemId and quantity, then passes them to the service to add the item.
//Example: Rahul adds Burger ID 3, quantity 2 → service updates Rahul's cart.
export const addCartItemController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.user.id;
    const { menuItemId, quantity } = res.locals.validateData;

    const item = await addCartItem(userId, menuItemId, quantity);

    res.status(200).json(
      createApiResponse("Item added to cart successfully", item)
    );
  } catch (error) {
    next(error);
  }
};

//purpose :Updates the quantity of an existing item in the customer's cart.
//Rahul has 2 burgers in his cart. He changes the quantity to 4 → the service updates it to 4.

export const updateCartItemController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.user.id;
    const itemId = res.locals.cartItemId;
    const quantity = res.locals.cartQuantity;



    const item = await updateCartItem(userId, itemId, quantity);
const message =
  quantity === 0
    ? "Cart item removed successfully"
    : "Cart item updated successfully";

res.status(200).json(createApiResponse(message, item));
   
  } catch (error) {
    next(error);
  }
};

//Purpose: Removes a specific cart item using its ID.
//Example: Rahul has a burger and fries in his cart. He deletes the fries (cart item ID: 12) → only the fries are removed.

export const removeCartItemController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.user.id;
    const itemId = res.locals.validateData.itemId;

    const result = await removeCartItem(userId, itemId);

    res.status(200).json(
      createApiResponse("Cart item removed successfully", result)
    );
  } catch (error) {
    next(error);
  }
};

//Purpose: Removes every item from the customer's cart but keeps the cart record in the database.
//Example: Rahul has 2 burgers and 1 fries. He clicks "Clear Cart" → all items are removed, but his cart still exists.
export const clearCartController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.user.id;

    const result = await clearCustomerCart(userId);

    res.status(200).json(
      createApiResponse("Cart cleared successfully", result)
    );
  } catch (error) {
    next(error);
  }
};