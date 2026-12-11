import ApiError from "./ApiError.js";

export const ORDER_STATUS_TRANSITIONS = {
  PLACED: ["PREPARING", "CANCELLED"],
  PREPARING: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
} as const; // as const purpose : Treat these values as fixed literal values, not general strings or arrays. cant modify it its READONLY now


// transition map

// Automatically creates a type containing the five valid statuses. No need to manually write them again.
type OrderStatus = keyof typeof ORDER_STATUS_TRANSITIONS;

export const assertTransition = (
   // Receives the existing order status and the status the admin wants to assign. 
  currentStatus: string,
  nextStatus: string
): void => {
// void :The function validates something but doesn't need to return a value.
   // Example: If current status is PLACED, it returns ["PREPARING", "CANCELLED"] 
  const allowedStatuses = ORDER_STATUS_TRANSITIONS[currentStatus as keyof typeof ORDER_STATUS_TRANSITIONS] ;

// Checks whether the requested status exists in the allowed list. If not, it throws a 400 error.
  if (!allowedStatuses?.includes(nextStatus as never)) {
    throw new ApiError(400, "Invalid order status transition");
  }
};