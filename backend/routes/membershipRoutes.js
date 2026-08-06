const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createMembership,
  getMemberships,
  getMembership,
  getMembershipsByMember,
  renewMembership,
  freezeMembership,
  unfreezeMembership,
  cancelMembership,
  updateMembership,
  updateMembershipStatus,
  deleteMembership,
} = require("../controllers/membershipController");

// Protect all routes
router.use(authMiddleware);

// ======================================================
// Membership CRUD
// ======================================================

// Create Membership
router.post("/", createMembership);

// Get All Memberships
router.get("/", getMemberships);

// Get Membership History of a Member
router.get("/member/:memberId", getMembershipsByMember);

// Get Single Membership
router.get("/:id", getMembership);

// Update Membership Details
router.put("/:id", updateMembership);

// Update Membership Status
router.patch("/:id/status", updateMembershipStatus);

// ======================================================
// Membership Actions
// ======================================================

// Renew Membership
router.post("/:id/renew", renewMembership);

// Freeze Membership
router.patch("/:id/freeze", freezeMembership);

// Unfreeze Membership
router.patch("/:id/unfreeze", unfreezeMembership);

// Cancel Membership
router.patch("/:id/cancel", cancelMembership);

// ======================================================
// Delete Membership (Soft Delete)
// ======================================================

router.delete("/:id", deleteMembership);

module.exports = router;