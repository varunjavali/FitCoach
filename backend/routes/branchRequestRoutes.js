const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

const {
    createBranchRequest,
    getMyBranchRequests,
    getAllBranchRequests,
    getBranchRequest,
    approveBranchRequest,
    rejectBranchRequest,
    cancelBranchRequest,
    getBranchRequestStats,
} = require("../controllers/branchRequestController");

// =====================================================
// Gym Admin Routes
// =====================================================

// Create Branch Request
router.post(
    "/",
    authMiddleware,
    authorizeRoles("SuperAdmin", "Gym Admin"),
    authorizePermission("BRANCH_CREATE"),
    createBranchRequest
);

// Get My Branch Requests
router.get(
    "/my-requests",
    authMiddleware,
    authorizePermission("BRANCH_VIEW"),
    getMyBranchRequests
);

// Get Single Branch Request
router.get(
    "/:id",
    authMiddleware,
    authorizePermission("BRANCH_VIEW"),
    getBranchRequest
);

// Cancel Branch Request (only if pending)
router.patch(
    "/:id/cancel",
    authMiddleware,
    authorizeRoles("SuperAdmin", "Gym Admin"),
    authorizePermission("BRANCH_UPDATE"),
    cancelBranchRequest
);

// =====================================================
// SuperAdmin Routes
// =====================================================

// Get All Branch Requests (with filters)
router.get(
    "/",
    authMiddleware,
    authorizeRoles("SuperAdmin"),
    authorizePermission("BRANCH_VIEW"),
    getAllBranchRequests
);

// Get Branch Request Stats
router.get(
    "/stats",
    authMiddleware,
    authorizeRoles("SuperAdmin"),
    authorizePermission("BRANCH_VIEW"),
    getBranchRequestStats
);

// Approve Branch Request
router.patch(
    "/:id/approve",
    authMiddleware,
    authorizeRoles("SuperAdmin"),
    authorizePermission("BRANCH_UPDATE"),
    approveBranchRequest
);

// Reject Branch Request
router.patch(
    "/:id/reject",
    authMiddleware,
    authorizeRoles("SuperAdmin"),
    authorizePermission("BRANCH_UPDATE"),
    rejectBranchRequest
);

module.exports = router;