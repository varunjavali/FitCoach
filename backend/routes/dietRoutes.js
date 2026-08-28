const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

const {
  createDiet,
  getDiets,
  getDiet,
  getDietsByMember,
  searchDiets,
  updateDiet,
  completeDiet,
  cancelDiet,
  deleteDiet,
  getDietStatistics,
  getTodayDiets,
} = require("../controllers/dietController");

// =====================================================
// Create Diet
// =====================================================

router.post(
  "/",
  authMiddleware,
  authorizeRoles(
    "SuperAdmin",
    "Gym Admin",
    "Trainer"
  ),
  authorizePermission("DIET_CREATE"),
  createDiet
);

// =====================================================
// Search Diets
// =====================================================

router.get(
  "/search",
  authMiddleware,
  authorizePermission("DIET_VIEW"),
  searchDiets
);

// =====================================================
// Diet Statistics
// =====================================================

router.get(
  "/statistics",
  authMiddleware,
  authorizePermission("DIET_VIEW"),
  getDietStatistics
);

// =====================================================
// Today's Diet Plans
// =====================================================

router.get(
  "/today",
  authMiddleware,
  authorizePermission("DIET_VIEW"),
  getTodayDiets
);

// =====================================================
// Get Diets By Member
// =====================================================

router.get(
  "/member/:memberId",
  authMiddleware,
  authorizePermission("DIET_VIEW"),
  getDietsByMember
);

// =====================================================
// Get All Diet Plans
// =====================================================

router.get(
  "/",
  authMiddleware,
  authorizePermission("DIET_VIEW"),
  getDiets
);

// =====================================================
// Get Single Diet
// =====================================================

router.get(
  "/:id",
  authMiddleware,
  authorizePermission("DIET_VIEW"),
  getDiet
);

// =====================================================
// Update Diet
// =====================================================

router.put(
  "/:id",
  authMiddleware,
  authorizeRoles(
    "SuperAdmin",
    "Gym Admin",
    "Trainer"
  ),
  authorizePermission("DIET_UPDATE"),
  updateDiet
);

// =====================================================
// Complete Diet
// =====================================================

router.patch(
  "/:id/complete",
  authMiddleware,
  authorizeRoles(
    "SuperAdmin",
    "Gym Admin",
    "Trainer"
  ),
  authorizePermission("DIET_UPDATE"),
  completeDiet
);

// =====================================================
// Cancel Diet
// =====================================================

router.patch(
  "/:id/cancel",
  authMiddleware,
  authorizeRoles(
    "SuperAdmin",
    "Gym Admin",
    "Trainer"
  ),
  authorizePermission("DIET_UPDATE"),
  cancelDiet
);

// =====================================================
// Delete Diet
// =====================================================

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles(
    "SuperAdmin",
    "Gym Admin"
  ),
  authorizePermission("DIET_DELETE"),
  deleteDiet
);

module.exports = router;