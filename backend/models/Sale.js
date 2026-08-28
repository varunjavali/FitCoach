const mongoose = require("mongoose");

// =====================================
// Sale Item Schema
// =====================================

const saleItemSchema = new mongoose.Schema(
    {
        inventory: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Inventory",
            required: true,
        },

        // Snapshot Fields

        itemCode: {
            type: String,
            required: true,
            trim: true,
        },

        itemName: {
            type: String,
            required: true,
            trim: true,
        },

        brand: {
            type: String,
            default: "",
        },

        category: {
            type: String,
            default: "",
        },

        unit: {
            type: String,
            default: "Piece",
        },

        quantity: {
            type: Number,
            required: true,
            min: 1,
        },

        sellingPrice: {
            type: Number,
            required: true,
            min: 0,
        },

        purchasePrice: {
            type: Number,
            required: true,
            min: 0,
        },

        taxPercentage: {
            type: Number,
            default: 0,
            min: 0,
        },

        discount: {
            type: Number,
            default: 0,
            min: 0,
        },

        lineTotal: {
            type: Number,
            required: true,
            min: 0,
        },

        profit: {
            type: Number,
            default: 0,
        },
    },
    {
        _id: false,
    }
);

// =====================================
// Sale Schema
// =====================================

const saleSchema = new mongoose.Schema(
    {
        // =====================================
        // Organization
        // =====================================

        gym: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Gym",
            required: true,
            index: true,
        },

        branch: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Branch",
            required: true,
            index: true,
        },

        // =====================================
        // Invoice
        // =====================================

        saleNumber: {
            type: String,
            required: true,
            trim: true,
            uppercase: true,
        },

        invoiceNumber: {
            type: String,
            trim: true,
            default: "",
        },

        invoiceDate: {
            type: Date,
            default: Date.now,
        },

        // =====================================
        // Customer
        // =====================================

        member: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Member",
            default: null,
        },

        customerName: {
            type: String,
            default: "",
            trim: true,
        },

        customerPhone: {
            type: String,
            default: "",
        },

        // =====================================
        // Items
        // =====================================

        items: {
            type: [saleItemSchema],
            validate: {
                validator: function (items) {
                    return items.length > 0;
                },
                message: "At least one sale item is required.",
            },
        },

        // =====================================
        // Totals
        // =====================================

        subTotal: {
            type: Number,
            required: true,
            min: 0,
        },

        taxAmount: {
            type: Number,
            default: 0,
            min: 0,
        },

        discountAmount: {
            type: Number,
            default: 0,
            min: 0,
        },

        grandTotal: {
            type: Number,
            required: true,
            min: 0,
        },

        totalProfit: {
            type: Number,
            default: 0,
        },

        // =====================================
        // Payment
        // =====================================

        paymentStatus: {
            type: String,
            enum: [
                "Pending",
                "Partial",
                "Paid",
            ],
            default: "Pending",
        },

        paymentMethod: {
            type: String,
            enum: [
                "Cash",
                "Card",
                "UPI",
                "Bank Transfer",
                "Cheque",
            ],
            default: "Cash",
        },

        // =====================================
        // Sale Status
        // =====================================

        saleStatus: {
            type: String,
            enum: [
                "Draft",
                "Completed",
                "Cancelled",
            ],
            default: "Completed",
        },

        // =====================================
        // Additional Details
        // =====================================

        notes: {
            type: String,
            default: "",
        },

        attachment: {
            type: String,
            default: "",
        },

        // =====================================
        // Status
        // =====================================

        isActive: {
            type: Boolean,
            default: true,
        },

        isDeleted: {
            type: Boolean,
            default: false,
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

// =====================================
// Virtuals
// =====================================

saleSchema.virtual("totalItems").get(function () {
    return this.items.length;
});

saleSchema.virtual("totalQuantity").get(function () {
    return this.items.reduce(
        (sum, item) => sum + item.quantity,
        0
    );
});

// =====================================
// Indexes
// =====================================

saleSchema.index({
    gym: 1,
    branch: 1,
    saleNumber: 1,
});

saleSchema.index({
    gym: 1,
    branch: 1,
    invoiceNumber: 1,
});

saleSchema.index({
    member: 1,
});

saleSchema.index({
    paymentStatus: 1,
});

saleSchema.index({
    saleStatus: 1,
});

saleSchema.index({
    invoiceDate: -1,
});

module.exports = mongoose.model(
    "Sale",
    saleSchema
);