
import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

// Validate database connection string
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is missing in environment variables");
}

// Initialize PostgreSQL adapter
const adapter = new PrismaPg({ connectionString });

// Create a single Prisma Client instance
export const prisma = new PrismaClient({ adapter });
