const mongoose = require("mongoose");

// =====================================================
// Purchase Item Schema
// =====================================================

const purchaseItemSchema = new mongoose.Schema(
    {
      inventory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Inventory",
        required: true,
      },
  
      // Snapshot Information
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
  
      // Purchase Details
      quantity: {
        type: Number,
        required: true,
        min: 1,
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
    },
    {
      _id: false,
    }
  );

// =====================================================
// Purchase Schema
// =====================================================

const purchaseSchema = new mongoose.Schema(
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
    // Purchase Information
    // =====================================

    purchaseNumber: {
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

    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Supplier",
      required: true,
      index: true,
    },

    // =====================================
    // Purchase Items
    // =====================================

    items: {
      type: [purchaseItemSchema],
      validate: {
        validator: function (items) {
          return items.length > 0;
        },
        message: "At least one purchase item is required.",
      },
    },

    // =====================================
    // Amounts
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

    shippingCharges: {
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
    // Purchase Status
    // =====================================

    purchaseStatus: {
      type: String,
      enum: [
        "Pending",
        "Ordered",
        "Received",
        "Cancelled",
      ],
      default: "Received",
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

// =====================================================
// Virtuals
// =====================================================

purchaseSchema.virtual("totalItems").get(function () {
  return this.items.length;
});

purchaseSchema.virtual("totalQuantity").get(function () {
  return this.items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );
});

// =====================================================
// Indexes
// =====================================================

purchaseSchema.index({
  gym: 1,
  branch: 1,
  purchaseNumber: 1,
});

purchaseSchema.index({
  gym: 1,
  branch: 1,
  invoiceNumber: 1,
});

purchaseSchema.index({
  invoiceDate: -1,
});

purchaseSchema.index({
  paymentStatus: 1,
});

purchaseSchema.index({
  purchaseStatus: 1,
});

purchaseSchema.index({
  createdAt: -1,
});

module.exports = mongoose.model(
  "Purchase",
  purchaseSchema
);