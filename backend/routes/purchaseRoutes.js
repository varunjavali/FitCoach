const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {

    createPurchase,
    getPurchases,
    getPurchase,
    searchPurchases,
    updatePurchase,
    cancelPurchase,
    deletePurchase,
    getPurchaseStatistics,

} = require("../controllers/purchaseController");

// Create
router.post("/", authMiddleware, createPurchase);

// Search & Statistics
router.get("/search", authMiddleware, searchPurchases);
router.get("/statistics", authMiddleware, getPurchaseStatistics);

// Read
router.get("/", authMiddleware, getPurchases);
router.get("/:id", authMiddleware, getPurchase);

// Update
router.put("/:id", authMiddleware, updatePurchase);

// Cancel
router.patch("/:id/cancel", authMiddleware, cancelPurchase);

// Delete
router.delete("/:id", authMiddleware, deletePurchase);

module.exports = router;