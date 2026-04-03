import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../db.js";
import { response } from "../utils.js";

export const handleLoginUser = async (event) => {
  try {
    const { email, password } = JSON.parse(event.body || "{}");

    if (!email || !password) {
      return response(400, { message: "Email and password are required" });
    }

    const userId = `USER#${email}`;

    const user = db.prepare("SELECT * FROM users WHERE userId = ?").get(userId);

    if (!user) {
      return response(401, { message: "Invalid email or password" });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);

    if (!isValid) {
      return response(401, { message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { sub: userId, email },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    return response(200, {
      message: "Login successful",
      token
    });

  } catch (err) {
    return response(500, { message: "Internal server error" });
  }
};

export const handleRegisterUser = async (event) => {
  try {
    const { email, password, firstName, lastName, gender, profilePic } = JSON.parse(event.body || "{}");

    if (!email || !password || !firstName) {
      return response(400, { message: "Email, password, and firstName are required" });
    }

    const userId = `USER#${email}`;

    const existingUser = db.prepare("SELECT userId FROM users WHERE userId = ?").get(userId);

    if (existingUser) {
      return response(409, { message: "User already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    db.prepare(`
      INSERT INTO users (userId, email, passwordHash, firstName, lastName, gender, profilePic, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(userId, email, passwordHash, firstName, lastName || null, gender || null, profilePic || null, new Date().toISOString());

    const token = jwt.sign(
      { sub: userId, email },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    return response(201, {
      message: "User registered successfully",
      token
    });

  } catch (err) {
    return response(500, { message: "Internal server error" });
  }
};
