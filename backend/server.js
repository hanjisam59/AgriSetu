const path = require("path");
const dotenv = require("dotenv");

// Load .env from the AgriSetu project root
dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const cropLotRoutes = require("./routes/cropLotRoutes");
const requirementRoutes = require("./routes/requirementRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const offerRoutes = require("./routes/offerRoutes");
const aiRoutes = require("./routes/aiRoutes");
const mandiRoutes = require("./routes/mandiRoutes");
const costCalculationRoutes = require("./routes/costCalculationRoutes");

const app = express();

const PORT = Number(process.env.BACKEND_PORT || process.env.PORT || 5000);
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
const ML_SERVICE_URL =
  process.env.ML_SERVICE_URL || "http://127.0.0.1:8000";

// Middleware
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Backend root
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "AgriSetu Backend API is running",
    environment: process.env.NODE_ENV || "development",
  });
});

// Backend health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    service: "AgriSetu Backend",
    status: "running",
    database:
      require("mongoose").connection.readyState === 1
        ? "connected"
        : "disconnected",
  });
});

// ML service URL configuration check.
// This reports the configured URL but does not prove the ML service is online.
app.get("/api/ml-config", (req, res) => {
  res.json({
    success: true,
    mlServiceUrl: ML_SERVICE_URL,
    message: "ML service URL loaded from configuration",
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Crop Lot routes
app.use("/api/crop-lots", cropLotRoutes);

// Buyer Requirement routes
app.use("/api/requirements", requirementRoutes);

// Notification routes
app.use("/api/notifications", notificationRoutes);

// Offer routes
app.use("/api/offers", offerRoutes);

// AI routes
app.use("/api/ai", aiRoutes);

// Mandi market data routes
app.use("/api/mandi", mandiRoutes);

// Cultivation cost & profit calculation routes
app.use("/api/cost-calculations", costCalculationRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Handle unexpected errors
app.use((err, req, res, next) => {
  console.error("API error:", err.message);

  res.status(err.status || 500).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message,
  });
});

// Start server only after MongoDB connects
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
      console.log("------------------------------------");
      console.log("AgriSetu backend started successfully");
      console.log(`Backend: http://localhost:${PORT}`);
      console.log(`Health:  http://localhost:${PORT}/api/health`);
      console.log(`ML URL:  ${ML_SERVICE_URL}`);
      console.log("------------------------------------");
    });
  } catch (error) {
    console.error("Backend startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
