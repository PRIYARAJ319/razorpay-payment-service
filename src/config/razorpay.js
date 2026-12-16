const razorpay_sdk = require("razorpay");

const razorpay_client = new razorpay_sdk({
  key_id: process.env.razorpay_key_id,
  key_secret: process.env.razorpay_key_secret,
});

module.exports = razorpay_client;