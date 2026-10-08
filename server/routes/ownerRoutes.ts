import express from "express";
import {
  addVehicle,
  changeRoletoOwner,
  deleteVehicle,
  getDashboardStats,
  getOwnerVehicles,
  toggleVehicleAvailability,
  updateUserImage,
} from "../controllers/ownerController.ts";
import { protect } from "../middleware/auth.ts";
import upload from "../middleware/multer.ts";

const ownerRouter = express.Router();

ownerRouter.post("/change-role", protect, changeRoletoOwner);

// #region User Info
ownerRouter.post("/dashboard-stats", protect, getDashboardStats);
ownerRouter.post(
  "/update-image",
  upload.single("userImage"),
  protect,
  updateUserImage,
);
// #endregion

// #region Vehicle routes
ownerRouter.post(
  "/add-vehicle",
  protect,
  upload.single("vehicleImage"),
  addVehicle,
);

ownerRouter.get("/owner-vehicles", protect, getOwnerVehicles);
ownerRouter.post("/toggle-vehicle", protect, toggleVehicleAvailability);
ownerRouter.post("/delete-vehicle", protect, deleteVehicle);

// #endregion

export default ownerRouter;
