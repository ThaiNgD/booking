import express from "express";
import {
  checkAvailabilityById,
  createBooking,
  getAllBookingsOfOwner,
  getAllBookingsOfUser,
  updateBookingStatus,
} from "../controllers/bookingController.ts";
import { protect } from "../middleware/auth.ts";

const bookingRouter = express.Router();

// Booking routes
bookingRouter.post("/check-availability", protect, checkAvailabilityById);
bookingRouter.post("/create-booking", protect, createBooking);
bookingRouter.post("/all-user-bookings", protect, getAllBookingsOfUser);
bookingRouter.post("/all-owner-bookings", protect, getAllBookingsOfOwner);
bookingRouter.post("/update-booking-status", protect, updateBookingStatus);

export default bookingRouter;
