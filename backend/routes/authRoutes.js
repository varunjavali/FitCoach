const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const memberAuthMiddleware = require("../middleware/memberAuthMiddleware");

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

  clientLogin,

  clientChangePassword,

  getMemberProfile,

  updateMemberProfile,

  getMemberDashboard,

} = require("../controllers/authController");

const validate = require("../middleware/validateMiddleware");
const {
  loginSchema,
  registerUserSchema,
  changePasswordSchema,
  clientLoginSchema,
  clientChangePasswordSchema
} = require("../validations/authValidation");

// ======================================================
// Public Routes
// ======================================================

// Staff/Trainer Login
router.post("/login", validate(loginSchema), login);

// Member/Client Login
router.post("/client-login", validate(clientLoginSchema), clientLogin);

// Refresh Token
router.post("/refresh-token", refreshToken);

// Forgot Password
router.post("/forgot-password", forgotPassword);

// Reset Password
router.post("/reset-password", resetPassword);

// ======================================================
// Protected Routes (Staff)
// ======================================================

// Register User
router.post(
  "/register",
  authMiddleware,
  validate(registerUserSchema),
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
  validate(changePasswordSchema),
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

// ======================================================
// Protected Routes (Members)
// ======================================================

// Member Change Password
router.put(
  "/client-change-password",
  memberAuthMiddleware,
  validate(clientChangePasswordSchema),
  clientChangePassword
);

// Get Member Profile
router.get(
  "/client-profile",
  memberAuthMiddleware,
  getMemberProfile
);

// Update Member Profile
router.put(
  "/client-profile",
  memberAuthMiddleware,
  updateMemberProfile
);

// Get Member Dashboard
router.get(
  "/member-dashboard",
  memberAuthMiddleware,
  getMemberDashboard
);

module.exports = router;
