// Inside this file, we'll define the validation rules for signup input.


import { z } from "zod";

// for resuablity
export const phoneSchema = z
    .string()
    .trim()
    .min(10, "Phone number must contain at least 10 characters")
    .max(15, "Phone number cannot exceed 15 characters");

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(100, "Name cannot exceed 100 characters"),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email")
    .transform((value) => value.toLowerCase()),

phone: phoneSchema,

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters"),
});

export const loginSchema = z.object({
 
  email: z
    .string()
    .trim()
    .email("Please enter a valid email")
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters"),
})

export type SignupData = z.infer<typeof signupSchema>;
export type LoginData = z.infer<typeof loginSchema>;
