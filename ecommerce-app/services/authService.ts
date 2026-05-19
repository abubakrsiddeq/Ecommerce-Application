// ============================================================
// Auth Service - Business Logic for Authentication
// ============================================================

import connectDB from "@/lib/db";
import User from "@/models/User";
import { signToken } from "@/lib/jwt";
import { RegisterInput, LoginInput } from "@/lib/validations";

export async function registerUser(data: RegisterInput) {
  await connectDB();

  // Check if user already exists
  const existingUser = await User.findOne({ email: data.email });
  if (existingUser) {
    throw new Error("Email already registered");
  }

  // Create user (password hashed via pre-save hook)
  const user = await User.create({
    name: data.name,
    email: data.email,
    password: data.password,
    role: data.role || "customer",
  });

  // Generate JWT
  const token = signToken({
    userId: user._id.toString(),
    email: user.email,
    role: user.role,
  });

  return {
    token,
    user: {
      _id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

export async function loginUser(data: LoginInput) {
  await connectDB();

  // Find user with password (select: false by default)
  const user = await User.findOne({ email: data.email }).select("+password");
  if (!user) {
    throw new Error("Invalid email or password");
  }

  // Compare password
  const isMatch = await user.comparePassword(data.password);
  if (!isMatch) {
    throw new Error("Invalid email or password");
  }

  // Generate JWT
  const token = signToken({
    userId: user._id.toString(),
    email: user.email,
    role: user.role,
  });

  return {
    token,
    user: {
      _id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}
