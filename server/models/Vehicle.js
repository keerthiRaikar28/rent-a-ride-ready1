import mongoose from "mongoose";
const vehicleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, enum: ["bike", "scooter", "car", "suv"], required: true },
    seats: { type: Number, default: 2 },
    fuel: { type: String, default: "Petrol" },
    pricePerDay: { type: Number, required: true },
    location: { type: String, required: true },
    image: { type: String, default: "" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);
export default mongoose.model("Vehicle", vehicleSchema);
