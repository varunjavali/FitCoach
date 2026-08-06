const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

const {
  createBranch,
  getBranches,
  getGymBranches,
  getBranch,
  updateBranch,
  updateBranchStatus,
  deleteBranch,
} = require("../controllers/branchController");

// =====================================================
// Create Branch
// =====================================================

router.post(
  "/",
  authMiddleware,
  authorizeRoles("SuperAdmin", "GymAdmin"),
  authorizePermission("BRANCH_CREATE"),
  createBranch
);

// =====================================================
// Get All Branches
// =====================================================

router.get(
  "/",
  authMiddleware,
  authorizePermission("BRANCH_VIEW"),
  getBranches
);

// =====================================================
// Get Gym Branches
// =====================================================

router.get(
  "/gym/:gymId",
  authMiddleware,
  authorizePermission("BRANCH_VIEW"),
  getGymBranches
);

// =====================================================
// Get Single Branch
// =====================================================

router.get(
  "/:id",
  authMiddleware,
  authorizePermission("BRANCH_VIEW"),
  getBranch
);

// =====================================================
// Update Branch
// =====================================================

router.put(
  "/:id",
  authMiddleware,
  authorizeRoles("SuperAdmin", "GymAdmin"),
  authorizePermission("BRANCH_UPDATE"),
  updateBranch
);

// =====================================================
// Update Branch Status
// =====================================================

router.patch(
  "/:id/status",
  authMiddleware,
  authorizeRoles("SuperAdmin", "GymAdmin"),
  authorizePermission("BRANCH_UPDATE"),
  updateBranchStatus
);

// =====================================================
// Delete Branch
// =====================================================

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("SuperAdmin"),
  authorizePermission("BRANCH_DELETE"),
  deleteBranch
);

module.exports = router;