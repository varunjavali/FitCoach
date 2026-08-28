const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

const {
    getStockMovements,
    getStockMovement,
    searchStockMovements,
    getInventoryLedger,
    getItemMovementHistory,
    getStockMovementStatistics,
    getTodayStockSummary,
    getLowMovementItems,
} = require("../controllers/stockMovementController");

router.get("/statistics", authMiddleware, authorizePermission("STOCKMOVEMENT_VIEW", "INVENTORY_VIEW"), getStockMovementStatistics);
router.get("/today-summary", authMiddleware, authorizePermission("STOCKMOVEMENT_VIEW", "INVENTORY_VIEW"), getTodayStockSummary);
router.get("/low-movement", authMiddleware, authorizePermission("STOCKMOVEMENT_VIEW", "INVENTORY_VIEW"), getLowMovementItems);
router.get("/search", authMiddleware, authorizePermission("STOCKMOVEMENT_VIEW", "INVENTORY_VIEW"), searchStockMovements);
router.get("/ledger/:inventoryId", authMiddleware, authorizePermission("STOCKMOVEMENT_VIEW", "INVENTORY_VIEW"), getInventoryLedger);
router.get("/history/:inventoryId", authMiddleware, authorizePermission("STOCKMOVEMENT_VIEW", "INVENTORY_VIEW"), getItemMovementHistory);
router.get("/", authMiddleware, authorizePermission("STOCKMOVEMENT_VIEW", "INVENTORY_VIEW"), getStockMovements);
router.get("/:id", authMiddleware, authorizePermission("STOCKMOVEMENT_VIEW", "INVENTORY_VIEW"), getStockMovement);

module.exports = router;