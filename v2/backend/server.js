require("dotenv").config();
const express = require("express");
const menu = require("./menu");
const coupon = require("./coupon");

const app = express();
const port = process.env.PORT || 3000;
const orders = [];

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", version: process.env.APP_VERSION || "v2", service: "food-backend" });
});

app.get("/api/menu", (req, res) => res.json(menu));

app.post("/api/coupon", (req, res) => {
  const { code, subtotal } = req.body;
  const result = coupon.validateCoupon(code, Number(subtotal));
  if (!result.valid) return res.status(400).json(result);
  res.json(result);
});

app.post("/api/orders", (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Items are required" });
  }

  const normalized = items.map((item) => ({
    id: item.id,
    name: item.name,
    price: Number(item.price),
    quantity: Number(item.quantity)
  }));
  const invalid = normalized.some((item) => !item.id || !item.name || item.price < 0 || item.quantity < 1);
  if (invalid) return res.status(400).json({ error: "Invalid order items" });

  const subtotal = normalized.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const couponCode = typeof req.body.couponCode === "string" ? req.body.couponCode : "";
  const couponResult = coupon.validateCoupon(couponCode, subtotal);
  const discount = couponResult.valid ? couponResult.discount : 0;
  const total = subtotal - discount;
  const order = { id: `ORD-${Date.now()}`, items: normalized, subtotal, discount, total, status: "Confirmed", createdAt: new Date().toISOString() };
  orders.push(order);
  res.status(201).json(order);
});

app.listen(port, "0.0.0.0", () => console.log(`Food backend v2 listening on ${port}`));
