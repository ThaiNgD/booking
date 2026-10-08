import mongoose, { Schema } from "mongoose";

const vehicleSchema: Schema = new Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    brand: { type: String, required: true },
    model: { type: String, required: true },
    image: { type: String, required: true },
    year: { type: Number, required: true },
    category: { type: String, required: true },
    licensePlate: { type: String, required: true },
    color: { type: String, required: true },
    capacity: { type: Number, required: true },
    fuelType: { type: String, required: true },
    pricePerHour: { type: Number, required: true },
    pricePerDay: { type: Number, required: true },
    location: { type: String, required: true },
    description: { type: String, required: true },
    isAvailable: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export interface IVehicle {
  owner: mongoose.Types.ObjectId | null;
  brand: string;
  model: string;
  year: number;
  licensePlate: string;
  color: string;
  capacity: number;
  fuelType: string;
  location: string;
  pricePerHour: number;
  pricePerDay: number;
  image: string;
  category: string;
  description: string;
  isAvailable: boolean;
  isActive: boolean;
}

const Vehicle = mongoose.model<IVehicle>("Vehicle", vehicleSchema);

export default Vehicle;
