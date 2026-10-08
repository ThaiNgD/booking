import mongoose, { Schema } from "mongoose";

const bookingSchema: Schema = new Schema(
  {
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    returnDate: { type: Date, required: true },
    pickupDate: { type: Date, required: true },
    price: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled"],
      required: true,
    },
  },
  { timestamps: true },
);

export interface IBooking {
  vehicle: mongoose.Schema.Types.ObjectId;
  owner: mongoose.Types.ObjectId | null;
  user: mongoose.Schema.Types.ObjectId;
  returnDate: Date;
  pickupDate: Date;
  price: number;
  status: string;
}

const Booking = mongoose.model<IBooking>("Booking", bookingSchema);

export default Booking;
