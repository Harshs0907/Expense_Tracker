import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import connectDB from "./config/db.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";

dotenv.config();
const app = express();

// Middlewares
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
})); // frontend-backend communication allow
app.use(express.json()); // json request parse karne ke liye
app.use(morgan("dev")); // logging
app.use("/api/upload", uploadRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);
// Test route
app.get("/", (req, res) => {
  res.json({ message: "Expense Tracker API running" });
});

// DB + Server Start
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
  });
});
