
import "dotenv/config";

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import menuRouter from "./routes/menu.routes.js";
import errorMiddleware  from "./middlewares/error.middleware.js"

import authRouter from "./routes/auth.routes.js"
import addressRouter from "./routes/address.routes.js";
import cartRouter from "./routes/cart.routes.js";
import orderRouter from "./routes/order.routes.js";
import adminOrderRouter from "./routes/admin-order.routes.js";
import adminMenuRoutes from "./routes/admin-menu.routes.js";

//Creates our Express application.
const app = express();

// Global middlewares
app.use(cors(
  {
     origin: process.env.FRONTEND_URL,
    credentials: true,
  }
));
app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/api/menu", menuRouter);
// mouting the menuRouter to the /api/menu path, so that all routes defined in menuRouter will be prefixed with /api/menu.
//  For example, the GET route for categories will be accessible at /api/menu/categories.


//  Route for AUTH
app.use("/api/auth", authRouter )

// route for ADDRESS
app.use("/api/addresses", addressRouter);

// routes for cart
app.use("/api/cart", cartRouter); // base URL for all cart endpoints

// router for order
app.use("/api/orders",orderRouter);

// route for admins Order
app.use("/api/admin", adminOrderRouter)

// routes for Admin Menu Management
app.use("/api/admin", adminMenuRoutes)

//  root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Burger Shop API is running successfully",
  });
});



//  Global error handling
app.use(errorMiddleware);

// Start server
const PORT = Number(process.env.PORT) || 8000;


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
