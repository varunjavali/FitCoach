const StockMovement = require("../models/StockMovement");

// =============================================
// Get All Stock Movements
// GET /api/stock-movements
// =============================================

exports.getStockMovements = async (req, res) => {
    try {

        const {
            gym,
            branch,
            page = 1,
            limit = 20,
        } = req.query;

        const filter = {
            isDeleted: false,
        };

        if (gym) filter.gym = gym;
        if (branch) filter.branch = branch;

        const totalRecords = await StockMovement.countDocuments(filter);

        const stockMovements = await StockMovement.find(filter)
            .populate("gym", "gymName")
            .populate("branch", "branchName")
            .populate("inventory", "itemCode itemName")
            .populate("supplier", "supplierCode supplierName")
            .populate("createdBy", "firstName lastName")
            .sort({ createdAt: -1 })
            .skip((page - 1) * Number(limit))
            .limit(Number(limit));

        return res.status(200).json({
            success: true,
            totalRecords,
            currentPage: Number(page),
            totalPages: Math.ceil(totalRecords / Number(limit)),
            count: stockMovements.length,
            data: stockMovements,
        });

    } catch (error) {

        console.error("Get Stock Movements Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });

    }
};

// =============================================
// Get Stock Movement By ID
// GET /api/stock-movements/:id
// =============================================

exports.getStockMovement = async (req, res) => {

    try {

        const movement = await StockMovement.findOne({
            _id: req.params.id,
            isDeleted: false,
        })
            .populate("gym", "gymName")
            .populate("branch", "branchName")
            .populate("inventory")
            .populate("supplier")
            .populate("createdBy", "firstName lastName email");

        if (!movement) {

            return res.status(404).json({
                success: false,
                message: "Stock movement not found.",
            });

        }

        return res.status(200).json({
            success: true,
            data: movement,
        });

    } catch (error) {

        console.error("Get Stock Movement Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });

    }
};// =====================================================
// Search Stock Movements
// GET /api/stock-movements/search
// =====================================================

exports.searchStockMovements = async (req, res) => {

    try {

        const {

            gym,
            branch,
            inventory,
            supplier,
            transactionType,
            movementType,
            referenceType,
            keyword,
            fromDate,
            toDate,
            page = 1,
            limit = 20,

        } = req.query;

        const filter = {
            isDeleted: false,
        };

        if (gym) filter.gym = gym;

        if (branch) filter.branch = branch;

        if (inventory) filter.inventory = inventory;

        if (supplier) filter.supplier = supplier;

        if (transactionType)
            filter.transactionType = transactionType;

        if (movementType)
            filter.movementType = movementType;

        if (referenceType)
            filter.referenceType = referenceType;

        if (fromDate || toDate) {

            filter.createdAt = {};

            if (fromDate)
                filter.createdAt.$gte = new Date(fromDate);

            if (toDate)
                filter.createdAt.$lte = new Date(toDate);

        }

        if (keyword) {

            filter.$or = [

                {
                    movementNumber: {
                        $regex: keyword,
                        $options: "i",
                    },
                },

                {
                    itemCode: {
                        $regex: keyword,
                        $options: "i",
                    },
                },

                {
                    itemName: {
                        $regex: keyword,
                        $options: "i",
                    },
                },

                {
                    remarks: {
                        $regex: keyword,
                        $options: "i",
                    },
                },

                {
                    reason: {
                        $regex: keyword,
                        $options: "i",
                    },
                },

            ];

        }

        const totalRecords =
            await StockMovement.countDocuments(filter);

        const stockMovements =
            await StockMovement.find(filter)
                .populate("inventory", "itemCode itemName")
                .populate("supplier", "supplierCode supplierName")
                .populate("createdBy", "firstName lastName")
                .sort({
                    createdAt: -1,
                })
                .skip(
                    (page - 1) * Number(limit)
                )
                .limit(Number(limit));

        return res.status(200).json({

            success: true,

            totalRecords,

            currentPage: Number(page),

            totalPages: Math.ceil(
                totalRecords / Number(limit)
            ),

            count: stockMovements.length,

            data: stockMovements,

        });

    } catch (error) {

        console.error(
            "Search Stock Movement Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};



// =====================================================
// Inventory Ledger
// GET /api/stock-movements/ledger/:inventoryId
// =====================================================

exports.getInventoryLedger = async (req, res) => {

    try {

        const movements =
            await StockMovement.find({

                inventory: req.params.inventoryId,

                isDeleted: false,

            })
                .populate(
                    "supplier",
                    "supplierCode supplierName"
                )
                .populate(
                    "createdBy",
                    "firstName lastName"
                )
                .sort({
                    createdAt: 1,
                });

        return res.status(200).json({

            success: true,

            totalMovements:
                movements.length,

            data: movements,

        });

    } catch (error) {

        console.error(
            "Inventory Ledger Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};


// =====================================================
// Item Movement History
// GET /api/stock-movements/history/:inventoryId
// =====================================================

exports.getItemMovementHistory = async (req, res) => {

    try {

        const history =
            await StockMovement.find({

                inventory: req.params.inventoryId,

                isDeleted: false,

            })
                .select(
                    "movementNumber transactionType movementType referenceType quantity previousStock newStock createdAt"
                )
                .sort({
                    createdAt: -1,
                });

        return res.status(200).json({

            success: true,

            count: history.length,

            data: history,

        });

    } catch (error) {

        console.error(
            "Movement History Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};
// =====================================================
// Stock Movement Statistics
// GET /api/stock-movements/statistics
// =====================================================

exports.getStockMovementStatistics = async (req, res) => {

    try {

        const { gym, branch } = req.query;

        const filter = {
            isDeleted: false,
        };

        if (gym) filter.gym = gym;

        if (branch) filter.branch = branch;

        const totalMovements =
            await StockMovement.countDocuments(filter);

        const totalStockIn =
            await StockMovement.aggregate([
                {
                    $match: {
                        ...filter,
                        transactionType: "IN",
                    },
                },
                {
                    $group: {
                        _id: null,
                        quantity: {
                            $sum: "$quantity",
                        },
                    },
                },
            ]);

        const totalStockOut =
            await StockMovement.aggregate([
                {
                    $match: {
                        ...filter,
                        transactionType: "OUT",
                    },
                },
                {
                    $group: {
                        _id: null,
                        quantity: {
                            $sum: "$quantity",
                        },
                    },
                },
            ]);

        const movementTypeStats =
            await StockMovement.aggregate([
                {
                    $match: filter,
                },
                {
                    $group: {
                        _id: "$movementType",
                        total: {
                            $sum: 1,
                        },
                    },
                },
                {
                    $sort: {
                        total: -1,
                    },
                },
            ]);

        const transactionTypeStats =
            await StockMovement.aggregate([
                {
                    $match: filter,
                },
                {
                    $group: {
                        _id: "$transactionType",
                        total: {
                            $sum: 1,
                        },
                    },
                },
            ]);

        const monthlyMovements =
            await StockMovement.aggregate([
                {
                    $match: filter,
                },
                {
                    $group: {
                        _id: {
                            year: {
                                $year: "$createdAt",
                            },
                            month: {
                                $month: "$createdAt",
                            },
                        },
                        totalMovements: {
                            $sum: 1,
                        },
                        totalQuantity: {
                            $sum: "$quantity",
                        },
                    },
                },
                {
                    $sort: {
                        "_id.year": 1,
                        "_id.month": 1,
                    },
                },
            ]);

        return res.status(200).json({

            success: true,

            statistics: {

                totalMovements,

                totalStockIn:
                    totalStockIn.length
                        ? totalStockIn[0].quantity
                        : 0,

                totalStockOut:
                    totalStockOut.length
                        ? totalStockOut[0].quantity
                        : 0,

                movementTypeStats,

                transactionTypeStats,

                monthlyMovements,

            },

        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};



// =====================================================
// Today's Stock Summary
// GET /api/stock-movements/today-summary
// =====================================================

exports.getTodayStockSummary = async (req, res) => {

    try {

        const { gym, branch } = req.query;

        const start = new Date();
        start.setHours(0, 0, 0, 0);

        const end = new Date();
        end.setHours(23, 59, 59, 999);

        const filter = {

            createdAt: {

                $gte: start,

                $lte: end,

            },

            isDeleted: false,

        };

        if (gym) filter.gym = gym;

        if (branch) filter.branch = branch;

        const stockIn =
            await StockMovement.aggregate([
                {
                    $match: {
                        ...filter,
                        transactionType: "IN",
                    },
                },
                {
                    $group: {
                        _id: null,
                        quantity: {
                            $sum: "$quantity",
                        },
                    },
                },
            ]);

        const stockOut =
            await StockMovement.aggregate([
                {
                    $match: {
                        ...filter,
                        transactionType: "OUT",
                    },
                },
                {
                    $group: {
                        _id: null,
                        quantity: {
                            $sum: "$quantity",
                        },
                    },
                },
            ]);

        return res.status(200).json({

            success: true,

            today: {

                stockIn:
                    stockIn.length
                        ? stockIn[0].quantity
                        : 0,

                stockOut:
                    stockOut.length
                        ? stockOut[0].quantity
                        : 0,

            },

        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};



// =====================================================
// Low Movement Items
// GET /api/stock-movements/low-movement
// =====================================================

exports.getLowMovementItems = async (req, res) => {

    try {

        const { gym, branch } = req.query;

        const filter = {
            isDeleted: false,
        };

        if (gym) filter.gym = gym;

        if (branch) filter.branch = branch;

        const items =
            await StockMovement.aggregate([

                {
                    $match: filter,
                },

                {
                    $group: {

                        _id: "$inventory",

                        itemName: {
                            $first: "$itemName",
                        },

                        itemCode: {
                            $first: "$itemCode",
                        },

                        totalMovements: {
                            $sum: 1,
                        },

                        totalQuantity: {
                            $sum: "$quantity",
                        },

                    },

                },

                {
                    $sort: {
                        totalMovements: 1,
                    },
                },

                {
                    $limit: 20,
                },

            ]);

        return res.status(200).json({

            success: true,

            count: items.length,

            data: items,

        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};