import cors from "cors";
import "dotenv/config";
import express from "express";
import { setServers } from "node:dns/promises";
import connectDB from "./configs/db.ts";
import aiRouter from "./routes/aiRoutes.ts";
import bookingRouter from "./routes/bookingRoute.ts";
import ownerRouter from "./routes/ownerRoutes.ts";
import userRouter from "./routes/userRoutes.ts";

// Set DNS servers
setServers(["1.1.1.1", "8.8.8.8"]);
// Initialize Express app
const app = express();

// Connect to MongoDB
await connectDB();

const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Server is running");
});

// user apis
app.use("/api/user", userRouter);
// owner apis
app.use("/api/owner", ownerRouter);
// booking apis
app.use("/api/booking", bookingRouter);
// ai apis
app.use("/api/ai", aiRouter);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
