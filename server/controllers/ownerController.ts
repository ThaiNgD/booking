import type { Request, Response } from "express";
import fs from "fs";
import imagekit from "../configs/imagekit.ts";
import Booking, { IBooking } from "../models/Booking.ts";
import User from "../models/User.ts";
import Vehicle from "../models/Vehicle.ts";

interface AuthRequest extends Request {
  user?: InstanceType<typeof User>;
  file?: any; // Assuming file is of any type, you can specify the type based on your implementation
}

export const changeRoletoOwner = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { userId } = req.body;

    // Validate input fields
    if (!userId) {
      res.status(400).json({ message: "User ID is required" });
      return;
    }

    // Find the user by ID and update the role to 'owner'
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { role: "owner" },
      { new: true },
    );

    if (!updatedUser) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res
      .status(200)
      .json({ message: "Role updated to owner", user: updatedUser });
  } catch (error) {
    console.error("Error in changeRoletoOwner:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// #region Vehicle

export const addVehicle = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const userId = req?.user?._id; // Assuming userId is sent in the request body
    console.log(userId);
    const {
      brand,
      model,
      year,
      licensePlate,
      color,
      capacity,
      fuelType,
      location,
      pricePerHour,
      pricePerDay,
      category,
      description,
      isAvailable,
      isActive,
    } = JSON.parse(req.body?.vehicleData || "{}"); // Parse vehicleData from the request body

    let transformedUrl = ""; // Initialize transformedUrl
    const imageFile = req.file; // Assuming the image file is sent in the request

    console.log("Image:", imageFile);

    console.log("Car Data:", req.body?.vehicleData);

    // 2. Check if the file actually exists to fix the TypeScript error
    if (imageFile && imageFile.path) {
      const fileBuffer = fs.readFileSync(imageFile?.path, "utf8");
      const uploadFile = await imagekit.upload({
        file: fileBuffer,
        fileName: imageFile.originalname,
        folder: "/vehicles",
      });
      // URL with basic transformations
      transformedUrl = imagekit.url({
        path: uploadFile.filePath,
        urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT || "",
        transformation: [
          {
            width: "1280",
          },
          {
            crop: "maintain_ratio",
          },
          {
            quality: "auto",
          },
          {
            format: "webp",
          },
        ],
      });
    }

    // Validate input fields
    if (
      !brand ||
      !model ||
      !year ||
      !licensePlate ||
      !color ||
      !capacity ||
      !fuelType ||
      !pricePerHour ||
      !pricePerDay ||
      !category ||
      !location
    ) {
      res.status(400).json({ message: "All required fields must be provided" });
      return;
    }

    // Create a new vehicle instance
    const newVehicle = new Vehicle({
      owner: userId,
      brand,
      model,
      year,
      licensePlate,
      color,
      capacity,
      fuelType,
      location,
      description,
      pricePerHour, // Default to 0 if not provided
      pricePerDay, // Default to 0 if not provided
      isAvailable,
      isActive,
      image: transformedUrl, // Use the transformed URL for the image
      category, // Default to "default" if not provided,
    });

    // Save the vehicle to the database
    const savedVehicle = await newVehicle.save();

    res
      .status(201)
      .json({ message: "Vehicle added successfully", vehicle: savedVehicle });
  } catch (error) {
    console.error("Error in addVehicle:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// export const getOwnerofVehicle = async (
//   req: AuthRequest,
//   res: Response,
// ): Promise<void> => {
//   try {
//     const { vehicleId } = req.params;

//     // Validate input fields
//     if (!vehicleId) {
//       res.status(400).json({ message: "Vehicle ID is required" });
//       return;
//     }

//     // Find the vehicle by ID and populate the owner field
//     const vehicle = await Vehicle.findById(vehicleId).populate("owner");

//     if (!vehicle) {
//       res.status(404).json({ message: "Vehicle not found" });
//       return;
//     }
//   } catch (error) {
//     console.error("Error in getOwnerofVehicle:", error);
//     res.status(500).json({ message: "Server error" });
//   }
// };

export const getOwnerVehicles = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const userId = req?.user?._id; // Assuming userId is sent in the request body
    console.log(userId);

    // Validate input fields
    if (!userId) {
      res.status(400).json({ message: "User ID is required" });
      return;
    }

    // Find all vehicles associated with the owner
    const vehicles = await Vehicle.find({ owner: userId });

    res.status(200).json({ vehicles });
  } catch (error) {
    console.error("Error in getOwnerVehicles:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const toggleVehicleAvailability = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const userId = req?.user?._id; // Assuming userId is sent in the request body
    const { vehicleId } = req.body;

    const vehicle = await Vehicle.findById(vehicleId);

    if (vehicle?.owner?.toString() !== userId?.toString()) {
      res.status(403).json({
        message: "You are not authorized to toggle this vehicle's availability",
      });
      return;
    }

    console.log(userId);
    // Validate input fields
    if (!vehicleId) {
      res.status(400).json({ message: "Vehicle ID is required" });
      return;
    }

    if (!vehicle) {
      res.status(404).json({ message: "Vehicle not found" });
      return;
    }

    // Toggle the availability status
    vehicle.isAvailable = !vehicle.isAvailable;

    // Save the updated vehicle
    const updatedVehicle = await vehicle.save();

    res.status(200).json({
      message: `Vehicle availability toggled to ${updatedVehicle.isAvailable}`,
      vehicle: updatedVehicle,
    });
  } catch (error) {
    console.error("Error in toggleVehicleAvailability:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const forceDeleteVehicle = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const userId = req?.user?._id; // Assuming userId is sent in the request body
    const { vehicleId } = req.body;

    const vehicle = await Vehicle.findById(vehicleId);

    if (vehicle?.owner?.toString() !== userId?.toString()) {
      res.status(403).json({
        message: "You are not authorized to delete this vehicle",
      });
      return;
    }

    // Validate input fields
    if (!vehicleId) {
      res.status(400).json({ message: "Vehicle ID is required" });
      return;
    }

    if (!vehicle) {
      res.status(404).json({ message: "Vehicle not found" });
      return;
    }

    // Delete the vehicle
    await Vehicle.findByIdAndDelete(vehicleId);

    res.status(200).json({ message: "Vehicle deleted successfully" });
  } catch (error) {
    console.error("Error in forceDeleteVehicle:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteVehicle = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const userId = req?.user?._id; // Assuming userId is sent in the request body
    const { vehicleId } = req.body;

    const vehicle = await Vehicle.findById(vehicleId);

    if (vehicle?.owner?.toString() !== userId?.toString()) {
      res.status(403).json({
        message: "You are not authorized to delete this vehicle",
      });
      return;
    }

    // Validate input fields
    if (!vehicleId) {
      res.status(400).json({ message: "Vehicle ID is required" });
      return;
    }

    if (!vehicle) {
      res.status(404).json({ message: "Vehicle not found" });
      return;
    }

    // Soft delete the vehicle by setting isActive to false
    vehicle.isActive = false;
    vehicle.isAvailable = false; // Optionally, also set isAvailable to false
    vehicle.owner = null; // Optionally, remove the owner reference
    // Save the updated vehicle
    const updatedVehicle = await vehicle.save();

    res.status(200).json({
      message: "Vehicle soft deleted successfully",
      vehicle: updatedVehicle,
    });
  } catch (error) {
    console.error("Error in deleteVehicle:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// #endregion

// #region Owner Dashboard

export const getAllOwnerVehicles = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const userId = req?.user?._id; // Assuming userId is sent in the request body
    console.log(userId);

    // Validate input fields
    if (!userId) {
      res.status(400).json({ message: "User ID is required" });
      return;
    }

    // Find all vehicles associated with the owner
    const vehicles = await Vehicle.find({ owner: userId });

    res.status(200).json({ vehicles });
  } catch (error) {
    console.error("Error in getAllOwnerVehicles:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getDashboardStats = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const userId = req?.user?._id; // Assuming userId is sent in the request body

    // Validate input fields
    if (!userId) {
      res.status(400).json({ message: "User ID is required" });
      return;
    }

    // Count the total number of vehicles for the owner
    const totalVehicles = await Vehicle.countDocuments({ owner: userId });

    // Count the total number of bookings for the owner
    const totalBookings = await Booking.countDocuments({ owner: userId });

    const pendingBookings = await Booking.countDocuments({
      owner: userId,
      status: "pending",
    });

    const confirmedBookings = await Booking.countDocuments({
      owner: userId,
      status: "confirmed",
    });

    const recentBookings = await Booking.find({ owner: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("vehicle")
      .populate("user")
      .select("-password");

    const bookings = await Booking.find({ owner: userId });

    const monthlyRevenue = bookings
      .slice()
      .filter((booking) => booking.status === "confirmed")
      .reduce((total: number, booking: IBooking) => total + booking.price, 0);

    res.status(200).json({
      totalVehicles,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      monthlyRevenue,
      recentBookings,
    });
  } catch (error) {
    console.error("Error in getDashboardStats:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// #endregion

// #region Owner Info

export const updateUserImage = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const userId = req?.user?._id; // Assuming userId is sent in the request body
    const imageFile = req.file; // Assuming the image file is sent in the request

    console.log("Image:", imageFile);

    if (!imageFile || !imageFile.path) {
      res.status(400).json({ message: "Image file is required" });
      return;
    }

    const fileBuffer = fs.readFileSync(imageFile.path, "utf8");
    const uploadFile = await imagekit.upload({
      file: fileBuffer,
      fileName: imageFile.originalname,
      folder: "/users",
    });

    // URL with basic transformations
    const transformedUrl = imagekit.url({
      path: uploadFile.filePath,
      transformation: [
        {
          width: 400,
        },
        {
          quality: "auto",
        },
        {
          format: "webp",
        },
      ],
    });

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { image: transformedUrl },
      { new: true },
    );

    if (!updatedUser) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.status(200).json({ imageUrl: transformedUrl });
  } catch (error) {
    console.error("Error in updateUserImage:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// #endregion
