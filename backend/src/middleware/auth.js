import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { memoryUsers } from "../services/memoryStore.js";
import { isMongoConnected } from "../utils/database.js";

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";

  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = isMongoConnected()
      ? await User.findById(payload.userId).select("_id username email")
      : await memoryUsers.findById(payload.userId);

    if (!user) {
      return res.status(401).json({ message: "Invalid session" });
    }

    req.user = {
      _id: user._id.toString(),
      username: user.username,
      email: user.email
    };
    next();
  } catch {
    res.status(401).json({ message: "Invalid session" });
  }
}
