import { Router } from "express";
import User from "../models/User.js";
import Vehicle from "../models/Vehicle.js";
import Booking from "../models/Booking.js";
import { protect, roles } from "../middleware/auth.js";

const router = Router();
router.use(protect, roles("admin"));

router.get("/stats", async (req, res, next) => {
  try {
    const [users, vendors, pendingVendors, vehicles, pendingVehicles, bookings, revenue] = await Promise.all([
      User.countDocuments({ role: "user" }),
      User.countDocuments({ role: "vendor" }),
      User.countDocuments({ role: "vendor", vendorStatus: "pending" }),
      Vehicle.countDocuments({ status: "approved" }),
      Vehicle.countDocuments({ status: "pending" }),
      Booking.countDocuments({ status: "confirmed" }),
      Booking.aggregate([{ $match: { status: "confirmed" } }, { $group: { _id: null, total: { $sum: "$totalPrice" } } }]),
    ]);
    res.json({ users, vendors, pendingVendors, vehicles, pendingVehicles, bookings, revenue: revenue[0]?.total || 0 });
  } catch (e) { next(e); }
});

router.get("/users", async (req, res, next) => {
  try { res.json(await User.find({ role: { $ne: "admin" } }).select("-password").sort({ createdAt: -1 })); } catch (e) { next(e); }
});

router.patch("/vendors/:id", async (req, res, next) => {
  try {
    if (!["approved", "rejected"].includes(req.body.status)) return res.status(400).json({ message: "Invalid status" });
    const u = await User.findOneAndUpdate({ _id: req.params.id, role: "vendor" }, { vendorStatus: req.body.status }, { new: true }).select("-password");
    if (!u) return res.status(404).json({ message: "Vendor not found" });
    res.json(u);
  } catch (e) { next(e); }
});

router.delete("/users/:id", async (req, res, next) => {
  try {
    const u = await User.findById(req.params.id);
    if (!u || u.role === "admin") return res.status(404).json({ message: "User not found" });
    if (u.role === "vendor") await Vehicle.deleteMany({ owner: u._id });
    await Booking.updateMany({ $or: [{ user: u._id }, { vendor: u._id }], status: "confirmed" }, { status: "cancelled" });
    await u.deleteOne();
    res.json({ message: "Removed" });
  } catch (e) { next(e); }
});

export default router;
