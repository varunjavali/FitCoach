const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {

  registerUser,

  login,

  logout,

  refreshToken,

  changePassword,

  forgotPassword,

  resetPassword,

  getProfile,

  updateProfile,

} = require("../controllers/authController");

// ======================================================
// Public Routes
// ======================================================

// Login
router.post("/login", login);

// Refresh Token
router.post("/refresh-token", refreshToken);

// Forgot Password
router.post("/forgot-password", forgotPassword);

// Reset Password
router.post("/reset-password", resetPassword);

// ======================================================
// Protected Routes
// ======================================================

// Register User
router.post(
  "/register",
  authMiddleware,
  registerUser
);

// Logout
router.post(
  "/logout",
  authMiddleware,
  logout
);

// Change Password
router.put(
  "/change-password",
  authMiddleware,
  changePassword
);

// Get Profile
router.get(
  "/profile",
  authMiddleware,
  getProfile
);

// Update Profile
router.put(
  "/profile",
  authMiddleware,
  updateProfile
);

module.exports = router;