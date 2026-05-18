const express = require("express");
const router = express.Router();
const {
  createOrder,
  verifyPayment,
  getMyOrders,
  getOrders,
} = require("../controllers/orderController");
const { protect, admin } = require("../middleware/authMiddleware");

router.route("/").post(protect, createOrder).get(protect, admin, getOrders);
router.post("/verify", protect, verifyPayment);
router.get("/myorders", protect, getMyOrders);

module.exports = router;