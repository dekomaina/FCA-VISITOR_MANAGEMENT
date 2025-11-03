
import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import mongoose from "mongoose";
import authRoutes from "./routes/authRoutes.js";
import visitorRoutes from "./routes/visitorRoutes.js";
import mpesaRoutes from "./routes/mpesaRoutes.js";
import documentationRoutes from "./routes/documentationRoutes.js";

dotenv.config();
const app = express();
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));
app.use(cors({ origin: true }));
app.use(morgan("dev"));
app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/visitors", visitorRoutes);
app.use("/api/mpesa", mpesaRoutes);
app.use("/api/docs", documentationRoutes);
const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/visitorsDB";
try {
  await mongoose.connect(MONGO_URI, { 
    dbName: "visitorsDB"
  });
  console.log("📦 MongoDB connected");
  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
} catch (err) {
  console.error("❌ MongoDB connection error:", err.message);
  process.exit(1);
}
