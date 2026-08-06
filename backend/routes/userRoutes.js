const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/superAdminAuthMiddleware");

const {
  createUser,
  getUsers,
  getUser,
  getUsersByGym,
  getUsersByBranch,
  updateUser,
  updateUserStatus,
  resetPassword,
  deleteUser,
} = require("../controllers/userController");

// Protect all routes
router.use(authMiddleware);

// Create User
router.post("/", createUser);

// Get All Users
router.get("/", getUsers);

// Get Users By Gym
router.get("/gym/:gymId", getUsersByGym);

// Get Users By Branch
router.get("/branch/:branchId", getUsersByBranch);

// Get Single User
router.get("/:id", getUser);

// Update User
router.put("/:id", updateUser);

// Update Status
router.patch("/:id/status", updateUserStatus);

// Reset Password
router.patch("/:id/reset-password", resetPassword);

// Delete User
router.delete("/:id", deleteUser);

module.exports = router;