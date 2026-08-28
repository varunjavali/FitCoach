const Payment = require("../models/Payment");
const Client = require("../models/Client");

function generateReceiptNo(paymentId) {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const unique = paymentId.toString().slice(-8).toUpperCase();
  return `RCPT-${y}${m}${d}-${unique}`;
}

// ======================================================
// Get All Gym Payments (Gym Admin)
// ======================================================
exports.getPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ gym: req.gym._id })
      .populate("client", "name phone email")
      .populate("trainer", "name email")
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ======================================================
// Add Payment / Update Balance (Gym Admin)
// ======================================================
exports.addPayment = async (req, res) => {
  try {
    const { clientId, amount, paymentMethod, paymentType, remarks } = req.body;

    if (!clientId || !amount || Number(amount) <= 0) {
      return res.status(400).json({ message: "Invalid payment details. Amount must be greater than 0." });
    }

    const client = await Client.findOne({ _id: clientId, gym: req.gym._id });
    if (!client) {
      return res.status(404).json({ message: "Client not found in this gym" });
    }

    const payment = new Payment({
      gym: req.gym._id,
      trainer: client.trainer,
      client: clientId,
      amount: Number(amount),
      paymentMethod: paymentMethod || "Cash",
      paymentType: paymentType || "Balance",
      remarks: remarks || "",
    });

    payment.receiptNo = generateReceiptNo(payment._id);
    await payment.save();

    // Update client balance
    client.amountPaid = (client.amountPaid || 0) + Number(amount);
    client.balanceDue = Math.max(0, (client.balanceDue || 0) - Number(amount));
    await client.save();

    const savedPayment = await Payment.findById(payment._id)
      .populate("client", "name phone email")
      .populate("trainer", "name email");

    res.status(201).json({
      message: "Payment recorded successfully",
      payment: savedPayment,
      client,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ======================================================
// Get Client Payments (Gym Admin)
// ======================================================
exports.getClientPayments = async (req, res) => {
  try {
    const payments = await Payment.find({
      gym: req.gym._id,
      client: req.params.clientId,
    })
      .populate("client", "name phone email")
      .populate("trainer", "name email")
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ======================================================
// Delete Payment (Gym Admin)
// ======================================================
exports.deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findOne({
      _id: req.params.id,
      gym: req.gym._id,
    });

    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    const client = await Client.findOne({ _id: payment.client, gym: req.gym._id });
    if (client) {
      client.amountPaid = Math.max(0, (client.amountPaid || 0) - payment.amount);
      client.balanceDue = (client.balanceDue || 0) + payment.amount;
      await client.save();
    }

    await payment.deleteOne();

    res.json({ message: "Payment deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
