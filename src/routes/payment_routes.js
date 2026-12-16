const express = require("express");
const payment_router = express.Router();
const verify_token = require("../middlewares/auth_middleware");
const { create_order } = require("../controllers/payment_controller");

payment_router.post("/create-order", verify_token, create_order);

module.exports = payment_router;