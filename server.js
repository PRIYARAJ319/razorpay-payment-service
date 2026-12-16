require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const auth_routes = require("./src/routes/auth_routes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Razorpay backend server is running",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", auth_routes);

const payment_router = require("./src/routes/payment_routes");
app.use("/api/payment", payment_router);

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.mongo_url)
  .then(() => {
    console.log("Connected to MongoDB Atlas (razorpay_app)");
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });