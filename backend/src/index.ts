
import "dotenv/config";

import express from "express";
import cors from "cors";

import menuRouter from "./routes/menu.routes.js";
import errorMiddleware  from "./middlewares/error.middleware.js"

import authRouter from "./routes/auth.routes.js"

//Creates our Express application.
const app = express();

// Global middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/menu", menuRouter);
// mouting the menuRouter to the /api/menu path, so that all routes defined in menuRouter will be prefixed with /api/menu.
//  For example, the GET route for categories will be accessible at /api/menu/categories.

//  root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Burger Shop API is running successfully",
  });
});

// 4. Global error handling
app.use(errorMiddleware);

//  Route for AUTH
app.use("/api/auth", authRouter )

// Start server
const PORT = Number(process.env.PORT) || 8000;


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
