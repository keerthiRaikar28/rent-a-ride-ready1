import { Router } from "express";
import User from "../models/User.js";
import Booking from "../models/Booking.js";
import { protect } from "../middleware/auth.js";
import { publicUser } from "./auth.js";

const router = Router();

router.put("/me", protect, async (req, res, next) => {
  try {
    if (!req.body.name?.trim()) return res.status(400).json({ message: "Name can't be empty" });
    req.user.name = req.body.name.trim();
    await req.user.save();
    res.json(publicUser(req.user));
  } catch (e) { next(e); }
});

router.delete("/me", protect, async (req, res, next) => {
  try {
    if (req.user.role === "admin") return res.status(400).json({ message: "Admin accounts can't be deleted here" });
    await Booking.updateMany({ user: req.user._id, status: "confirmed" }, { status: "cancelled" });
    await User.findByIdAndDelete(req.user._id);
    res.json({ message: "Account deleted" });
  } catch (e) { next(e); }
});

export default router;
