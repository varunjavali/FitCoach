const mongoose = require("mongoose");

const Sale = require("../models/Sale");
const Inventory = require("../models/Inventory");
const StockMovement = require("../models/StockMovement");

const {
    createStockMovement,
    reverseStockMovement,
} = require("../services/stockMovementService");

// =====================================================
// Generate Sale Number
// =====================================================

const generateSaleNumber = async () => {

    const lastSale = await Sale.findOne()
        .sort({ createdAt: -1 })
        .select("saleNumber");

    if (!lastSale) {
        return "SAL000001";
    }

    const number =
        parseInt(
            lastSale.saleNumber.replace("SAL", ""),
            10
        ) + 1;

    return `SAL${String(number).padStart(6, "0")}`;

};

// =====================================================
// Create Sale
// POST /api/sales
// =====================================================

exports.createSale = async (req, res) => {

    const session = await mongoose.startSession();

    session.startTransaction();

    try {

        const {

            gym,
            branch,
            member,
            customerName,
            customerPhone,
            invoiceNumber,
            invoiceDate,
            paymentStatus,
            paymentMethod,
            saleStatus,
            notes,
            attachment,
            items,

        } = req.body;

        if (!items || items.length === 0) {

            await session.abortTransaction();

            session.endSession();

            return res.status(400).json({

                success: false,

                message: "Sale items are required.",

            });

        }

        const saleNumber =
            await generateSaleNumber();

        let subTotal = 0;

        let taxAmount = 0;

        let discountAmount = 0;

        let totalProfit = 0;

        const saleItems = [];

        for (const item of items) {

            const inventory =
                await Inventory.findById(
                    item.inventory
                ).session(session);

            if (!inventory) {

                throw new Error(
                    `Inventory not found (${item.inventory})`
                );

            }

            if (
                inventory.currentStock < item.quantity
            ) {

                throw new Error(
                    `${inventory.itemName} has insufficient stock`
                );

            }

            const lineSubtotal =
                item.quantity *
                item.sellingPrice;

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

            const profit =
                (
                    item.sellingPrice -
                    inventory.purchasePrice
                ) * item.quantity;

            subTotal += lineSubtotal;

            taxAmount += tax;

            discountAmount += discount;

            totalProfit += profit;

            saleItems.push({

                inventory:
                    inventory._id,

                itemCode:
                    inventory.itemCode,

                itemName:
                    inventory.itemName,

                brand:
                    inventory.brand,

                category:
                    inventory.category,

                unit:
                    inventory.unit,

                quantity:
                    item.quantity,

                purchasePrice:
                    inventory.purchasePrice,

                sellingPrice:
                    item.sellingPrice,

                taxPercentage:
                    item.taxPercentage || 0,

                discount,

                lineTotal,

                profit,

            });

        }

        const grandTotal =
            subTotal +
            taxAmount -
            discountAmount;

        const sale = await Sale.create(
            [
                {

                    gym,

                    branch,

                    saleNumber,

                    invoiceNumber,

                    invoiceDate,

                    member,

                    customerName,

                    customerPhone,

                    items: saleItems,

                    subTotal,

                    taxAmount,

                    discountAmount,

                    grandTotal,

                    totalProfit,

                    paymentStatus,

                    paymentMethod,

                    saleStatus,

                    notes,

                    attachment,

                    createdBy:
                        req.user._id,

                },
            ],
            { session }
        );

        for (const item of saleItems) {

            await createStockMovement({

                session,

                gym,

                branch,

                inventoryId:
                    item.inventory,

                movementType:
                    "Sale",

                transactionType:
                    "OUT",

                quantity:
                    item.quantity,

                referenceType:
                    "Sale",

                referenceId:
                    sale[0]._id,

                reason:
                    "Product Sale",

                remarks:
                    saleNumber,

                createdBy:
                    req.user._id,

            });

        }

        await session.commitTransaction();

        session.endSession();

        const createdSale =
            await Sale.findById(
                sale[0]._id
            )
                .populate(
                    "member",
                    "memberId firstName lastName"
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
                "Sale created successfully.",

            data: createdSale,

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

};

// =====================================================
// Get All Sales
// GET /api/sales
// =====================================================

exports.getSales = async (req, res) => {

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

        if (gym)
            filter.gym = gym;

        if (branch)
            filter.branch = branch;

        const totalRecords =
            await Sale.countDocuments(filter);

        const sales =
            await Sale.find(filter)
                .populate(
                    "member",
                    "memberId firstName lastName"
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

            currentPage:
                Number(page),

            totalPages:
                Math.ceil(
                    totalRecords /
                        Number(limit)
                ),

            count:
                sales.length,

            data:
                sales,

        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({

            success: false,

            message:
                error.message,

        });

    }

};

// =====================================================
// Get Single Sale
// GET /api/sales/:id
// =====================================================

exports.getSale = async (req, res) => {

    try {

        const sale = await Sale.findOne({

            _id: req.params.id,

            isDeleted: false,

        })
            .populate("gym", "gymName")
            .populate("branch", "branchName")
            .populate("member", "memberId firstName lastName phone")
            .populate(
                "items.inventory",
                "itemCode itemName brand category unit"
            )
            .populate(
                "createdBy",
                "firstName lastName email"
            );

        if (!sale) {

            return res.status(404).json({

                success: false,

                message: "Sale not found.",

            });

        }

        return res.status(200).json({

            success: true,

            data: sale,

        });

    } catch (error) {

        console.error("Get Sale Error:", error);

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};

// =====================================================
// Search Sales
// GET /api/sales/search
// =====================================================

exports.searchSales = async (req, res) => {

    try {

        const {

            gym,

            branch,

            member,

            paymentStatus,

            paymentMethod,

            saleStatus,

            keyword,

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

        if (member)
            filter.member = member;

        if (paymentStatus)
            filter.paymentStatus = paymentStatus;

        if (paymentMethod)
            filter.paymentMethod = paymentMethod;

        if (saleStatus)
            filter.saleStatus = saleStatus;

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
                    saleNumber: {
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
                    customerName: {
                        $regex: keyword,
                        $options: "i",
                    },
                },

                {
                    customerPhone: {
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
            await Sale.countDocuments(filter);

        const sales =
            await Sale.find(filter)
                .populate(
                    "member",
                    "memberId firstName lastName"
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

            currentPage:
                Number(page),

            totalPages:
                Math.ceil(
                    totalRecords /
                    Number(limit)
                ),

            count:
                sales.length,

            data:
                sales,

        });

    } catch (error) {

        console.error(
            "Search Sale Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};

// =====================================================
// Update Sale
// PUT /api/sales/:id
// =====================================================

exports.updateSale = async (req, res) => {

    const session = await mongoose.startSession();
    session.startTransaction();

    try {

        const sale = await Sale.findOne({
            _id: req.params.id,
            isDeleted: false,
        }).session(session);

        if (!sale) {

            await session.abortTransaction();
            session.endSession();

            return res.status(404).json({
                success: false,
                message: "Sale not found.",
            });

        }

        // ----------------------------------------
        // Reverse Existing Stock Movements
        // ----------------------------------------

        const movements = await StockMovement.find({
            referenceType: "Sale",
            referenceId: sale._id,
            isDeleted: false,
        }).session(session);

        for (const movement of movements) {

            await reverseStockMovement({
                session,
                movementId: movement._id,
            });

        }

        const {

            member,
            customerName,
            customerPhone,
            invoiceNumber,
            invoiceDate,
            paymentStatus,
            paymentMethod,
            saleStatus,
            notes,
            attachment,
            items,

        } = req.body;

        let subTotal = 0;
        let taxAmount = 0;
        let discountAmount = 0;
        let totalProfit = 0;

        const saleItems = [];

        for (const item of items) {

            const inventory =
                await Inventory.findById(
                    item.inventory
                ).session(session);

            if (!inventory) {

                throw new Error(
                    `Inventory not found (${item.inventory})`
                );

            }

            if (
                inventory.currentStock < item.quantity
            ) {

                throw new Error(
                    `${inventory.itemName} has insufficient stock`
                );

            }

            const lineSubtotal =
                item.quantity *
                item.sellingPrice;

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

            const profit =
                (
                    item.sellingPrice -
                    inventory.purchasePrice
                ) * item.quantity;

            subTotal += lineSubtotal;
            taxAmount += tax;
            discountAmount += discount;
            totalProfit += profit;

            saleItems.push({

                inventory: inventory._id,

                itemCode: inventory.itemCode,
                itemName: inventory.itemName,
                brand: inventory.brand,
                category: inventory.category,
                unit: inventory.unit,

                quantity: item.quantity,

                purchasePrice: inventory.purchasePrice,

                sellingPrice: item.sellingPrice,

                taxPercentage:
                    item.taxPercentage || 0,

                discount,

                lineTotal,

                profit,

            });

        }

        sale.member = member;
        sale.customerName = customerName;
        sale.customerPhone = customerPhone;

        sale.invoiceNumber = invoiceNumber;
        sale.invoiceDate = invoiceDate;

        sale.paymentStatus = paymentStatus;
        sale.paymentMethod = paymentMethod;
        sale.saleStatus = saleStatus;

        sale.notes = notes;
        sale.attachment = attachment;

        sale.items = saleItems;

        sale.subTotal = subTotal;
        sale.taxAmount = taxAmount;
        sale.discountAmount = discountAmount;
        sale.grandTotal =
            subTotal +
            taxAmount -
            discountAmount;

        sale.totalProfit = totalProfit;

        await sale.save({ session });

        // ----------------------------------------
        // Create New Stock Movements
        // ----------------------------------------

        for (const item of saleItems) {

            await createStockMovement({

                session,

                gym: sale.gym,

                branch: sale.branch,

                inventoryId:
                    item.inventory,

                movementType: "Sale",

                transactionType: "OUT",

                quantity:
                    item.quantity,

                referenceType:
                    "Sale",

                referenceId:
                    sale._id,

                reason:
                    "Sale Updated",

                remarks:
                    sale.saleNumber,

                createdBy:
                    req.user._id,

            });

        }

        await session.commitTransaction();
        session.endSession();

        const updatedSale =
            await Sale.findById(sale._id)
                .populate(
                    "member",
                    "memberId firstName lastName"
                )
                .populate(
                    "items.inventory",
                    "itemCode itemName"
                )
                .populate(
                    "createdBy",
                    "firstName lastName"
                );

        return res.status(200).json({

            success: true,

            message:
                "Sale updated successfully.",

            data:
                updatedSale,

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

};

// =====================================================
// Cancel Sale
// PATCH /api/sales/:id/cancel
// =====================================================

exports.cancelSale = async (req, res) => {

    const session = await mongoose.startSession();
    session.startTransaction();

    try {

        const sale = await Sale.findOne({

            _id: req.params.id,

            isDeleted: false,

        }).session(session);

        if (!sale) {

            await session.abortTransaction();
            session.endSession();

            return res.status(404).json({

                success: false,

                message: "Sale not found.",

            });

        }

        if (sale.saleStatus === "Cancelled") {

            await session.abortTransaction();
            session.endSession();

            return res.status(400).json({

                success: false,

                message: "Sale already cancelled.",

            });

        }

        const movements =
            await StockMovement.find({

                referenceType: "Sale",

                referenceId: sale._id,

                isDeleted: false,

            }).session(session);

        for (const movement of movements) {

            await reverseStockMovement({

                session,

                movementId: movement._id,

            });

        }

        sale.saleStatus = "Cancelled";

        await sale.save({ session });

        await session.commitTransaction();
        session.endSession();

        return res.status(200).json({

            success: true,

            message: "Sale cancelled successfully.",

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

};

// =====================================================
// Delete Sale (Soft Delete)
// DELETE /api/sales/:id
// =====================================================

exports.deleteSale = async (req, res) => {

    const session = await mongoose.startSession();
    session.startTransaction();

    try {

        const sale = await Sale.findOne({
            _id: req.params.id,
            isDeleted: false,
        }).session(session);

        if (!sale) {

            await session.abortTransaction();
            session.endSession();

            return res.status(404).json({
                success: false,
                message: "Sale not found.",
            });

        }

        // Reverse Stock Movements

        const movements = await StockMovement.find({
            referenceType: "Sale",
            referenceId: sale._id,
            isDeleted: false,
        }).session(session);

        for (const movement of movements) {

            await reverseStockMovement({
                session,
                movementId: movement._id,
            });

        }

        sale.isDeleted = true;
        sale.isActive = false;

        await sale.save({ session });

        await session.commitTransaction();
        session.endSession();

        return res.status(200).json({

            success: true,

            message: "Sale deleted successfully.",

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

};

// =====================================================
// Sale Statistics
// GET /api/sales/statistics
// =====================================================

exports.getSaleStatistics = async (req, res) => {

    try {

        const { gym, branch } = req.query;

        const filter = {
            isDeleted: false,
        };

        if (gym) filter.gym = gym;
        if (branch) filter.branch = branch;

        const totalSales =
            await Sale.countDocuments(filter);

        const totalRevenue =
            await Sale.aggregate([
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

        const totalProfit =
            await Sale.aggregate([
                {
                    $match: filter,
                },
                {
                    $group: {
                        _id: null,
                        total: {
                            $sum: "$totalProfit",
                        },
                    },
                },
            ]);

        const paymentStatusStats =
            await Sale.aggregate([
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

        const saleStatusStats =
            await Sale.aggregate([
                {
                    $match: filter,
                },
                {
                    $group: {
                        _id: "$saleStatus",
                        total: {
                            $sum: 1,
                        },
                    },
                },
            ]);

        const monthlySales =
            await Sale.aggregate([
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
                        totalRevenue: {
                            $sum: "$grandTotal",
                        },
                        totalProfit: {
                            $sum: "$totalProfit",
                        },
                        totalSales: {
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

                totalSales,

                totalRevenue:
                    totalRevenue.length
                        ? totalRevenue[0].total
                        : 0,

                totalProfit:
                    totalProfit.length
                        ? totalProfit[0].total
                        : 0,

                paymentStatusStats,

                saleStatusStats,

                monthlySales,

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