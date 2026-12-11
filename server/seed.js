import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Vehicle from "./models/Vehicle.js";
import Booking from "./models/Booking.js";

dotenv.config();
await mongoose.connect(process.env.MONGO_URI);
await Promise.all([User.deleteMany(), Vehicle.deleteMany(), Booking.deleteMany()]);

const hash = (p) => bcrypt.hash(p, 10);
const [, vendor] = await User.create([
  { name: "Admin", email: "admin@rentaride.com", password: await hash("admin123"), role: "admin" },
  { name: "Demo Vendor", email: "vendor@rentaride.com", password: await hash("vendor123"), role: "vendor", vendorStatus: "approved" },
  { name: "New Vendor", email: "newvendor@rentaride.com", password: await hash("vendor123"), role: "vendor", vendorStatus: "pending" },
  { name: "Demo User", email: "user@rentaride.com", password: await hash("user123") },
]);

const img = (t) => `https://placehold.co/600x400/0E7C86/FFFFFF?text=${encodeURIComponent(t)}`;
const mk = (name, type, seats, fuel, pricePerDay, location) =>
  ({ name, type, seats, fuel, pricePerDay, location, image: img(name), owner: vendor._id, status: "approved" });
await Vehicle.insertMany([
  mk("Royal Enfield Classic 350", "bike", 2, "Petrol", 900, "Bengaluru"),
  mk("Honda Activa 6G", "scooter", 2, "Petrol", 400, "Bengaluru"),
  mk("Ather 450X", "scooter", 2, "Electric", 550, "Hosur"),
  mk("Maruti Swift", "car", 5, "Petrol", 1800, "Bengaluru"),
  mk("Hyundai Creta", "suv", 5, "Diesel", 2800, "Mysuru"),
  mk("Mahindra Thar", "suv", 4, "Diesel", 3200, "Coorg"),
  { ...mk("Toyota Innova", "suv", 7, "Diesel", 3500, "Chennai"), status: "pending" },
]);

console.log("Seeded.\nAdmin: admin@rentaride.com / admin123\nVendor (approved): vendor@rentaride.com / vendor123\nVendor (pending): newvendor@rentaride.com / vendor123\nUser: user@rentaride.com / user123");
process.exit(0);
