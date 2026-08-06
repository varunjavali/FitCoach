const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

const {
  createMember,
  getMembers,
  getMember,
  getMembersByGym,
  getMembersByBranch,
  getMembersByTrainer,
  updateMember,
  updateMemberStatus,
  resetMemberPassword,
  deleteMember,
} = require("../controllers/memberController");

// ======================================================
// Create Member
// ======================================================

router.post(
  "/",
  authMiddleware,
  authorizeRoles(
    "SuperAdmin",
    "GymAdmin",
    "Receptionist"
  ),
  authorizePermission("MEMBER_CREATE"),
  createMember
);

// ======================================================
// Get All Members
// ======================================================

router.get(
  "/",
  authMiddleware,
  authorizePermission("MEMBER_VIEW"),
  getMembers
);

// ======================================================
// Get Members By Gym
// ======================================================

router.get(
  "/gym/:gymId",
  authMiddleware,
  authorizePermission("MEMBER_VIEW"),
  getMembersByGym
);

// ======================================================
// Get Members By Branch
// ======================================================

router.get(
  "/branch/:branchId",
  authMiddleware,
  authorizePermission("MEMBER_VIEW"),
  getMembersByBranch
);

// ======================================================
// Get Members By Trainer
// ======================================================

router.get(
  "/trainer/:trainerId",
  authMiddleware,
  authorizePermission("MEMBER_VIEW"),
  getMembersByTrainer
);

// ======================================================
// Get Single Member
// ======================================================

router.get(
  "/:id",
  authMiddleware,
  authorizePermission("MEMBER_VIEW"),
  getMember
);

// ======================================================
// Update Member
// ======================================================

router.put(
  "/:id",
  authMiddleware,
  authorizeRoles(
    "SuperAdmin",
    "GymAdmin",
    "Receptionist"
  ),
  authorizePermission("MEMBER_UPDATE"),
  updateMember
);

// ======================================================
// Update Member Status
// ======================================================

router.patch(
  "/:id/status",
  authMiddleware,
  authorizeRoles(
    "SuperAdmin",
    "GymAdmin",
    "Receptionist"
  ),
  authorizePermission("MEMBER_UPDATE"),
  updateMemberStatus
);

// ======================================================
// Reset Member Password
// ======================================================

router.patch(
  "/:id/reset-password",
  authMiddleware,
  authorizeRoles(
    "SuperAdmin",
    "GymAdmin"
  ),
  authorizePermission("MEMBER_RESET_PASSWORD"),
  resetMemberPassword
);

// ======================================================
// Delete Member
// ======================================================

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles(
    "SuperAdmin",
    "GymAdmin"
  ),
  authorizePermission("MEMBER_DELETE"),
  deleteMember
);

module.exports = router;