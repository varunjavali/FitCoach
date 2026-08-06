const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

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
router.post("/", authMiddleware, createSale);

// Search & Statistics
router.get("/search", authMiddleware, searchSales);
router.get("/statistics", authMiddleware, getSaleStatistics);

// Read
router.get("/", authMiddleware, getSales);
router.get("/:id", authMiddleware, getSale);

// Update
router.put("/:id", authMiddleware, updateSale);

// Cancel
router.patch("/:id/cancel", authMiddleware, cancelSale);

// Delete
router.delete("/:id", authMiddleware, deleteSale);

module.exports = router;