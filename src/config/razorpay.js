const razorpay_sdk = require("razorpay");

console.log("Razorpay Key ID exists:", !!process.env.razorpay_key_id);
console.log("Razorpay Secret exists:", !!process.env.razorpay_key_secret);

const razorpay_client = new razorpay_sdk({
  key_id: process.env.razorpay_key_id,
  key_secret: process.env.razorpay_key_secret,
});

module.exports = razorpay_client;