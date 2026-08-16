const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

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
router.post("/", authMiddleware, authorizePermission("PURCHASE_CREATE", "INVENTORY_CREATE"), createPurchase);

// Search & Statistics
router.get("/search", authMiddleware, authorizePermission("PURCHASE_VIEW", "INVENTORY_VIEW"), searchPurchases);
router.get("/statistics", authMiddleware, authorizePermission("PURCHASE_VIEW", "INVENTORY_VIEW"), getPurchaseStatistics);

// Read
router.get("/", authMiddleware, authorizePermission("PURCHASE_VIEW", "INVENTORY_VIEW"), getPurchases);
router.get("/:id", authMiddleware, authorizePermission("PURCHASE_VIEW", "INVENTORY_VIEW"), getPurchase);

// Update / Cancel
router.put("/:id", authMiddleware, authorizePermission("PURCHASE_UPDATE", "INVENTORY_UPDATE"), updatePurchase);
router.patch("/:id/cancel", authMiddleware, authorizePermission("PURCHASE_UPDATE", "INVENTORY_UPDATE"), cancelPurchase);

// Delete
router.delete("/:id", authMiddleware, authorizePermission("PURCHASE_DELETE", "INVENTORY_DELETE"), deletePurchase);

module.exports = router;