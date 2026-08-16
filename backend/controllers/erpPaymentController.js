const ErpInvoice = require("../models/ErpInvoice");
const ErpPayment = require("../models/ErpPayment");
const Gym = require("../models/Gym");
const AuditLog = require("../models/AuditLog");

// Get Invoices
exports.getInvoices = async (req, res) => {
  try {
    const invoices = await ErpInvoice.find()
      .populate("gym", "gymName ownerName email gymCode")
      .populate("plan", "name price")
      .sort({ createdAt: -1 });

    res.json({ success: true, count: invoices.length, data: invoices });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create Invoice
exports.createInvoice = async (req, res) => {
  try {
    const { gymId, planId, amount, taxAmount = 0, discountAmount = 0, dueDate, notes } = req.body;
    const gym = await Gym.findById(gymId);

    if (!gym) return res.status(404).json({ success: false, message: "Gym not found." });

    const totalAmount = Math.max(0, amount + taxAmount - discountAmount);
    const invoiceNumber = `INV-ERP-${Date.now().toString().slice(-6)}`;

    const invoice = await ErpInvoice.create({
      invoiceNumber,
      gym: gym._id,
      plan: planId || gym.plan,
      amount,
      taxAmount,
      discountAmount,
      totalAmount,
      status: "Pending",
      dueDate: dueDate ? new Date(dueDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      notes: notes || "",
    });

    res.status(201).json({ success: true, message: "Invoice generated successfully.", data: invoice });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Payments / Transactions
exports.getPayments = async (req, res) => {
  try {
    const payments = await ErpPayment.find()
      .populate("gym", "gymName ownerName email gymCode")
      .populate("invoice", "invoiceNumber status totalAmount")
      .sort({ createdAt: -1 });

    res.json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Process Refund
exports.refundPayment = async (req, res) => {
  try {
    const { paymentId, refundAmount, reason } = req.body;
    const payment = await ErpPayment.findById(paymentId).populate("gym");

    if (!payment) return res.status(404).json({ success: false, message: "Payment transaction not found." });

    payment.status = "Refunded";
    payment.refundedAmount = refundAmount || payment.amount;
    payment.refundReason = reason || "Customer request";
    await payment.save();

    if (payment.invoice) {
      await ErpInvoice.findByIdAndUpdate(payment.invoice, { status: "Refunded" });
    }

    await AuditLog.create({
      action: "ERP Payment Refunded",
      actorId: req.admin._id,
      actorName: req.admin.name,
      gym: payment.gym ? payment.gym._id : null,
      details: `Refunded amount ${payment.refundedAmount} INR for Gym '${payment.gym ? payment.gym.gymName : 'Unknown'}'`,
    });

    res.json({ success: true, message: "Payment refunded successfully.", data: payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
