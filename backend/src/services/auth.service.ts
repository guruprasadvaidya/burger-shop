import {prisma} from "../config/prisma.js";
import bcrypt from "bcrypt";
import type { SignupData } from "../schemas/auth.schema.js";
import ApiError from "../utils/ApiError.js";
import jwt  from "jsonwebtoken";
import { JWT_SECRET } from "../config/env.js";


export const signupUser = async (data:SignupData) => {

    // 1. Check existing user
 const existingUser = await prisma.users.findUnique ({
    where: {
        email: data.email
    }
 })

if (existingUser) {
    throw new ApiError(
        //409 Conflict: The request conflicts with existing database state
       409, "email already registered" 
    )
}

      // 2. Hash password

const hashedPassword = await bcrypt.hash(
    data.password, 12
)

      // 3. Create user

const newUser = await prisma.users.create({
    data: {
        name: data.name,
       email: data.email,
       phone: data.phone,
    //    password_hash: data.password  its  a plain text so dont use it instead use below :
password_hash: hashedPassword  // we must store bcrypt hashed password only in DB
    },

 // 4. Return user

    select: {
        id: true,
        name:true,
        email: true,
        phone:true,
        role:true,
        created_at: true
    },

});


// generate JWT tokens
const token = jwt.sign(
    {

 // Add userId and role(payload)

 userId: newUser.id,
role: newUser.role

},

 // jwt secret we already declared it above so we are just callling it here
 JWT_SECRET,

 {
    // options (expiration)

    expiresIn: '7d'
 }
);

     
return{
user: newUser,
token: token
} ;

}



