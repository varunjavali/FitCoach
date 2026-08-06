const mongoose = require("mongoose");

// =====================================
// Purchase Return Item Schema
// =====================================

const purchaseReturnItemSchema = new mongoose.Schema(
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

        purchasePrice: {
            type: Number,
            required: true,
            min: 0,
        },

        quantity: {
            type: Number,
            required: true,
            min: 1,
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

        reason: {
            type: String,
            default: "",
            trim: true,
        },

        lineTotal: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    {
        _id: false,
    }
);

// =====================================
// Purchase Return Schema
// =====================================

const purchaseReturnSchema = new mongoose.Schema(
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
        // Return Details
        // =====================================

        returnNumber: {
            type: String,
            required: true,
            trim: true,
            uppercase: true,
        },

        returnDate: {
            type: Date,
            default: Date.now,
        },

        purchase: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Purchase",
            required: true,
        },

        supplier: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Supplier",
            required: true,
        },

        // =====================================
        // Returned Items
        // =====================================

        items: {
            type: [purchaseReturnItemSchema],
            validate: {
                validator: function (items) {
                    return items.length > 0;
                },
                message: "At least one return item is required.",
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

        // =====================================
        // Status
        // =====================================

        returnStatus: {
            type: String,
            enum: [
                "Draft",
                "Approved",
                "Completed",
                "Cancelled",
            ],
            default: "Draft",
        },

        // =====================================
        // Additional Information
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
        // Audit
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

purchaseReturnSchema.virtual("totalItems").get(function () {
    return this.items.length;
});

purchaseReturnSchema.virtual("totalQuantity").get(function () {
    return this.items.reduce(
        (sum, item) => sum + item.quantity,
        0
    );
});

// =====================================
// Indexes
// =====================================

purchaseReturnSchema.index({
    gym: 1,
    branch: 1,
    returnNumber: 1,
});

purchaseReturnSchema.index({
    purchase: 1,
});

purchaseReturnSchema.index({
    supplier: 1,
});

purchaseReturnSchema.index({
    returnStatus: 1,
});

purchaseReturnSchema.index({
    returnDate: -1,
});

module.exports = mongoose.model(
    "PurchaseReturn",
    purchaseReturnSchema
);