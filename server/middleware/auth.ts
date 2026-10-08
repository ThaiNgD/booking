import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.ts";

// 1. Extend the default Express Request to include your custom userId property
export interface AuthRequest extends Request {
  userId?: string;
  user?: any; // Add this line to include the user object
}

// 2. Use AuthRequest instead of the default Request
export const protect = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const token = req.headers.authorization;

  if (!token) {
    res.status(401).json({ message: "Unauthorized, no token provided" });
    return;
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("FATAL ERROR: JWT_SECRET is not defined.");
    }

    // 3. Pass the token directly, no splitting needed
    const decoded = jwt.verify(token, secret) as { id: string };

    // 3. Assign the decoded ID to the custom property
    // req.userId = decoded.id;

    console.log("Decoded Token ID:", decoded.id); // Debugging line

    const user = await User.findById(decoded.id).select("-password"); // Exclude password from the user object

    console.log("User found:", user); // Debugging line

    if (user) {
      req.user = user; // Assign the user object to req.user`
    }

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res
        .status(401)
        .json({ message: "Token has expired. Please log in again." });
      return;
    }

    // 2. Handle Malformed or Invalid Tokens
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ message: "Invalid token. Authorization denied." });
      return;
    }

    // 3. Handle any other server-side errors (like DB crashing or missing JWT_SECRET)
    console.error("Auth Middleware Error:", error);
    res.status(500).json({ message: "Server error during authentication." });
  }
};
