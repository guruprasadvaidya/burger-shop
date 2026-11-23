import { prisma } from "./config/prisma.js"

async function testConnection () {
    try {
   const categories = await prisma.categories.findMany();
   console.log("prisma connected successfully")
   console.log(categories);

    }
    catch (error) {
console.log("prisma connection failed:", error)
    } finally {
await prisma.$disconnect();
// finally keyowrd cleanup regardless of success or failure.
// Our test script runs once and exits. So, after fetching categories, we close the database connection instead of leaving it open.
    }
}
testConnection();