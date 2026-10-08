import express from "express";
import {
  getUserData,
  loginUser,
  registerUser,
} from "../controllers/userController.ts";
import { protect } from "../middleware/auth.ts";

const userRouter = express.Router();

userRouter.post("/register", (req, res) => {
  // Handle user registration logic here
  registerUser(req, res);
});

userRouter.post("/login", (req, res) => {
  // Handle user login logic here
  loginUser(req, res);
});

userRouter.get("/data", protect, (req, res) => {
  // Handle user data retrieval logic here
  getUserData(req, res);
});

export default userRouter;
