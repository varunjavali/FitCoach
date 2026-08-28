const express = require("express");
const router = express.Router();
const gymAuthMiddleware = require("../middleware/gymAuthMiddleware");
const requirePermission = require("../middleware/requirePermission");
const {
  getPayments,
  addPayment,
  getClientPayments,
  deletePayment,
} = require("../controllers/gymPaymentController");

router.use(gymAuthMiddleware);

router.get("/", requirePermission("payments.view"), getPayments);
router.post("/", requirePermission("payments.create"), addPayment);
router.get("/client/:clientId", requirePermission("payments.view"), getClientPayments);
router.delete("/:id", requirePermission("payments.delete"), deletePayment);

module.exports = router;
