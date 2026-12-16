const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const otp_model = require("../models/otp");
const user_model = require("../models/user");
const send_otp_email = require("../utils/send_email");

const hash_otp = (otp_code) => {
  return crypto.createHash("sha256").update(String(otp_code)).digest("hex");
};

const send_otp = async (req, res) => {
  try {
    const raw_name = req.body.name;
    const raw_email = req.body.email;

    if (!raw_email) {
      return res.status(400).json({ message: "email is required" });
    }

    const clean_email = String(raw_email).trim().toLowerCase();
    const clean_name = raw_name ? String(raw_name).trim() : clean_email.split("@")[0];

    const otp_code = String(crypto.randomInt(100000, 999999));
    const hashed_otp = hash_otp(otp_code);
    const expires_at = new Date(Date.now() + 5 * 60 * 1000);

    await otp_model.findOneAndUpdate(
      { email: clean_email },
      { email: clean_email, otp_hash: hashed_otp, expires_at },
      { upsert: true, returnDocument: "after" }
    );

    await user_model.findOneAndUpdate(
      { email: clean_email },
      {
        $setOnInsert: { name: clean_name, email: clean_email },
      },
      { upsert: true, returnDocument: "after" }
    );

    await send_otp_email(clean_email, otp_code);

    return res.status(200).json({ message: "OTP sent successfully" });
  } catch (err) {
    console.error("Send OTP error:", err);
    return res.status(500).json({ message: "Failed to send OTP" });
  }
};

const verify_otp = async (req, res) => {
  try {
    const raw_email = req.body.email;
    const raw_otp = req.body.otp;

    if (!raw_email || !raw_otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const clean_email = String(raw_email).trim().toLowerCase();
    const otp_record = await otp_model.findOne({ email: clean_email });

    if (!otp_record) {
      return res.status(400).json({ message: "OTP expired or not found" });
    }

    if (otp_record.expires_at < new Date()) {
      await otp_model.deleteOne({ _id: otp_record._id });
      return res.status(400).json({ message: "OTP expired" });
    }

    const incoming_hash = hash_otp(String(raw_otp).trim());
    if (incoming_hash !== otp_record.otp_hash) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    await otp_model.deleteOne({ _id: otp_record._id });

    const current_user = await user_model.findOneAndUpdate(
      { email: clean_email },
      { is_verified: true },
      { returnDocument: "after" }
    );

    const auth_token = jwt.sign(
      { user_id: current_user._id, email: current_user.email },
      process.env.jwt_secret,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "OTP verified successfully",
      token: auth_token,
      user: current_user,
    });
  } catch (err) {
    console.error("Verify OTP error:", err);
    return res.status(500).json({ message: "Failed to verify OTP" });
  }
};

module.exports = {
  send_otp,
  verify_otp,
};