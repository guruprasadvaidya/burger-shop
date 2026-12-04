import { prisma } from "../config/prisma.js";
import bcrypt from "bcrypt";
import type { SignupData, LoginData } from "../schemas/auth.schema.js";
import ApiError from "../utils/ApiError.js";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/env.js";

// SignUp new user
export const signupUser = async (data: SignupData) => {
  // 1. Check existing user
  const existingUser = await prisma.users.findUnique({
    where: {
      email: data.email,
    },
  });

  if (existingUser) {
    throw new ApiError(
      //409 Conflict: The request conflicts with existing database state
      409,
      "email already registered",
    );
  }

  // 2. Hash password

  const hashedPassword = await bcrypt.hash(data.password, 12);

  // 3. Create user

  const newUser = await prisma.users.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      //    password_hash: data.password  its  a plain text so dont use it instead use below :
      password_hash: hashedPassword, // we must store bcrypt hashed password only in DB
    },

    // 4. Return user

    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      created_at: true,
    },
  });

  // generate JWT tokens
  const token = jwt.sign(
    {
      // Add userId and role(payload)

      userId: newUser.id,
      role: newUser.role,
    },

    // jwt secret we already declared it above so we are just callling it here
    JWT_SECRET,

    {
      // options (expiration)

      expiresIn: "7d",
    },
  );

  return {
    user: newUser,
    token: token,
  };
};

// Login User(existing user)

export const loginUser = async (data: LoginData) => {
  // 1. find user by email

  const existingUser = await prisma.users.findUnique({
    where: {
      email: data.email,
    },
  });

  // 2. reject if user doesnt exist

  if (!existingUser) {
    throw new ApiError(401, "Invalid email or password");
  }

  // 3. compare entered password with stored password

  const isPasswordValid = await bcrypt.compare(
    data.password,
    existingUser.password_hash,
  );

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }

  // 4. Generate JWT

  const token = jwt.sign(
    {
      // payload
      userId: existingUser.id,
      role: existingUser.role,
    },

    // jwt secret
    JWT_SECRET,
    {
      // EXPIRY
      expiresIn: "7d",
    },
  );

  //5. return safe user data n token

  // when we return it also returning password_hash string too, which we dont want too,
  // so we excluding password_hash and collect all remaining property in a new user obj..
  // its called JS object destructing with rest operator
  const { password_hash, ...user } = existingUser;
  return {
    user,
    token,
  };
};
