
import { z } from "zod";
import { phoneSchema } from "./auth.schema.js";

const inlineAddressSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must contain at least 2 characters"),
  phone: phoneSchema,
  line1: z.string().trim().min(1, "Address line is required"),
  landmark: z.string().trim().optional(),
  city: z.string().trim().min(1, "City is required"),
  pincode: z.string().trim().regex(/^\d{6}$/, "Pincode must be a 6-digit number"),
});

export const placeOrderSchema = z.object({
  addressId: z.number().int().positive().optional(),
  fullName: inlineAddressSchema.shape.fullName.optional(),
  phone: inlineAddressSchema.shape.phone.optional(),
  line1: inlineAddressSchema.shape.line1.optional(),
  landmark: inlineAddressSchema.shape.landmark,
  city: inlineAddressSchema.shape.city.optional(),
  pincode: inlineAddressSchema.shape.pincode.optional(),
  paymentMethod: z.literal("COD").default("COD"),
  note: z.string().optional(),
}).superRefine((data, ctx) => {
  const hasAnyInlineField = [
    data.fullName, data.phone, data.line1,
    data.landmark, data.city, data.pincode,
  ].some((value) => value !== undefined);
// .some make sure atleast one field has value and return true else false


  const hasAllRequiredInlineFields = [
    data.fullName, data.phone, data.line1,
    data.city, data.pincode,
  ].every((value) => value !== undefined);
// .every make sure all field must require then it reuturn true else false

  //If the customer provides a saved address AND an inline address field, reject the request.
  if (data.addressId !== undefined && hasAnyInlineField) {
    ctx.addIssue({
      code: "custom",  //This is our own validation rule.
      message: "Provide either addressId or an inline address, not both",
      path: ["addressId"], //Associates the error with addressId
    });
  }

  //If there is no saved address and the inline address is incomplete, reject the request.
  if (data.addressId === undefined && !hasAllRequiredInlineFields) {
    ctx.addIssue({
      code: "custom",
      message: "A complete delivery address is required",
      path: ["addressId"],
    });
  }
});

export type PlaceOrderData = z.infer<typeof placeOrderSchema>;
