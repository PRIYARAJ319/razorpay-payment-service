
const express = require("express");
const cors = require("cors");

const auth_routes = require("./routes/auth_routes");
const payment_router = require("./routes/payment_routes");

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
app.use("/api/payment", payment_router);

module.exports = app;
