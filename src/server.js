
require("dotenv").config();
const app = require("./app");
const connect_db = require("./db/db");

console.log("Project Started");

const start_server = async () => {
  try {
    await connect_db();

    const PORT = process.env.PORT || 5000;

    const server = app.listen(PORT, () => {
      console.log(`Server is ready on port ${PORT}`);
    });

    server.on("error", (error) => {
      console.error("Server error:", error);
    });

  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

start_server();
