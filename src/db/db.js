
const mongoose = require("mongoose");

const connect_db = async () => {
  try {
    const connection = await mongoose.connect(process.env.mongo_url);
    console.log(`MongoDB connected: ${connection.connection.host}`);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
};

module.exports = connect_db;
