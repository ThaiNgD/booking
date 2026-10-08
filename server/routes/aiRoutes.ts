import express from "express";
import {
  checkAvailabilityById,
  createBooking,
  getAllBookingsOfOwner,
  getAllBookingsOfUser,
  updateBookingStatus,
} from "../controllers/bookingController.ts";
import { protect } from "../middleware/auth.ts";

const aiRouter = express.Router();

// Booking routes
aiRouter.post("/check-availability", protect, checkAvailabilityById);
aiRouter.post("/create-booking", protect, createBooking);
aiRouter.post("/all-user-bookings", protect, getAllBookingsOfUser);
aiRouter.post("/all-owner-bookings", protect, getAllBookingsOfOwner);
aiRouter.post("/update-booking-status", protect, updateBookingStatus);

export default aiRouter;
