import { Router } from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import Vehicle from "../models/Vehicle.js";
import Booking from "../models/Booking.js";
import { protect, roles } from "../middleware/auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, "../uploads"),
    filename: (req, file, cb) => cb(null, Date.now() + "-" + Math.round(Math.random() * 1e6) + path.extname(file.originalname)),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith("image/")),
});

const router = Router();
const SORTS = { price_asc: { pricePerDay: 1 }, price_desc: { pricePerDay: -1 }, newest: { createdAt: -1 } };

// Public: approved vehicles with search / filter / sort / date availability
router.get("/", async (req, res, next) => {
  try {
    const { q, type, location, maxPrice, sort, start, end } = req.query;
    const filter = { status: "approved", available: true };
    if (q) filter.name = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    if (type) filter.type = type;
    if (location) filter.location = location;
    if (maxPrice) filter.pricePerDay = { $lte: Number(maxPrice) };
    let list = await Vehicle.find(filter).sort(SORTS[sort] || SORTS.newest);
    if (start && end) {
      const busy = await Booking.find({
        status: "confirmed", startDate: { $lte: new Date(end) }, endDate: { $gte: new Date(start) },
      }).distinct("vehicle");
      const busySet = new Set(busy.map(String));
      list = list.filter((v) => !busySet.has(String(v._id)));
    }
    res.json(list);
  } catch (e) { next(e); }
});

router.get("/mine", protect, roles("vendor"), async (req, res, next) => {
  try { res.json(await Vehicle.find({ owner: req.user._id }).sort({ createdAt: -1 })); } catch (e) { next(e); }
});

router.get("/all", protect, roles("admin"), async (req, res, next) => {
  try { res.json(await Vehicle.find().populate("owner", "name email").sort({ status: -1, createdAt: -1 })); } catch (e) { next(e); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const v = await Vehicle.findById(req.params.id);
    if (!v || v.status !== "approved") return res.status(404).json({ message: "Vehicle not found" });
    res.json(v);
  } catch (e) { next(e); }
});

router.post("/", protect, roles("vendor", "admin"), upload.single("image"), async (req, res, next) => {
  try {
    const isAdmin = req.user.role === "admin";
    if (!isAdmin && req.user.vendorStatus !== "approved")
      return res.status(403).json({ message: "Your vendor account is awaiting admin approval" });
    const { name, type, seats, fuel, pricePerDay, location, imageUrl } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : imageUrl || "";
    const v = await Vehicle.create({
      name, type, seats, fuel, pricePerDay, location, image,
      owner: req.user._id, status: isAdmin ? "approved" : "pending",
    });
    res.status(201).json(v);
  } catch (e) { next(e); }
});

router.patch("/:id/status", protect, roles("admin"), async (req, res, next) => {
  try {
    if (!["approved", "rejected", "pending"].includes(req.body.status)) return res.status(400).json({ message: "Invalid status" });
    res.json(await Vehicle.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }));
  } catch (e) { next(e); }
});

router.patch("/:id/availability", protect, roles("vendor", "admin"), async (req, res, next) => {
  try {
    const v = await Vehicle.findById(req.params.id);
    if (!v) return res.status(404).json({ message: "Vehicle not found" });
    if (req.user.role !== "admin" && String(v.owner) !== String(req.user._id)) return res.status(403).json({ message: "Not your vehicle" });
    v.available = !v.available;
    await v.save();
    res.json(v);
  } catch (e) { next(e); }
});

router.delete("/:id", protect, roles("vendor", "admin"), async (req, res, next) => {
  try {
    const v = await Vehicle.findById(req.params.id);
    if (!v) return res.status(404).json({ message: "Vehicle not found" });
    if (req.user.role !== "admin" && String(v.owner) !== String(req.user._id)) return res.status(403).json({ message: "Not your vehicle" });
    await v.deleteOne();
    res.json({ message: "Vehicle removed" });
  } catch (e) { next(e); }
});

export default router;
