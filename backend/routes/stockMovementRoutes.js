const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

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


// ==========================================
// Dashboard & Reports
// ==========================================

router.get(
    "/statistics",
    authMiddleware,
    getStockMovementStatistics
);

router.get(
    "/today-summary",
    authMiddleware,
    getTodayStockSummary
);

router.get(
    "/low-movement",
    authMiddleware,
    getLowMovementItems
);


// ==========================================
// Search
// ==========================================

router.get(
    "/search",
    authMiddleware,
    searchStockMovements
);


// ==========================================
// Ledger
// ==========================================

router.get(
    "/ledger/:inventoryId",
    authMiddleware,
    getInventoryLedger
);

router.get(
    "/history/:inventoryId",
    authMiddleware,
    getItemMovementHistory
);


// ==========================================
// Read
// ==========================================

router.get(
    "/",
    authMiddleware,
    getStockMovements
);

router.get(
    "/:id",
    authMiddleware,
    getStockMovement
);


module.exports = router;