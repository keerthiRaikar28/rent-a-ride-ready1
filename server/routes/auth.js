import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";

const router = Router();
const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
export const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, vendorStatus: u.vendorStatus });
const pack = (u) => ({ token: sign(u), user: publicUser(u) });

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || password.length < 6)
      return res.status(400).json({ message: "Name, email and a password of 6+ characters are required" });
    if (await User.findOne({ email: email.toLowerCase() }))
      return res.status(400).json({ message: "That email is already registered" });
    const isVendor = role === "vendor";
    const user = await User.create({
      name, email, password: await bcrypt.hash(password, 10),
      role: isVendor ? "vendor" : "user", vendorStatus: isVendor ? "pending" : "none",
    });
    res.status(201).json(pack(user));
  } catch (e) { next(e); }
});

router.post("/login", async (req, res, next) => {
  try {
    const user = await User.findOne({ email: (req.body.email || "").toLowerCase() });
    if (!user || !(await bcrypt.compare(req.body.password || "", user.password)))
      return res.status(401).json({ message: "Email or password is incorrect" });
    res.json(pack(user));
  } catch (e) { next(e); }
});

router.get("/me", protect, (req, res) => res.json(publicUser(req.user)));

export default router;
