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
const authorizePermission = require("../middleware/permissionMiddleware");

// Create
router.post("/", authMiddleware, authorizePermission("INVENTORY_CREATE"), createInventory);

// Search & Reports (must be before /:id)
router.get("/search", authMiddleware, authorizePermission("INVENTORY_VIEW"), searchInventory);
router.get("/statistics", authMiddleware, authorizePermission("INVENTORY_VIEW"), getInventoryStatistics);
router.get("/low-stock", authMiddleware, authorizePermission("INVENTORY_VIEW"), getLowStockItems);
router.get("/out-of-stock", authMiddleware, authorizePermission("INVENTORY_VIEW"), getOutOfStockItems);

// Read
router.get("/", authMiddleware, authorizePermission("INVENTORY_VIEW"), getInventories);
router.get("/:id", authMiddleware, authorizePermission("INVENTORY_VIEW"), getInventory);

// Update
router.put("/:id", authMiddleware, authorizePermission("INVENTORY_UPDATE"), updateInventory);

// Status
router.patch("/:id/activate", authMiddleware, authorizePermission("INVENTORY_UPDATE"), activateInventory);
router.patch("/:id/deactivate", authMiddleware, authorizePermission("INVENTORY_UPDATE"), deactivateInventory);

// Delete
router.delete("/:id", authMiddleware, authorizePermission("INVENTORY_DELETE"), deleteInventory);

module.exports = router;