import { Router } from "express";
import Booking from "../models/Booking.js";
import Vehicle from "../models/Vehicle.js";
import { protect, roles } from "../middleware/auth.js";
import { sendMail } from "../utils/mail.js";

const router = Router();
const DAY = 86400000;
const fmt = (d) => new Date(d).toDateString();

router.post("/", protect, roles("user"), async (req, res, next) => {
  try {
    const { vehicleId, startDate, endDate, pickup, drop } = req.body;
    const start = new Date(startDate), end = new Date(endDate);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (isNaN(start) || isNaN(end) || end < start || start < today)
      return res.status(400).json({ message: "Choose valid dates, starting today or later" });

    const vehicle = await Vehicle.findById(vehicleId).populate("owner", "name email");
    if (!vehicle || vehicle.status !== "approved" || !vehicle.available)
      return res.status(404).json({ message: "Vehicle is not available" });

    const clash = await Booking.findOne({ vehicle: vehicleId, status: "confirmed", startDate: { $lte: end }, endDate: { $gte: start } });
    if (clash) return res.status(409).json({ message: "Already booked for those dates. Try other dates." });

    const days = Math.round((end - start) / DAY) + 1;
    const booking = await Booking.create({
      user: req.user._id, vehicle: vehicleId, vendor: vehicle.owner._id, startDate: start, endDate: end,
      pickup: pickup || vehicle.location, drop: drop || vehicle.location, totalPrice: days * vehicle.pricePerDay,
    });

    const info = `${vehicle.name}\n${fmt(start)} to ${fmt(end)} (${days} day${days > 1 ? "s" : ""})\nPickup: ${booking.pickup} | Drop: ${booking.drop}\nTotal: Rs ${booking.totalPrice}`;
    sendMail(req.user.email, "Your Rent a Ride booking is confirmed", `Hi ${req.user.name},\n\nYour booking is confirmed.\n\n${info}`);
    sendMail(vehicle.owner.email, "New booking for your vehicle", `${req.user.name} booked your vehicle.\n\n${info}`);
    res.status(201).json(booking);
  } catch (e) { next(e); }
});

router.get("/mine", protect, async (req, res, next) => {
  try { res.json(await Booking.find({ user: req.user._id }).populate("vehicle").sort({ createdAt: -1 })); } catch (e) { next(e); }
});

router.get("/vendor", protect, roles("vendor"), async (req, res, next) => {
  try {
    res.json(await Booking.find({ vendor: req.user._id }).populate("vehicle").populate("user", "name email").sort({ createdAt: -1 }));
  } catch (e) { next(e); }
});

router.get("/", protect, roles("admin"), async (req, res, next) => {
  try {
    res.json(await Booking.find().populate("vehicle").populate("user", "name email").sort({ createdAt: -1 }));
  } catch (e) { next(e); }
});

router.patch("/:id/cancel", protect, async (req, res, next) => {
  try {
    const b = await Booking.findById(req.params.id);
    if (!b) return res.status(404).json({ message: "Booking not found" });
    if (String(b.user) !== String(req.user._id) && req.user.role !== "admin")
      return res.status(403).json({ message: "Not your booking" });
    b.status = "cancelled";
    await b.save();
    res.json(b);
  } catch (e) { next(e); }
});

export default router;
