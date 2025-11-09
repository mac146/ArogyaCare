import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv"; // Import dotenv to load environment variables
import authRoutes from "./routes/authRoutes.js";

// Load environment variables from .env file into process.env
dotenv.config();

// Define and export a centralized, robust configuration object.
// This ensures the config object is always defined and provides default
// values for its properties to prevent 'undefined' issues downstream.
export const appConfig = {
  port: parseInt(process.env.PORT || '5000', 10),
  mongodbUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/medicsDB",
  // Nesting configuration helps organize related variables and ensures the parent
  // key (e.g., 'auth') is always an object, preventing errors like `undefined.jwtSecret`.
  auth: {
    jwtSecret: process.env.JWT_SECRET || 'supersecretjwtkeyforauth', // Provide a default for development
    tokenExpiry: process.env.TOKEN_EXPIRY || '1h',
  },
};

// --- Configuration Validation ---
// Fail fast if critical configurations are missing.
if (!appConfig.mongodbUri) {
  console.error("FATAL ERROR: MONGODB_URI is not defined. The application cannot start.");
  process.exit(1); // Exit if the database URI is missing
}

if (appConfig.auth.jwtSecret === 'supersecretjwtkeyforauth') {
  console.warn("WARNING: JWT_SECRET is using a default, insecure value.");
  console.warn("For production, set a strong, unique JWT_SECRET in your environment variables.");
}

const app = express();
app.use(express.json()); // Enable JSON body parsing for incoming requests

// --- Database Connection ---
// Connect to MongoDB using the configured URI.
// Exit the application on a critical connection failure.
mongoose.connect(appConfig.mongodbUri)
  .then(() => console.log("MongoDB connected successfully."))
  .catch(err => {
    console.error("FATAL ERROR: Failed to connect to MongoDB.", err);
    process.exit(1); // Exit if the database connection fails on startup
  });

// --- Route Registration ---
// Other modules (like authRoutes) can import 'appConfig' directly.
app.use("/auth", authRoutes);

// --- Server Startup ---
// Start the Express server on the configured port.
app.listen(appConfig.port, () => {
  console.log(`Server listening on http://localhost:${appConfig.port}`);
});