const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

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

// Protect All Routes
router.use(authMiddleware);

// Create Payment
router.post("/", authorizePermission("PAYMENT_CREATE"), createPayment);
router.post("/collect", authorizePermission("PAYMENT_CREATE"), createPayment);

// Read / Search / Statistics
router.get("/", authorizePermission("PAYMENT_VIEW"), getPayments);
router.get("/search", authorizePermission("PAYMENT_VIEW"), searchPayments);
router.get("/statistics", authorizePermission("PAYMENT_VIEW"), getPaymentStatistics);
router.get("/member/:memberId", authorizePermission("PAYMENT_VIEW"), getPaymentsByMember);
router.get("/membership/:membershipId", authorizePermission("PAYMENT_VIEW"), getPaymentsByMembership);
router.get("/:id", authorizePermission("PAYMENT_VIEW"), getPayment);

// Update / Refund / Delete
router.put("/:id", authorizePermission("PAYMENT_UPDATE"), updatePayment);
router.patch("/:id/refund", authorizePermission("PAYMENT_UPDATE"), refundPayment);
router.delete("/:id", authorizePermission("PAYMENT_DELETE"), deletePayment);

module.exports = router;