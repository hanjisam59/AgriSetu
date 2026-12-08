
const mongoose = require("mongoose");
const path = require("path");
const dotenv = require("dotenv");

// Load .env from the AgriSetu project root
dotenv.config({
  path: path.resolve(__dirname, "../../.env"),
});

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI) {
      throw new Error("MONGODB_URI is missing from the root .env file");
    }

    await mongoose.connect(mongoURI);

    console.log("MongoDB Connected Successfully!");
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
