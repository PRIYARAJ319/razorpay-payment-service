const express = require("express");
const auth_router = express.Router();
const { send_otp, verify_otp } = require("../controllers/auth_controller");

auth_router.post("/send-otp", send_otp);
auth_router.post("/verify-otp", verify_otp);

module.exports = auth_router;