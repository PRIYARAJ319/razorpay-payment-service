const razorpay_client = require("../config/razorpay");
const payment_model = require("../models/payment");

const create_order = async (req, res) => {
  console.log("Request body:", req.body);

  try {
    const amount_in_rupees = Number(req.body.amount);
    const currency_code = req.body.currency || "INR";

    if (!amount_in_rupees || amount_in_rupees <= 0) {
      return res.status(400).json({ message: "Valid amount is required" });
    }

    const amount_in_paise = Math.round(amount_in_rupees * 100);
    const receipt_id = `rcpt_${Date.now()}`;

    const razorpay_order = await razorpay_client.orders.create({
      amount: amount_in_paise,
      currency: currency_code,
      receipt: receipt_id,
    });

    const saved_payment = await payment_model.create({
      user_id: req.user.user_id,
      razorpay_order_id: razorpay_order.id,
      amount: amount_in_rupees,
      currency: currency_code,
      payment_status: "created",
    });

    return res.status(201).json({
      message: "Razorpay order created successfully",
      order: razorpay_order,
      payment: saved_payment,
    });
  } catch (error) {
    console.error("Create order error:", error);
    return res.status(500).json({ message: "Failed to create Razorpay order" });
  }
};

module.exports = {
  create_order,
};