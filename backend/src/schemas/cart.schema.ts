import {z} from "zod";

// Validates adding a menu item to the cart.
export const addCartItemSchema = z.object({
    menuItemId: z.number().int().positive(),
    quantity: z.number().int().min(1).max(10),
});
 
// Validates updating an existing cart item's quantity.
export const updateCartItemSchema = z.object({
    quantity: z.number().int().min(0).max(10),
});


// Validates the cart item ID received through the URL.
export const cartItemIdParamSchema = z.object({
  itemId: z.coerce.number().int().positive().max(2147483647),
});