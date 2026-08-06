const mongoose = require("mongoose");

const stockMovementSchema = new mongoose.Schema(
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
    // Inventory Item
    // =====================================

    inventory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Inventory",
      required: true,
      index: true,
    },

    // Snapshot (Historical Record)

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

    // =====================================
    // Supplier
    // =====================================

    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Supplier",
      default: null,
    },

    // =====================================
    // Movement
    // =====================================

    movementNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    transactionType: {
      type: String,
      enum: ["IN", "OUT"],
      required: true,
    },

    movementType: {
      type: String,
      enum: [
        "Purchase",
        "Sale",
        "Transfer",
        "Return",
        "Damage",
        "Adjustment",
        "Maintenance",
        "Opening Stock",
        "Manual",
      ],
      required: true,
    },

    // =====================================
    // Reference
    // =====================================

    referenceType: {
      type: String,
      enum: [
        "Purchase",
        "Sale",
        "Transfer",
        "Return",
        "Maintenance",
        "Adjustment",
        "Opening Stock",
        "Manual",
      ],
      required: true,
    },

    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    // =====================================
    // Stock Details
    // =====================================

    previousStock: {
      type: Number,
      required: true,
      min: 0,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    newStock: {
      type: Number,
      required: true,
      min: 0,
    },

    // =====================================
    // Reason
    // =====================================

    reason: {
      type: String,
      default: "",
    },

    remarks: {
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

stockMovementSchema.virtual("stockDifference").get(function () {
  return this.newStock - this.previousStock;
});

// =====================================
// Compound Indexes
// =====================================

stockMovementSchema.index({
  gym: 1,
  branch: 1,
  movementNumber: 1,
});

stockMovementSchema.index({
  inventory: 1,
  createdAt: -1,
});

stockMovementSchema.index({
  referenceType: 1,
  referenceId: 1,
});

stockMovementSchema.index({
  transactionType: 1,
});

stockMovementSchema.index({
  movementType: 1,
});

stockMovementSchema.index({
  createdAt: -1,
});

module.exports = mongoose.model(
  "StockMovement",
  stockMovementSchema
);