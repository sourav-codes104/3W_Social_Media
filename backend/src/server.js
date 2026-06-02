import dotenv from "dotenv";
import dns from "dns";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import authRoutes from "./routes/authRoutes.js";
import postRoutes from "./routes/postRoutes.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const shouldUseMongo = process.env.USE_MONGO === "true" || process.env.NODE_ENV === "production";

// In development allow any local origin to simplify local testing (vite/dev servers may change ports).
if (process.env.NODE_ENV === "production") {
  app.use(cors({ origin: clientOrigin }));
} else {
  app.use(cors());
}
app.use(express.json({ limit: "8mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

const startServer = async () => {
  if (shouldUseMongo) {
    if (!process.env.MONGO_URI) {
      console.error("MONGO_URI is not defined. Set it in backend/.env before starting the server.");
      process.exit(1);
    }

    if (process.env.MONGO_URI.startsWith("mongodb+srv://")) {
      dns.setServers(["8.8.8.8", "8.8.4.4"]);
    }

    try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log("MongoDB connected");
    } catch (error) {
      console.error("MongoDB connection failed", error);
      process.exit(1);
    }
  } else {
    console.log("MongoDB disabled for local development. Using in-memory data.");
  }

  const server = app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(`Port ${port} is already in use. Stop the process using that port or set PORT in .env to a free port.`);
      process.exit(1);
    }
    console.error("Server startup error", error);
    process.exit(1);
  });
};

startServer();
