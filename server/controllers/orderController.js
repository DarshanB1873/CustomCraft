const Razorpay = require("razorpay");
const crypto = require("crypto");
const Order = require("../models/Order");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "test_key_id",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "test_key_secret",
});

// @desc    Create new order & Razorpay order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  try {
    const { products, deliveryAddress, totalAmount } = req.body;

    if (!products || products.length === 0) {
      return res.status(400).json({ msg: "No order items" });
    }

    const options = {
      amount: totalAmount * 100, // Razorpay amount in paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    let razorpayOrder;
    try {
      razorpayOrder = await razorpay.orders.create(options);
    } catch (err) {
      console.warn("Razorpay API Key invalid or missing. Generating Mock Order for demonstration purposes.");
      razorpayOrder = {
        id: `mock_order_${Date.now()}`,
        amount: options.amount,
      };
    }

    const order = new Order({
      userId: req.user._id,
      products,
      deliveryAddress,
      totalAmount,
      razorpayOrderId: razorpayOrder.id,
      paymentStatus: "Pending",
    });

    const createdOrder = await order.save();
    
    res.status(201).json({ order: createdOrder, razorpayOrder });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Verify Razorpay payment
// @route   POST /api/orders/verify
// @access  Private
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    let isAuthentic = false;

    if (razorpay_order_id && razorpay_order_id.startsWith("mock_")) {
      isAuthentic = true; // Auto verify mock orders
    } else {
      const sign = razorpay_order_id + "|" + razorpay_payment_id;
      const expectedSign = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "test_key_secret")
        .update(sign.toString())
        .digest("hex");
        
      isAuthentic = (expectedSign === razorpay_signature);
    }

    if (isAuthentic) {
      // Payment is successful
      const order = await Order.findOne({ razorpayOrderId: razorpay_order_id });
      if (order) {
        order.paymentStatus = "Completed";
        order.razorpayPaymentId = razorpay_payment_id || `mock_payment_${Date.now()}`;
        await order.save();
      }
      return res.status(200).json({ msg: "Payment verified successfully", order });
    } else {
      return res.status(400).json({ msg: "Invalid signature sent!" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).populate("userId", "id name email").sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  getMyOrders,
  getOrders,
};