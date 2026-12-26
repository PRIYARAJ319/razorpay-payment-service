const express = require("express");
const payment_router = express.Router();

const verify_token = require("../middlewares/auth_middleware");

const {
  create_order,
  verify_payment
} = require("../controllers/payment_controller");

payment_router.post("/create-order", verify_token, create_order);

payment_router.post("/verify-payment", verify_token, verify_payment);

module.exports = payment_router;