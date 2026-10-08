import bcrypt from "bcrypt";
import { type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.ts";

export interface AuthRequest extends Request {
  user?: typeof User;
}

//generate JWT token
export const generateToken = (userId: string): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error(
      "FATAL ERROR: JWT_SECRET is not defined in environment variables.",
    );
  }

  return jwt.sign({ id: userId }, secret, {
    expiresIn: "1h",
  });
};

export const registerUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    // 0. Validate input fields
    if (!name || !email || !password || !confirmPassword) {
      res.status(400).json({ message: "All fields are required" });
      return;
    }

    // 1. Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({ message: "User already exists" });
      return;
    }

    // 2. Check if passwords match
    if (password !== confirmPassword) {
      res.status(400).json({ message: "Passwords do not match" });
      return;
    }

    // 3. Hash the password
    const saltRounds = parseInt(process.env.SALT_ROUNDS || "10");
    const salt = await bcrypt.genSalt(saltRounds);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 4. Create new user with the hashed password
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
    });

    const token = generateToken(newUser._id.toString());

    await newUser.save();

    res.status(201).json({ message: "User registered successfully", token });
  } catch (error) {
    console.error("Error in registerUser:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const loginUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // 0. Validate input fields
    if (!email || !password) {
      res.status(400).json({ message: "Email and password are required" });
      return;
    }

    // 1. Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      res.status(400).json({ message: "Invalid credentials" });
      return;
    }

    // 2. Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(400).json({ message: "Invalid credentials" });
      return;
    }

    const token = generateToken(user._id.toString());

    res.status(200).json({ message: "Login successful", token });
  } catch (error) {
    console.error("Error in loginUser:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// get user data
export const getUserData = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    console.log("Request user:", req); // Debugging line
    const { user } = req;

    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.status(200).json({ user });
  } catch (error) {
    console.error("Error in getUserData:", error);
    res.status(500).json({ message: "Server error" });
  }
};
