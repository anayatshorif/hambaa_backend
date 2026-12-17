
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const authRoutes = require("../routes/authRoutes");
const cowRoutes = require("../routes/cowRoutes");
const milkRoutes = require("../routes/milkRoutes");
const feedRoutes = require("../routes/feedRoutes");
const feedingRoutes = require("../routes/feedingRoutes");
const healthRoutes = require("../routes/healthRoutes");
const cleaningRoutes = require("../routes/cleaningRoutes");
const watchmanRoutes = require("../routes/watchmanRoutes");
const salesRoutes = require("../routes/salesRoutes");
const employeeRoutes = require("../routes/employeeRoutes");
const dashboardRoutes = require("../routes/dashboardRoutes");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "HAMBAA Backend is running!",
    database: "MongoDB Atlas"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/cows", cowRoutes);
app.use("/api/milk", milkRoutes);
app.use("/api/feeds", feedRoutes);
app.use("/api/feeding", feedingRoutes);
app.use("/api/health", healthRoutes);
app.use("/api/cleaning", cleaningRoutes);
app.use("/api/watchman", watchmanRoutes);
app.use("/api/sales", salesRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON body",
    });
  }

  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({
      success: false,
      message: err.message || "Bad request",
    });
  }

  console.error("Unhandled error:", err);

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

module.exports = app;
