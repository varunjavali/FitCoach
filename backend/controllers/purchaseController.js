const mongoose = require("mongoose");

const Purchase = require("../models/Purchase");
const Inventory = require("../models/Inventory");
// =====================================================
// Generate Purchase Number
// =====================================================

const generatePurchaseNumber = async () => {

    const lastPurchase = await Purchase.findOne()
        .sort({ createdAt: -1 })
        .select("purchaseNumber");

    if (!lastPurchase) {
        return "PUR000001";
    }

    const lastNumber = parseInt(
        lastPurchase.purchaseNumber.replace("PUR", ""),
        10
    );

    return `PUR${String(lastNumber + 1).padStart(6, "0")}`;

};
// =====================================================
// Create Purchase
// POST /api/purchases
// =====================================================

exports.createPurchase = async (req, res) => {

    const session = await mongoose.startSession();
    session.startTransaction();

    try {

        const {
            gym,
            branch,
            supplier,
            invoiceNumber,
            invoiceDate,
            paymentStatus,
            paymentMethod,
            purchaseStatus,
            notes,
            attachment,
            shippingCharges = 0,
            items
        } = req.body;

        if (!items || items.length === 0) {

            await session.abortTransaction();
            session.endSession();

            return res.status(400).json({
                success: false,
                message: "Purchase must contain at least one item."
            });

        }

        const purchaseNumber = await generatePurchaseNumber();

        let subTotal = 0;
        let taxAmount = 0;
        let discountAmount = 0;

        const purchaseItems = [];

        for (const item of items) {

            const inventory = await Inventory.findById(item.inventory)
                .session(session);

            if (!inventory) {

                await session.abortTransaction();
                session.endSession();

                return res.status(404).json({
                    success: false,
                    message: `Inventory not found (${item.inventory})`
                });

            }

            const lineSubtotal =
                item.quantity * item.purchasePrice;

            const tax =
                (lineSubtotal * (item.taxPercentage || 0)) / 100;

            const discount =
                item.discount || 0;

            const lineTotal =
                lineSubtotal + tax - discount;

            subTotal += lineSubtotal;
            taxAmount += tax;
            discountAmount += discount;

            purchaseItems.push({

                inventory: inventory._id,

                itemCode: inventory.itemCode,
                itemName: inventory.itemName,
                brand: inventory.brand,
                category: inventory.category,
                unit: inventory.unit,

                quantity: item.quantity,

                purchasePrice: item.purchasePrice,

                taxPercentage: item.taxPercentage || 0,

                discount,

                lineTotal,

            });

            // =====================================
            // Update Inventory Stock
            // =====================================

            inventory.currentStock += item.quantity;

            await inventory.save({ session });

        }

        const grandTotal =
            subTotal +
            taxAmount +
            shippingCharges -
            discountAmount;

        const purchase =
            await Purchase.create(
                [
                    {

                        gym,
                        branch,

                        purchaseNumber,

                        invoiceNumber,

                        invoiceDate,

                        supplier,

                        items: purchaseItems,

                        subTotal,

                        taxAmount,

                        discountAmount,

                        shippingCharges,

                        grandTotal,

                        paymentStatus,

                        paymentMethod,

                        purchaseStatus,

                        notes,

                        attachment,

                        createdBy: req.user._id,

                    },
                ],
                { session }
            );

        await session.commitTransaction();
        session.endSession();

        const populatedPurchase =
            await Purchase.findById(
                purchase[0]._id
            )
                .populate(
                    "gym",
                    "gymName"
                )
                .populate(
                    "branch",
                    "branchName"
                )
                .populate(
                    "supplier",
                    "supplierCode supplierName"
                )
                .populate(
                    "items.inventory",
                    "itemCode itemName"
                )
                .populate(
                    "createdBy",
                    "firstName lastName"
                );

        return res.status(201).json({

            success: true,

            message:
                "Purchase created successfully.",

            data: populatedPurchase,

        });

    } catch (error) {

        await session.abortTransaction();
        session.endSession();

        console.error(
            "Create Purchase Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};
// =====================================================
// Get All Purchases
// GET /api/purchases
// =====================================================

exports.getPurchases = async (req, res) => {

    try {

        const {

            gym,

            branch,

            supplier,

            paymentStatus,

            purchaseStatus,

            page = 1,

            limit = 20,

        } = req.query;

        const filter = {
            isDeleted: false,
        };

        if (gym) filter.gym = gym;

        if (branch) filter.branch = branch;

        if (supplier) filter.supplier = supplier;

        if (paymentStatus)
            filter.paymentStatus = paymentStatus;

        if (purchaseStatus)
            filter.purchaseStatus = purchaseStatus;

        const totalRecords =
            await Purchase.countDocuments(filter);

        const purchases =
            await Purchase.find(filter)
                .populate(
                    "gym",
                    "gymName"
                )
                .populate(
                    "branch",
                    "branchName"
                )
                .populate(
                    "supplier",
                    "supplierCode supplierName"
                )
                .populate(
                    "createdBy",
                    "firstName lastName"
                )
                .sort({
                    createdAt: -1,
                })
                .skip(
                    (page - 1) *
                        Number(limit)
                )
                .limit(Number(limit));

        return res.status(200).json({

            success: true,

            totalRecords,

            currentPage: Number(page),

            totalPages: Math.ceil(
                totalRecords /
                    Number(limit)
            ),

            count: purchases.length,

            data: purchases,

        });

    } catch (error) {

        console.error(
            "Get Purchases Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};// =====================================================
// Get Single Purchase
// GET /api/purchases/:id
// =====================================================

exports.getPurchase = async (req, res) => {

    try {

        const purchase = await Purchase.findOne({
            _id: req.params.id,
            isDeleted: false,
        })
            .populate("gym", "gymName")
            .populate("branch", "branchName")
            .populate("supplier", "supplierCode supplierName")
            .populate(
                "items.inventory",
                "itemCode itemName brand category unit"
            )
            .populate(
                "createdBy",
                "firstName lastName email"
            );

        if (!purchase) {

            return res.status(404).json({
                success: false,
                message: "Purchase not found.",
            });

        }

        return res.status(200).json({

            success: true,

            data: purchase,

        });

    } catch (error) {

        console.error(
            "Get Purchase Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};// =====================================================
// Search Purchases
// GET /api/purchases/search
// =====================================================

exports.searchPurchases = async (req, res) => {

    try {

        const {

            gym,

            branch,

            supplier,

            keyword,

            paymentStatus,

            purchaseStatus,

            fromDate,

            toDate,

            page = 1,

            limit = 20,

        } = req.query;

        const filter = {
            isDeleted: false,
        };

        if (gym)
            filter.gym = gym;

        if (branch)
            filter.branch = branch;

        if (supplier)
            filter.supplier = supplier;

        if (paymentStatus)
            filter.paymentStatus = paymentStatus;

        if (purchaseStatus)
            filter.purchaseStatus = purchaseStatus;

        if (fromDate || toDate) {

            filter.invoiceDate = {};

            if (fromDate)
                filter.invoiceDate.$gte =
                    new Date(fromDate);

            if (toDate)
                filter.invoiceDate.$lte =
                    new Date(toDate);

        }

        if (keyword) {

            filter.$or = [

                {
                    purchaseNumber: {
                        $regex: keyword,
                        $options: "i",
                    },
                },

                {
                    invoiceNumber: {
                        $regex: keyword,
                        $options: "i",
                    },
                },

                {
                    "items.itemName": {
                        $regex: keyword,
                        $options: "i",
                    },
                },

                {
                    "items.itemCode": {
                        $regex: keyword,
                        $options: "i",
                    },
                },

            ];

        }

        const totalRecords =
            await Purchase.countDocuments(filter);

        const purchases =
            await Purchase.find(filter)
                .populate(
                    "gym",
                    "gymName"
                )
                .populate(
                    "branch",
                    "branchName"
                )
                .populate(
                    "supplier",
                    "supplierCode supplierName"
                )
                .populate(
                    "createdBy",
                    "firstName lastName"
                )
                .sort({
                    invoiceDate: -1,
                })
                .skip(
                    (page - 1) *
                        Number(limit)
                )
                .limit(Number(limit));

        return res.status(200).json({

            success: true,

            totalRecords,

            currentPage: Number(page),

            totalPages: Math.ceil(
                totalRecords /
                    Number(limit)
            ),

            count: purchases.length,

            data: purchases,

        });

    } catch (error) {

        console.error(
            "Search Purchase Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};// =====================================================
// Update Purchase
// PUT /api/purchases/:id
// =====================================================

exports.updatePurchase = async (req, res) => {

    const session = await mongoose.startSession();
    session.startTransaction();

    try {

        const purchase = await Purchase.findOne({
            _id: req.params.id,
            isDeleted: false,
        }).session(session);

        if (!purchase) {

            await session.abortTransaction();
            session.endSession();

            return res.status(404).json({
                success: false,
                message: "Purchase not found.",
            });

        }

        // ============================================
        // Reverse Previous Inventory Stock
        // ============================================

        for (const item of purchase.items) {

            const inventory = await Inventory.findById(
                item.inventory
            ).session(session);

            if (inventory) {

                inventory.currentStock -= item.quantity;

                if (inventory.currentStock < 0) {
                    inventory.currentStock = 0;
                }

                await inventory.save({ session });

            }

        }

        const {

            supplier,
            invoiceNumber,
            invoiceDate,
            paymentStatus,
            paymentMethod,
            purchaseStatus,
            notes,
            attachment,
            shippingCharges = 0,
            items,

        } = req.body;

        let subTotal = 0;
        let taxAmount = 0;
        let discountAmount = 0;

        const purchaseItems = [];

        for (const item of items) {

            const inventory = await Inventory.findById(
                item.inventory
            ).session(session);

            if (!inventory) {

                await session.abortTransaction();
                session.endSession();

                return res.status(404).json({
                    success: false,
                    message: `Inventory not found (${item.inventory})`,
                });

            }

            const lineSubtotal =
                item.quantity * item.purchasePrice;

            const tax =
                lineSubtotal *
                (item.taxPercentage || 0) /
                100;

            const discount =
                item.discount || 0;

            const lineTotal =
                lineSubtotal +
                tax -
                discount;

            subTotal += lineSubtotal;
            taxAmount += tax;
            discountAmount += discount;

            purchaseItems.push({

                inventory: inventory._id,

                itemCode: inventory.itemCode,
                itemName: inventory.itemName,
                brand: inventory.brand,
                category: inventory.category,
                unit: inventory.unit,

                quantity: item.quantity,

                purchasePrice: item.purchasePrice,

                taxPercentage: item.taxPercentage || 0,

                discount,

                lineTotal,

            });

            // ============================================
            // Add Updated Stock
            // ============================================

            inventory.currentStock += item.quantity;

            await inventory.save({ session });

        }

        purchase.supplier = supplier;
        purchase.invoiceNumber = invoiceNumber;
        purchase.invoiceDate = invoiceDate;
        purchase.paymentStatus = paymentStatus;
        purchase.paymentMethod = paymentMethod;
        purchase.purchaseStatus = purchaseStatus;
        purchase.notes = notes;
        purchase.attachment = attachment;

        purchase.items = purchaseItems;

        purchase.subTotal = subTotal;
        purchase.taxAmount = taxAmount;
        purchase.discountAmount = discountAmount;
        purchase.shippingCharges = shippingCharges;

        purchase.grandTotal =
            subTotal +
            taxAmount +
            shippingCharges -
            discountAmount;

        await purchase.save({ session });

        await session.commitTransaction();
        session.endSession();

        const updatedPurchase =
            await Purchase.findById(purchase._id)
                .populate("supplier", "supplierName supplierCode")
                .populate("items.inventory", "itemCode itemName")
                .populate("createdBy", "firstName lastName");

        return res.status(200).json({

            success: true,

            message: "Purchase updated successfully.",

            data: updatedPurchase,

        });

    } catch (error) {

        await session.abortTransaction();
        session.endSession();

        console.error(error);

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};// =====================================================
// Cancel Purchase
// PATCH /api/purchases/:id/cancel
// =====================================================

exports.cancelPurchase = async (req, res) => {

    const session = await mongoose.startSession();
    session.startTransaction();

    try {

        const purchase = await Purchase.findOne({

            _id: req.params.id,

            isDeleted: false,

        }).session(session);

        if (!purchase) {

            await session.abortTransaction();
            session.endSession();

            return res.status(404).json({

                success: false,

                message: "Purchase not found.",

            });

        }

        if (purchase.purchaseStatus === "Cancelled") {

            await session.abortTransaction();
            session.endSession();

            return res.status(400).json({

                success: false,

                message: "Purchase already cancelled.",

            });

        }

        // Reverse Inventory

        for (const item of purchase.items) {

            const inventory = await Inventory.findById(
                item.inventory
            ).session(session);

            if (inventory) {

                inventory.currentStock -= item.quantity;

                if (inventory.currentStock < 0)
                    inventory.currentStock = 0;

                await inventory.save({ session });

            }

        }

        purchase.purchaseStatus = "Cancelled";

        await purchase.save({ session });

        await session.commitTransaction();

        session.endSession();

        return res.status(200).json({

            success: true,

            message: "Purchase cancelled successfully.",

        });

    } catch (error) {

        await session.abortTransaction();

        session.endSession();

        console.error(error);

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};// =====================================================
// Delete Purchase (Soft Delete)
// DELETE /api/purchases/:id
// =====================================================

exports.deletePurchase = async (req, res) => {

    const session = await mongoose.startSession();
    session.startTransaction();

    try {

        const purchase = await Purchase.findOne({
            _id: req.params.id,
            isDeleted: false,
        }).session(session);

        if (!purchase) {

            await session.abortTransaction();
            session.endSession();

            return res.status(404).json({
                success: false,
                message: "Purchase not found.",
            });

        }

        // Reverse Inventory Stock

        for (const item of purchase.items) {

            const inventory = await Inventory.findById(
                item.inventory
            ).session(session);

            if (inventory) {

                inventory.currentStock -= item.quantity;

                if (inventory.currentStock < 0) {
                    inventory.currentStock = 0;
                }

                await inventory.save({ session });

            }

        }

        purchase.isDeleted = true;
        purchase.isActive = false;

        await purchase.save({ session });

        await session.commitTransaction();
        session.endSession();

        return res.status(200).json({

            success: true,

            message: "Purchase deleted successfully.",

        });

    } catch (error) {

        await session.abortTransaction();
        session.endSession();

        console.error(error);

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};// =====================================================
// Purchase Statistics
// GET /api/purchases/statistics
// =====================================================

exports.getPurchaseStatistics = async (req, res) => {

    try {

        const { gym, branch } = req.query;

        const filter = {
            isDeleted: false,
        };

        if (gym) filter.gym = gym;
        if (branch) filter.branch = branch;

        const totalPurchases =
            await Purchase.countDocuments(filter);

        const totalAmount =
            await Purchase.aggregate([
                {
                    $match: filter,
                },
                {
                    $group: {
                        _id: null,
                        total: {
                            $sum: "$grandTotal",
                        },
                    },
                },
            ]);

        const paymentStatusStats =
            await Purchase.aggregate([
                {
                    $match: filter,
                },
                {
                    $group: {
                        _id: "$paymentStatus",
                        total: {
                            $sum: 1,
                        },
                    },
                },
            ]);

        const purchaseStatusStats =
            await Purchase.aggregate([
                {
                    $match: filter,
                },
                {
                    $group: {
                        _id: "$purchaseStatus",
                        total: {
                            $sum: 1,
                        },
                    },
                },
            ]);

        const monthlyPurchases =
            await Purchase.aggregate([
                {
                    $match: filter,
                },
                {
                    $group: {
                        _id: {
                            year: {
                                $year: "$invoiceDate",
                            },
                            month: {
                                $month: "$invoiceDate",
                            },
                        },
                        totalAmount: {
                            $sum: "$grandTotal",
                        },
                        totalPurchases: {
                            $sum: 1,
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

                totalPurchases,

                totalPurchaseAmount:
                    totalAmount.length
                        ? totalAmount[0].total
                        : 0,

                paymentStatusStats,

                purchaseStatusStats,

                monthlyPurchases,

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