const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createPayment,
  getPayments,
  getPayment,
  getPaymentsByMember,
  getPaymentsByMembership,
  searchPayments,
  updatePayment,
  getPaymentStatistics,
  refundPayment,
  deletePayment,
} = require("../controllers/paymentController");

// =====================================================
// Protect All Routes
// =====================================================

router.use(authMiddleware);

// =====================================================
// Create Payment
// POST /api/payments
// =====================================================

router.post("/", createPayment);

// =====================================================
// Get All Payments
// GET /api/payments
// =====================================================

router.get("/", getPayments);

// =====================================================
// Search Payments
// GET /api/payments/search?keyword=PAY
// =====================================================

router.get("/search", searchPayments);

// =====================================================
// Payment Statistics
// GET /api/payments/statistics
// =====================================================

router.get("/statistics", getPaymentStatistics);

// =====================================================
// Get Payments By Member
// GET /api/payments/member/:memberId
// =====================================================

router.get(
  "/member/:memberId",
  getPaymentsByMember
);

// =====================================================
// Get Payments By Membership
// GET /api/payments/membership/:membershipId
// =====================================================

router.get(
  "/membership/:membershipId",
  getPaymentsByMembership
);

// =====================================================
// Get Single Payment
// GET /api/payments/:id
// =====================================================

router.get("/:id", getPayment);

// =====================================================
// Update Payment
// PUT /api/payments/:id
// =====================================================

router.put("/:id", updatePayment);

// =====================================================
// Refund Payment
// PATCH /api/payments/:id/refund
// =====================================================

router.patch(
  "/:id/refund",
  refundPayment
);

// =====================================================
// Delete Payment (Soft Delete)
// DELETE /api/payments/:id
// =====================================================

router.delete("/:id", deletePayment);

module.exports = router;