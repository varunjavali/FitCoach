const mongoose = require("mongoose");

const erpPaymentSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    invoice: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ErpInvoice",
      required: true,
    },
    gym: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "INR",
    },
    paymentMethod: {
      type: String,
      enum: ["Credit Card", "Debit Card", "UPI", "Net Banking", "Bank Transfer", "Razorpay", "Stripe", "Cash"],
      default: "Razorpay",
    },
    status: {
      type: String,
      enum: ["Success", "Pending", "Failed", "Refunded"],
      default: "Success",
    },
    couponCode: {
      type: String,
      default: "",
    },
    refundedAmount: {
      type: Number,
      default: 0,
    },
    refundReason: {
      type: String,
      default: "",
    },
    gatewayResponse: {
      type: Object,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ErpPayment", erpPaymentSchema);
