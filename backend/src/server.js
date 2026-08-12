// This is the main server file - the heart of our backend

// Step 1: Import required packages
require("dotenv").config(); // Load environment variables from .env file
const express = require("express"); // Express framework for building APIs
const cors = require("cors"); // CORS allows frontend to talk to backend
const { connectDB } = require("./config/database"); // Our Supabase connection function

// Handle uncaught errors to prevent server crash
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
});

// Step 2: Create Express app
const app = express();

// Step 3: Middleware - These run before our routes
// CORS Configuration - Allow ALL origins for simplicity
app.use(
  cors({
    origin: true, // Allow all origins
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
  })
);
app.use(express.json()); // Parse incoming JSON data from requests

// Step 4: Connect to Supabase
connectDB();

// Step 5: Import Routes
const authRoutes = require("./routes/authRoutes");
const menuRoutes = require("./routes/menuRoutes");
const ratingRoutes = require("./routes/ratingRoutes");
const adminRoutes = require("./routes/adminRoutes");
const studentRoutes = require("./routes/studentRoutes");

// Debug middleware to log all requests (only in development)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log(`📥 ${req.method} ${req.originalUrl}`);
    next();
  });
}

// Step 6: Use Routes (with /api prefix and direct aliases)
app.use("/api/auth", authRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/ratings", ratingRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/complaints", studentRoutes);
app.use("/api/representatives", studentRoutes);
app.use("/api/rep", studentRoutes);

// Direct route aliases (to handle calls without /api prefix smoothly)
app.use("/auth", authRoutes);
app.use("/menu", menuRoutes);
app.use("/ratings", ratingRoutes);
app.use("/admin", adminRoutes);
app.use("/student", studentRoutes);
app.use("/complaints", studentRoutes);
app.use("/representatives", studentRoutes);
app.use("/rep", studentRoutes);

// Step 7: Test Route - Check if server is working
app.get("/", (req, res) => {
  res.json({
    message: "StudentConnect Backend is Running!",
    timestamp: new Date().toLocaleString(),
  });
});

// Step 8: Health Check Route - Good practice for production
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "Server is healthy" });
});

// Step 9: 404 Handler
app.use((req, res) => {
  console.log(`404: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// Step 10: Error Handler
app.use((err, req, res, next) => {
  console.error("Server Error:", err);
  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

// Step 11: Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Server running on port ${PORT}`);
  console.log(`📋 Environment: ${process.env.NODE_ENV || 'development'}`);
  if (process.env.NODE_ENV !== 'production') {
    console.log(`📋 Test: http://localhost:${PORT}/api/health\n`);
  }
});
