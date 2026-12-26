
const crypto = require("crypto");

const razorpay_client = require("../config/razorpay");
const payment_model = require("../models/payment");

// Create Razorpay Order
const create_order = async (req, res) => {
  try {
    const amount_in_rupees = Number(req.body.amount);
    const currency_code = req.body.currency || "INR";

    if (!amount_in_rupees || amount_in_rupees <= 0) {
      return res.status(400).json({
        message: "Valid amount is required"
      });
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

    return res.status(500).json({
      message: "Failed to create Razorpay order"
    });
  }
};


// Verify Razorpay Payment
const verify_payment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        message: "Payment details are required"
      });
    }

    const payment_record = await payment_model.findOne({
      razorpay_order_id: razorpay_order_id,
      user_id: req.user.user_id
    });

    if (!payment_record) {
      return res.status(404).json({
        message: "Payment record not found"
      });
    }

    // Generate signature using HMAC SHA256
    const generated_signature = crypto
      .createHmac("sha256", process.env.razorpay_key_secret)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    // Validate Razorpay payment signature
    const signature_is_valid =
      typeof razorpay_signature === "string" &&
      /^[a-f0-9]{64}$/i.test(razorpay_signature) &&
      crypto.timingSafeEqual(
        Buffer.from(generated_signature, "hex"),
        Buffer.from(razorpay_signature, "hex")
      );

    if (!signature_is_valid) {
      return res.status(400).json({
        message: "Invalid payment signature"
      });
    }

    // Fetch actual payment details from Razorpay
    const razorpay_payment = await razorpay_client.payments.fetch(
      razorpay_payment_id
    );

    // Verify payment details
    if (
      razorpay_payment.order_id !== razorpay_order_id ||
      razorpay_payment.status !== "captured" ||
      razorpay_payment.amount !== payment_record.amount * 100 ||
      razorpay_payment.currency !== payment_record.currency
    ) {
      return res.status(400).json({
        message: "Payment details could not be verified"
      });
    }

    // Update payment record in MongoDB
    payment_record.razorpay_payment_id = razorpay_payment_id;
    payment_record.razorpay_signature = razorpay_signature;
    payment_record.payment_status = "paid";

    await payment_record.save();

    return res.status(200).json({
      message: "Payment verified successfully",
      payment: payment_record
    });

  } catch (error) {
    console.error("Verify payment error:", error);

    return res.status(500).json({
      message: "Payment verification failed"
    });
  }
};


module.exports = {
  create_order,
  verify_payment
};
