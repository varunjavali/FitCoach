const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

const {
  createUser,
  getUsers,
  getUser,
  getUsersByGym,
  getUsersByBranch,
  getTrainers,
  updateUser,
  updateUserStatus,
  resetPassword,
  deleteUser,
} = require("../controllers/userController");

// =====================================================
// Create User (Employee)
// =====================================================
router.post(
  "/",
  authMiddleware,
  authorizePermission("USER_CREATE"),
  createUser
);

// =====================================================
// Get All Users (Employees)
// =====================================================
router.get(
  "/",
  authMiddleware,
  authorizePermission("USER_VIEW"),
  getUsers
);

// =====================================================
// Get Users By Gym
// =====================================================
router.get(
  "/gym/:gymId",
  authMiddleware,
  authorizePermission("USER_VIEW"),
  getUsersByGym
);

// =====================================================
// Get Users By Branch
// =====================================================
router.get(
  "/branch/:branchId",
  authMiddleware,
  authorizePermission("USER_VIEW"),
  getUsersByBranch
);

// =====================================================
// Get Trainers (users with Trainer role)
// =====================================================
router.get(
  "/trainers",
  authMiddleware,
  authorizePermission("USER_VIEW"),
  getTrainers
);

// =====================================================
// Get Single User
// =====================================================
router.get(
  "/:id",
  authMiddleware,
  authorizePermission("USER_VIEW"),
  getUser
);

// =====================================================
// Update User
// =====================================================
router.put(
  "/:id",
  authMiddleware,
  authorizePermission("USER_UPDATE"),
  updateUser
);

// =====================================================
// Update User Status
// =====================================================
router.patch(
  "/:id/status",
  authMiddleware,
  authorizePermission("USER_UPDATE"),
  updateUserStatus
);

// =====================================================
// Reset Password
// =====================================================
router.patch(
  "/:id/reset-password",
  authMiddleware,
  authorizePermission("USER_UPDATE"),
  resetPassword
);

// =====================================================
// Delete User
// =====================================================
router.delete(
  "/:id",
  authMiddleware,
  authorizePermission("USER_DELETE"),
  deleteUser
);

module.exports = router;