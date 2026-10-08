import type { Request, Response } from "express";
import mongoose from "mongoose";
import Booking from "../models/Booking.ts";
import Vehicle from "../models/Vehicle.ts";

interface AuthRequest extends Request {
  user?: InstanceType<typeof mongoose.Model>;
}

const checkAvailability = async (
  vehicleId: mongoose.Schema.Types.ObjectId,
  pickupDate: string,
  returnDate: string,
) => {
  try {
    // Validate input fields
    if (!vehicleId || !pickupDate || !returnDate) {
      return false;
    }

    const bookings = await Booking.find({
      vehicle: vehicleId,
      $or: [
        {
          pickupDate: { $lte: new Date(returnDate) },
          returnDate: { $gte: new Date(pickupDate) },
        },
      ],
    });

    if (bookings.length > 0) {
      return false;
    } else {
      return true;
    }
  } catch (error) {
    console.error("Error in checkAvailability:", error);
    return false;
  }
};

export const checkAvailabilityById = async (req: Request, res: Response) => {
  try {
    const { location, pickupDate, returnDate } = req.body;

    // Validate input fields
    if (!location || !pickupDate || !returnDate) {
      res.status(400).json({ message: "All fields are required" });
      return;
    }

    const vehicles = await Vehicle.find({
      location: location,
      isAvailable: true,
    });

    const availableVehiclesPromises = vehicles.map(async (vehicle) => {
      const isAvailable = await checkAvailability(
        new mongoose.Schema.Types.ObjectId(vehicle._id.toString()),
        pickupDate,
        returnDate,
      );

      return { ...vehicle._id, isAvailable };
    });

    const availableVehicles = await Promise.all(availableVehiclesPromises);

    res.status(200).json({
      availableVehicles: availableVehicles.filter(
        (vehicle) => vehicle.isAvailable,
      ),
    });
  } catch (error) {
    console.error("Error in checkAvailabilityById:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const createBooking = async (req: AuthRequest, res: Response) => {
  try {
    const { vehicleId, pickupDate, returnDate } = req.body;

    // Validate input fields
    if (!vehicleId || !pickupDate || !returnDate) {
      res.status(400).json({ message: "All fields are required" });
      return;
    }

    const isAvailable = await checkAvailability(
      vehicleId,
      pickupDate,
      returnDate,
    );

    if (!isAvailable) {
      res.status(400).json({ message: "Vehicle is not available" });
      return;
    }

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      res.status(404).json({ message: "Vehicle not found" });
      return;
    }

    const booking = new Booking({
      vehicle: vehicle._id,
      pickupDate: pickupDate,
      returnDate: returnDate,
      price:
        vehicle.pricePerDay *
        Math.ceil(
          (new Date(returnDate).getTime() - new Date(pickupDate).getTime()) /
            (1000 * 60 * 60 * 24),
        ),
      status: "pending",
      owner: vehicle.owner,
      user: req.user?._id,
    });

    await booking.save();

    res.status(201).json({ message: "Booking created successfully", booking });
  } catch (error) {
    console.error("Error in createBooking:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAllBookingsOfUser = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req?.user?._id;

    const bookings = await Booking.find({ user: userId })
      .populate("vehicle")
      .populate("owner")
      .sort({ createdAt: -1 });

    res.status(200).json({ bookings });
  } catch (error) {
    console.error("Error in getAllBookingsOfUser:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAllBookingsOfOwner = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const ownerId = req?.user?._id;

    const bookings = await Booking.find({ owner: ownerId })
      .populate("vehicle")
      .populate("user")
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({ bookings });
  } catch (error) {
    console.error("Error in getAllBookingsOfOwner:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateBookingStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { bookingId, status } = req.body;

    // Validate input fields
    if (!bookingId || !status) {
      res.status(400).json({ message: "Booking ID and status are required" });
      return;
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }

    booking.status = status;
    await booking.save();

    res.status(200).json({ message: "Booking status updated", booking });
  } catch (error) {
    console.error("Error in updateBookingStatus:", error);
    res.status(500).json({ message: "Server error" });
  }
};
