const Payment = require("../models/Payment");
const Member = require("../models/Member");
const Membership = require("../models/Membership");

// =====================================================
// Generate Payment Number
// Format: PAY-2026-000001
// =====================================================

async function generatePaymentNumber() {
  const year = new Date().getFullYear();

  const latestPayment = await Payment.findOne({
    paymentNumber: new RegExp(`^PAY-${year}-`)
  }).sort({ createdAt: -1 });

  let nextNumber = 1;

  if (latestPayment) {
    const lastNumber = parseInt(
      latestPayment.paymentNumber.split("-")[2]
    );

    nextNumber = lastNumber + 1;
  }

  return `PAY-${year}-${String(nextNumber).padStart(6, "0")}`;
}

// =====================================================
// Generate Receipt Number
// Format: RCPT-2026-000001
// =====================================================

async function generateReceiptNumber() {
  const year = new Date().getFullYear();

  const latestReceipt = await Payment.findOne({
    receiptNumber: new RegExp(`^RCPT-${year}-`)
  }).sort({ createdAt: -1 });

  let nextNumber = 1;

  if (latestReceipt) {
    const lastNumber = parseInt(
      latestReceipt.receiptNumber.split("-")[2]
    );

    nextNumber = lastNumber + 1;
  }

  return `RCPT-${year}-${String(nextNumber).padStart(6, "0")}`;
}

// =====================================================
// Create Payment
// =====================================================

exports.createPayment = async (req, res) => {
  try {

    let {
      gym,
      branch,
      member,
      memberId,
      membership,
      trainer,
      amount,
      tax,
      discount,
      paymentMethod,
      paymentType,
      transactionId,
      invoiceNumber,
      notes,
      description
    } = req.body;

    gym = gym || req.user?.gym;
    branch = branch || req.user?.branch;
    member = member || memberId;
    notes = notes || description || "";

    // Sanitize paymentType to a valid enum value; frontend may omit it.
    const VALID_PAYMENT_TYPES = [
      "Admission Fee",
      "Membership Fee",
      "Renewal",
      "Personal Training",
      "Locker",
      "Merchandise",
      "Other",
    ];
    if (!VALID_PAYMENT_TYPES.includes(paymentType)) {
      paymentType = "Membership Fee";
    }

    if (!gym || !amount) {
      return res.status(400).json({
        success: false,
        message: "Gym and amount are required."
      });
    }

    const client = await Client.findOne({
      _id: clientId,
      gym: req.gym._id,
      trainer: trainerId,
    });

    if (!client) {
      return res.status(404).json({
        message: "Client not found",
      });
    }

    let memberData = null;
    if (member) {
      memberData = await Member.findOne({
        _id: member,
        gym,
        isDeleted: false
      });
    }

    let membershipData = null;
    if (membership) {
      membershipData = await Membership.findOne({
        _id: membership,
        gym,
        isDeleted: false
      });
    } else if (memberData) {
      membershipData = await Membership.findOne({
        member: memberData._id,
        gym,
        isDeleted: false
      }).sort({ createdAt: -1 });
    }

    // =====================================================
    // Membership Status Check (only when a membership is linked)
    // =====================================================

    if (membershipData) {
      if (membershipData.status === "Cancelled") {
        return res.status(400).json({
          success: false,
          message: "Membership has been cancelled."
        });
      }

      if (membershipData.status === "Expired") {
        return res.status(400).json({
          success: false,
          message: "Membership has expired."
        });
      }
    }

    // =====================================================
    // Calculate Amount
    // =====================================================

    const paymentAmount = Number(amount);
    const paymentTax = Number(tax || 0);
    const paymentDiscount = Number(discount || 0);

    const totalPaid =
      paymentAmount +
      paymentTax -
      paymentDiscount;

    if (totalPaid <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment amount."
      });
    }

    // =====================================================
    // Prevent Over Payment (only when a membership is linked)
    // =====================================================

    if (
      membershipData &&
      membershipData.paidAmount + totalPaid >
      membershipData.totalAmount
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Payment exceeds remaining membership balance."
      });
    }

    // =====================================================
    // Generate Numbers
    // =====================================================

    const paymentNumber =
      await generatePaymentNumber();

    const receiptNumber =
      await generateReceiptNumber();

    // =====================================================
    // Create Payment Object
    // =====================================================

    const payment = new Payment({
      gym: req.gym._id,
      trainer: trainerId,
      client: clientId,
      amount,
      paymentMethod,
      paymentType,

      transactionId,
      notes,

      receivedBy: req.user._id
    });
    // =====================================================
    // Save Payment
    // =====================================================

    await payment.save();

    // =====================================================
    // Update Membership Payment Details
    // =====================================================

    if (membershipData) {
      membershipData.paidAmount += totalPaid;

      membershipData.balanceAmount =
        membershipData.totalAmount -
        membershipData.paidAmount;

      if (membershipData.balanceAmount < 0) {
        membershipData.balanceAmount = 0;
      }

      if (membershipData.balanceAmount === 0) {
        membershipData.paymentStatus = "Paid";
      } else if (membershipData.paidAmount > 0) {
        membershipData.paymentStatus = "Partial";
      } else {
        membershipData.paymentStatus = "Pending";
      }

      await membershipData.save();
    }

    // =====================================================
    // Fetch Saved Payment
    // =====================================================

    const savedPayment = await Payment.findById(payment._id)
      .populate(
        "member",
        "memberId firstName lastName phone email"
      )
      .populate(
        "membership",
        "membershipNumber paymentStatus totalAmount paidAmount balanceAmount"
      )
      .populate(
        "trainer",
        "firstName lastName"
      )
      .populate(
        "receivedBy",
        "firstName lastName"
      );

    // =====================================================
    // Response
    // =====================================================

    return res.status(201).json({
      success: true,
      message: "Payment created successfully.",
      payment: savedPayment,
    });

    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: err.message,
      });
    }
    if (err.code === 11000) {
      return res.status(409).json({
        message: "Duplicate payment entry",
      });
    }

    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// =====================================================
// Get All Payments
// =====================================================

exports.getPayments = async (req, res) => {
  try {
    const payments = await Payment.find({
      gym: req.gym._id,
      trainer: req.trainer._id,
    })
      .populate("client", "name phone email")
      .sort({
        createdAt: -1,
      });

    const page =
      parseInt(req.query.page) || 1;

    const limit =
      parseInt(req.query.limit) || 10;

exports.getClientPayments = async (req, res) => {
  try {
    const client = await Client.findOne({
      _id: req.params.clientId,
      gym: req.gym._id,
      trainer: req.trainer._id,
    });

    // Tenant isolation: never trust a client-supplied Gym ID over authenticated context (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const payments = await Payment.find({
      gym: req.gym._id,
      trainer: req.trainer._id,
      client: req.params.clientId,
    })
      .populate("client", "name phone")
      .sort({
        createdAt: -1,
      });

    if (req.query.branch) {
      filter.branch = req.query.branch;
    }

    if (req.query.member) {
      filter.member = req.query.member;
    }

    if (req.query.membership) {
      filter.membership = req.query.membership;
    }

    if (req.query.paymentMethod) {
      filter.paymentMethod =
        req.query.paymentMethod;
    }

    if (req.query.paymentType) {
      filter.paymentType =
        req.query.paymentType;
    }

    if (req.query.status) {
      filter.status =
        req.query.status;
    }

    // =====================================================
    // Date Filter
    // =====================================================

    if (
      req.query.fromDate &&
      req.query.toDate
    ) {
      filter.paymentDate = {
        $gte: new Date(req.query.fromDate),
        $lte: new Date(req.query.toDate),
      };
    }

    // =====================================================
    // Fetch Payments
    // =====================================================

    const payments = await Payment.find(filter)
      .populate(
        "member",
        "memberId firstName lastName fullName phone"
      )
      .populate(
        "membership",
        "membershipNumber"
      )
      .populate(
        "trainer",
        "firstName lastName"
      )
      .populate(
        "receivedBy",
        "firstName lastName"
      )
      .sort({
        paymentDate: -1,
      })
      .skip(skip)
      .limit(limit);

    const total =
      await Payment.countDocuments(filter);

    return res.status(200).json({
      success: true,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      data: payments,
      payments,
    });

  } catch (error) {
    console.error("Get Payments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch payments.",
      error: error.message,
    });
  }
};
// =====================================================
// Get Single Payment
// =====================================================

exports.getPayment = async (req, res) => {
  try {
    const payment = await Payment.findOne({
      _id: req.params.id,
      gym: req.gym._id,
      trainer: req.trainer._id,
    }).populate("client", "name phone email");

    // Tenant isolation: financial records are read strictly within the acting gym.
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const payment = await Payment.findOne({
      _id: req.params.id,
      gym: authGymId,
      isDeleted: false,
    })
      .populate("gym", "name")
      .populate("branch", "name")
      .populate(
        "member",
        "memberId firstName lastName phone email gender"
      )
      .populate(
        "membership",
        "membershipNumber totalAmount paidAmount balanceAmount paymentStatus"
      )
      .populate(
        "trainer",
        "firstName lastName"
      )
      .populate(
        "receivedBy",
        "firstName lastName email"
      );

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    return res.status(200).json({
      success: true,
      payment,
    });

  } catch (error) {

    console.error("Get Payment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch payment.",
      error: error.message,
    });

  }
};

// =====================================================
// Get Payments By Member
// =====================================================

exports.getPaymentsByMember = async (req, res) => {
  try {

    const { memberId } = req.params;

    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const member = await Member.findOne({
      _id: memberId,
      gym: authGymId,
      isDeleted: false,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    const payments = await Payment.find({
      member: memberId,
      gym: authGymId,
      isDeleted: false,
    })
      .populate(
        "membership",
        "membershipNumber"
      )
      .populate(
        "trainer",
        "firstName lastName"
      )
      .populate(
        "receivedBy",
        "firstName lastName"
      )
      .sort({
        paymentDate: -1,
      });

    return res.status(200).json({
      success: true,
      total: payments.length,
      payments,
    });

  } catch (error) {

    console.error(
      "Get Member Payments Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch member payments.",
      error: error.message,
    });

  }
};

// =====================================================
// Get Payments By Membership
// =====================================================

exports.getPaymentsByMembership = async (
  req,
  res
) => {
  try {

    const { membershipId } = req.params;

    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const membership =
      await Membership.findOne({
        _id: membershipId,
        gym: authGymId,
        isDeleted: false,
      });

    if (!membership) {
      return res.status(404).json({
        success: false,
        message: "Membership not found.",
      });
    }

    const payments = await Payment.find({
      membership: membershipId,
      gym: authGymId,
      isDeleted: false,
    })
      .populate(
        "member",
        "memberId firstName lastName phone"
      )
      .populate(
        "receivedBy",
        "firstName lastName"
      )
      .sort({
        paymentDate: -1,
      });

    return res.status(200).json({
      success: true,
      total: payments.length,
      payments,
    });

  } catch (error) {

    console.error(
      "Get Membership Payments Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch membership payments.",
      error: error.message,
    });

  }
};

// =====================================================
// Search Payment
// =====================================================

exports.searchPayments = async (
  req,
  res
) => {
  try {

    const { keyword } = req.query;

    if (!keyword) {
      return res.status(400).json({
        success: false,
        message: "Search keyword is required.",
      });
    }

    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const payments = await Payment.find({
      isDeleted: false,
      gym: authGymId,
      $or: [
        {
          paymentNumber: {
            $regex: keyword,
            $options: "i",
          },
        },
        {
          receiptNumber: {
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
          transactionId: {
            $regex: keyword,
            $options: "i",
          },
        },
      ],
    })
      .populate(
        "member",
        "memberId firstName lastName"
      )
      .populate(
        "membership",
        "membershipNumber"
      )
      .sort({
        paymentDate: -1,
      });

    return res.status(200).json({
      success: true,
      total: payments.length,
      payments,
    });

  } catch (error) {

    console.error(
      "Search Payments Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to search payments.",
      error: error.message,
    });

  }
};
// =====================================================
// Update Payment
// =====================================================

exports.updatePayment = async (req, res) => {
  try {

    // Tenant isolation: financial records are modified strictly within the acting gym.
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const payment = await Payment.findOne({
      _id: req.params.id,
      gym: req.gym._id,
      trainer: req.trainer._id,
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    const client = await Client.findOne({
      _id: payment.client,
      gym: req.gym._id,
    });

    if (!membership) {
      return res.status(404).json({
        success: false,
        message: "Membership not found.",
      });
    }

    // ==========================================
    // Remove Old Payment
    // ==========================================

    membership.paidAmount -= payment.totalPaid;

    if (membership.paidAmount < 0) {
      membership.paidAmount = 0;
    }

    // ==========================================
    // New Values
    // ==========================================

    const amount =
      req.body.amount !== undefined
        ? Number(req.body.amount)
        : payment.amount;

    const tax =
      req.body.tax !== undefined
        ? Number(req.body.tax)
        : payment.tax;

    const discount =
      req.body.discount !== undefined
        ? Number(req.body.discount)
        : payment.discount;

    const totalPaid =
      amount + tax - discount;

    if (totalPaid <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment amount.",
      });
    }

    // ==========================================
    // Prevent Over Payment
    // ==========================================

    if (
      membership.paidAmount + totalPaid >
      membership.totalAmount
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Payment exceeds membership balance.",
      });
    }

    // ==========================================
    // Update Payment
    // ==========================================

    payment.amount = amount;
    payment.tax = tax;
    payment.discount = discount;
    payment.totalPaid = totalPaid;

    if (req.body.paymentMethod) {
      payment.paymentMethod =
        req.body.paymentMethod;
    }

    if (req.body.paymentType) {
      payment.paymentType =
        req.body.paymentType;
    }

    if (req.body.transactionId !== undefined) {
      payment.transactionId =
        req.body.transactionId;
    }

    if (req.body.invoiceNumber !== undefined) {
      payment.invoiceNumber =
        req.body.invoiceNumber;
    }

    if (req.body.notes !== undefined) {
      payment.notes = req.body.notes;
    }

    if (req.body.status) {
      payment.status = req.body.status;
    }

    // ==========================================
    // Add New Payment
    // ==========================================

    membership.paidAmount += totalPaid;

    membership.balanceAmount =
      membership.totalAmount -
      membership.paidAmount;

    if (membership.balanceAmount < 0) {
      membership.balanceAmount = 0;
    }

    if (membership.balanceAmount === 0) {
      membership.paymentStatus = "Paid";
    } else if (membership.paidAmount > 0) {
      membership.paymentStatus = "Partial";
    } else {
      membership.paymentStatus = "Pending";
    }

    await membership.save();
    await payment.save();

    const updatedPayment =
      await Payment.findById(payment._id)
        .populate(
          "member",
          "memberId firstName lastName phone"
        )
        .populate(
          "membership",
          "membershipNumber totalAmount paidAmount balanceAmount paymentStatus"
        )
        .populate(
          "trainer",
          "firstName lastName"
        )
        .populate(
          "receivedBy",
          "firstName lastName"
        );

    return res.status(200).json({
      success: true,
      message: "Payment updated successfully.",
      payment: updatedPayment,
    });

  } catch (error) {

    console.error(
      "Update Payment Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update payment.",
      error: error.message,
    });

  }
};

// =====================================================
// Get Payment Statistics
// =====================================================

exports.getPaymentStatistics = async (
  req,
  res
) => {
  try {

    // Tenant isolation: statistics always use the authenticated gym, never a client-supplied id.
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const filter = {
      isDeleted: false,
      gym: authGymId,
    };

    if (req.query.branch) {
      filter.branch = req.query.branch;
    }

    const payments =
      await Payment.find(filter);

    let totalCollection = 0;
    let totalTax = 0;
    let totalDiscount = 0;
    let cash = 0;
    let upi = 0;
    let card = 0;
    let bank = 0;
    let cheque = 0;

    payments.forEach((payment) => {

      totalCollection +=
        payment.totalPaid;

      totalTax +=
        payment.tax;

      totalDiscount +=
        payment.discount;

      switch (payment.paymentMethod) {

        case "Cash":
          cash += payment.totalPaid;
          break;

        case "UPI":
          upi += payment.totalPaid;
          break;

        case "Card":
          card += payment.totalPaid;
          break;

        case "Bank Transfer":
          bank += payment.totalPaid;
          break;

        case "Cheque":
          cheque += payment.totalPaid;
          break;

      }

    });

    return res.status(200).json({
      success: true,
      statistics: {

        totalPayments:
          payments.length,

        totalCollection,

        totalTax,

        totalDiscount,

        byMethod: {
          cash,
          upi,
          card,
          bank,
          cheque,
        },

      },

    });

  } catch (error) {

    console.error(
      "Payment Statistics Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch payment statistics.",
      error: error.message,
    });

  }
};
// =====================================================
// Refund Payment
// =====================================================

exports.refundPayment = async (req, res) => {
  try {

    // Tenant isolation
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const payment = await Payment.findOne({
      _id: req.params.id,
      gym: authGymId,
      isDeleted: false,
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    if (payment.status === "Refunded") {
      return res.status(400).json({
        success: false,
        message: "Payment already refunded.",
      });
    }

    const membership = await Membership.findById(
      payment.membership
    );

    if (!membership) {
      return res.status(404).json({
        success: false,
        message: "Membership not found.",
      });
    }

    // ==========================================
    // Reverse Payment
    // ==========================================

    membership.paidAmount -= payment.totalPaid;

    if (membership.paidAmount < 0) {
      membership.paidAmount = 0;
    }

    membership.balanceAmount =
      membership.totalAmount -
      membership.paidAmount;

    if (membership.balanceAmount < 0) {
      membership.balanceAmount = 0;
    }

    if (membership.balanceAmount === 0) {
      membership.paymentStatus = "Paid";
    } else if (membership.paidAmount > 0) {
      membership.paymentStatus = "Partial";
    } else {
      membership.paymentStatus = "Pending";
    }

    await membership.save();

    payment.status = "Refunded";

    await payment.save();

    return res.status(200).json({
      success: true,
      message: "Payment refunded successfully.",
      payment,
    });

  } catch (error) {

    console.error("Refund Payment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to refund payment.",
      error: error.message,
    });

  }
};

// =====================================================
// Delete Payment (Soft Delete)
// =====================================================

exports.deletePayment = async (req, res) => {
  try {

    // Tenant isolation
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const payment = await Payment.findOne({
      _id: req.params.id,
      gym: authGymId,
      isDeleted: false,
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    const membership = await Membership.findById(
      payment.membership
    );

    if (membership) {

      membership.paidAmount -= payment.totalPaid;

      if (membership.paidAmount < 0) {
        membership.paidAmount = 0;
      }

      membership.balanceAmount =
        membership.totalAmount -
        membership.paidAmount;

      if (membership.balanceAmount < 0) {
        membership.balanceAmount = 0;
      }

      if (membership.balanceAmount === 0) {
        membership.paymentStatus = "Paid";
      } else if (membership.paidAmount > 0) {
        membership.paymentStatus = "Partial";
      } else {
        membership.paymentStatus = "Pending";
      }

      await membership.save();

    }

    payment.isDeleted = true;

    await payment.save();

    return res.status(200).json({
      success: true,
      message: "Payment deleted successfully.",
    });

  } catch (error) {

    console.error("Delete Payment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete payment.",
      error: error.message,
    });

  }
};

