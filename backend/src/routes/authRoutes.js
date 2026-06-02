import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { memoryUsers } from "../services/memoryStore.js";
import { isMongoConnected } from "../utils/database.js";

const router = express.Router();

function createSession(user) {
  const token = jwt.sign({ userId: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: "7d"
  });

  return {
    token,
    user: {
      id: user._id.toString(),
      username: user.username,
      email: user.email
    }
  };
}

async function findUserByEmail(email) {
  if (isMongoConnected()) {
    return User.findOne({ email });
  }

  return memoryUsers.findByEmail(email);
}

async function createUser(userData) {
  if (isMongoConnected()) {
    return User.create(userData);
  }

  return memoryUsers.create(userData);
}

router.post("/signup", async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: "Username, email, and password are required" });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existingUser = await findUserByEmail(normalizedEmail);
  if (existingUser) {
    return res.status(409).json({ message: "Email is already registered" });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await createUser({
    username: username.trim(),
    email: normalizedEmail,
    passwordHash
  });

  res.status(201).json(createSession(user));
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await findUserByEmail(email.toLowerCase().trim());
  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  res.json(createSession(user));
});

export default router;
