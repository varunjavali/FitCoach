const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

const {
    createSale,
    getSales,
    getSale,
    searchSales,
    updateSale,
    cancelSale,
    deleteSale,
    getSaleStatistics,
} = require("../controllers/saleController");

// Create
router.post("/", authMiddleware, authorizePermission("SALE_CREATE", "INVENTORY_CREATE"), createSale);

// Search & Statistics
router.get("/search", authMiddleware, authorizePermission("SALE_VIEW", "INVENTORY_VIEW"), searchSales);
router.get("/statistics", authMiddleware, authorizePermission("SALE_VIEW", "INVENTORY_VIEW"), getSaleStatistics);

// Read
router.get("/", authMiddleware, authorizePermission("SALE_VIEW", "INVENTORY_VIEW"), getSales);
router.get("/:id", authMiddleware, authorizePermission("SALE_VIEW", "INVENTORY_VIEW"), getSale);

// Update / Cancel
router.put("/:id", authMiddleware, authorizePermission("SALE_UPDATE", "INVENTORY_UPDATE"), updateSale);
router.patch("/:id/cancel", authMiddleware, authorizePermission("SALE_UPDATE", "INVENTORY_UPDATE"), cancelSale);

// Delete
router.delete("/:id", authMiddleware, authorizePermission("SALE_DELETE", "INVENTORY_DELETE"), deleteSale);

module.exports = router;