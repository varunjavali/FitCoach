const express = require("express");
const router = express.Router();

const {
  createInventory,
  getInventories,
  getInventory,
  searchInventory,
  updateInventory,
  activateInventory,
  deactivateInventory,
  deleteInventory,
  getInventoryStatistics,
  getLowStockItems,
  getOutOfStockItems,
} = require("../controllers/inventoryController");

const authMiddleware = require("../middleware/authMiddleware");

// Create
router.post("/", authMiddleware, createInventory);

// Search & Reports (must be before /:id)
router.get("/search", authMiddleware, searchInventory);
router.get("/statistics", authMiddleware, getInventoryStatistics);
router.get("/low-stock", authMiddleware, getLowStockItems);
router.get("/out-of-stock", authMiddleware, getOutOfStockItems);

// Read
router.get("/", authMiddleware, getInventories);
router.get("/:id", authMiddleware, getInventory);

// Update
router.put("/:id", authMiddleware, updateInventory);

// Status
router.patch("/:id/activate", authMiddleware, activateInventory);
router.patch("/:id/deactivate", authMiddleware, deactivateInventory);

// Delete
router.delete("/:id", authMiddleware, deleteInventory);

module.exports = router;