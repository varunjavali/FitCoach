const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    gym: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
    },
    trainer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },
    receiptNo: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: [
        "Cash",
        "UPI",
        "Card",
        "Bank Transfer",
        "Cheque",
      ],
      required: true,
      default: "Cash",
      index: true,
    },
    paymentType: {
      type: String,
      enum: [
        "Admission Fee",
        "Membership Fee",
        "Renewal",
        "Personal Training",
        "Locker",
        "Merchandise",
        "Other",
      ],
      default: "Membership Fee",
      index: true,
    },

    // =====================================================
    // Transaction
    // =====================================================

    transactionId: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: [
        "Pending",
        "Success",
        "Failed",
        "Refunded",
      ],
      default: "Success",
      index: true,
    },
    remarks: {
      type: String,
      default: "",
      trim: true,
    },

    receivedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
    toObject: {
      virtuals: true,
    },
  }
);

module.exports = mongoose.model("Payment", paymentSchema);