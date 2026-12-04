import {z} from "zod";
import { phoneSchema } from "./auth.schema.js";

export const createAddressSchema = z.object({

fullName: z
.string()
.trim()
.min(2,   "Full name must contain at least 2 characters"),

phone: phoneSchema,

line1 : z
.string()
.trim()
.min(1, "Address line is required"),

city: z
.string()
.trim()
.min(1, "City is required"),

landmark:z
.string().trim().optional(),

pincode: z
.string() // If we store it as a number, JavaScript removes the leading zero, thats why string
.trim()
.regex(/^\d{6}$/, "Pincode must be a 6-digit number"), //It ensures the pincode contains exactly 6 digits.

isDefault: z.boolean().default(false)

})

// For updates, customers shouldn't have to send every field again. This makes every field optional.
export const updateAddressSchema = createAddressSchema
  .partial()
  .extend({
    isDefault: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required to update an address",
  });
    console.log(
  "Empty update schema test:",
  updateAddressSchema.safeParse({}),
);

export type CreateAddressData = z.infer<typeof createAddressSchema>;
export type UpdateAddressData = z.infer<typeof updateAddressSchema>;