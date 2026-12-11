import z from "zod";

/*why name export  
amed exports let us import exactly the schema we need. 
We can import multiple schemas from the same file without confusion.

*/ 

export const menuItemSchema = z.object ({
   name:z.string().min(3),
    description: z.string().nullable(),
   price:z
   .number().positive()  .max(99999999.99)
    .refine(
      (value) => Number(value.toFixed(2)) === value,
      "Price can have a maximum of 2 decimal places"
    ),

   categoryId:z.number().int().positive(),
   imageUrl: z.string().url().nullable(),
    isVeg: z.boolean(),
}) 

//toggle
export const menuItemAvailabilitySchema = z.object({
  isAvailable: z.boolean(),
});

 export const menuItemIdParamSchema = z.object({
    // z.coerce.number() converts the input into a number before validating it.
  id:z.coerce.number().int().positive().max(2147483647, "ID is too large"),

 })

 export const menuItemsQuerySchema = z.object({

    category:z.string().optional(),
    search:z.string().optional(),

//We need to convert the query string "true" or "false" into an actual boolean.
//Boolean("true") → true and Boolean("false") → also true , so z.coerce.boolean() is unsafe here.
//use Zod's z.stringbool(), It converts string values into booleans: "true" → true ,"false" → false,"yes" → true,"no" → false,"anything-else" → validation error
    featured:z.stringbool({
         truthy: ["true"],
        falsy: ["false"]
    }).optional(),
    page:z.coerce.number().int().positive().default(1),
    limit:z.coerce.number().int().positive().max(50).default(10)

 })
 
 //We want TypeScript to automatically understand the type of data this schema produces.
export type MenuItemsQuery = z.infer<typeof menuItemsQuerySchema>;
export type MenuItemData = z.infer<typeof menuItemSchema>;