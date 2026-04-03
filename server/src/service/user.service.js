import bcrypt from "bcryptjs";
import db from "../db.js";
import { response } from "../utils.js";

export const handleGetUserProfile = async (event, decoded) => {
  try {
    const user = db.prepare("SELECT * FROM users WHERE userId = ?").get(decoded.sub);

    if (!user) {
      return response(404, { message: "User not found" });
    }

    // Don't expose password hash
    const { passwordHash, ...safeUser } = user;

    return response(200, {
      message: "User profile retrieved successfully",
      user: safeUser
    });
  } catch (err) {
    return response(500, { message: "Internal server error" });
  }
};

export const handleChangePassword = async (event, decoded) => {
  try {
    const { oldPassword, newPassword } = JSON.parse(event.body || "{}");

    if (!oldPassword || !newPassword) {
      return response(400, { message: "Old password and new password are required" });
    }

    if (oldPassword === newPassword) {
      return response(400, { message: "New password must be different from old password" });
    }

    if (newPassword.length < 6) {
      return response(400, { message: "New password must be at least 6 characters long" });
    }

    const user = db.prepare("SELECT * FROM users WHERE userId = ?").get(decoded.sub);

    if (!user) {
      return response(404, { message: "User not found" });
    }

    const isValid = await bcrypt.compare(oldPassword, user.passwordHash);

    if (!isValid) {
      return response(401, { message: "Old password is incorrect" });
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 10);

    db.prepare(
      "UPDATE users SET passwordHash = ?, updatedAt = ? WHERE userId = ?"
    ).run(newPasswordHash, new Date().toISOString(), decoded.sub);

    return response(200, { message: "Password changed successfully" });
  } catch (err) {
    return response(500, { message: "Internal server error" });
  }
};
