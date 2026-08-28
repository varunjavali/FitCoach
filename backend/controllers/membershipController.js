const Membership = require("../models/Membership");
const MembershipPlan = require("../models/MembershipPlan");
const Member = require("../models/Member");
const Gym = require("../models/Gym");
const Branch = require("../models/Branch");
const User = require("../models/User");

async function generateReceiptNo() {
  const count = await Payment.countDocuments();
  const date = new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `RCPT-${y}${m}${d}-${String(count + 1).padStart(4, "0")}`;
}

// ------------------------------------------------------
// Renew Membership (Gym Admin)
// ------------------------------------------------------
exports.renewMembership = async (req, res) => {
  try {
    const { clientId } = req.params;
    const {
      badge,
      durationMonths,
      totalFees,
      amountPaid,
      paymentMethod,
      remarks,
    } = req.body;

    if (!durationMonths || Number(durationMonths) <= 0) {
      return res.status(400).json({
        message: "Valid duration (in months) is required.",
      });
    }

    const client = await Client.findOne({
      _id: clientId,
      gym: req.gym._id,
    });

    if (!client) {
      return res.status(404).json({
        message: "Client not found in your gym.",
      });
    }

    // Expire previous active memberships
    await Membership.updateMany(
      {
        client: clientId,
        gym: req.gym._id,
        status: "Active",
      },
      {
        $set: {
          status: "Expired",
        },
      }
    );

    const fees = Number(totalFees) !== undefined && !isNaN(Number(totalFees)) ? Number(totalFees) : (client.totalFees || 0);
    const paid = Number(amountPaid) || 0;
    const balanceDue = Math.max(fees - paid, 0);

    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + Number(durationMonths));

    // Create Membership
    const membership = await Membership.create({
      gym: req.gym._id,
      trainer: client.trainer,
      client: client._id,
      badge: badge || client.membershipBadge || "Standard",
      durationMonths: Number(durationMonths),
      startDate,
      endDate,
      totalFees: fees,
      amountPaid: paid,
      balanceDue,
      remarks: remarks || "",
      status: "Active",
    });

    // Create Payment if amount paid > 0
    if (paid > 0) {
      const receiptNo = await generateReceiptNo();
      await Payment.create({
        gym: req.gym._id,
        trainer: client.trainer,
        client: client._id,
        receiptNo,
        amount: paid,
        paymentMethod: paymentMethod || "Cash",
        paymentType: "Renewal",
        status: "Success",
        remarks: remarks || "Membership Renewal",
      });
    }

    // Update Client
    client.membershipBadge = badge || client.membershipBadge || "Standard";
    client.membershipDuration = Number(durationMonths);
    client.membershipStatus = "Active";
    client.membershipStartDate = startDate;
    client.membershipEndDate = endDate;
    client.totalFees = fees;
    client.amountPaid = (client.amountPaid || 0) + paid;
    client.balanceDue = balanceDue;

    await client.save();

    return res.status(200).json({
      success: true,
      message: "Membership renewed successfully.",
      membership,
      client,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ------------------------------------------------------
// Membership History (Gym Admin)
// ------------------------------------------------------
exports.getMembershipHistory = async (req, res) => {
  try {
    const client = await Client.findOne({
      _id: req.params.clientId,
      gym: req.gym._id,
    });

    if (!client) {
      return res.status(404).json({
        message: "Client not found in your gym.",
      });
    }

    const memberships = await Membership.find({
      gym: req.gym._id,
      client: req.params.clientId,
    }).sort({
      createdAt: -1,
    });

    res.json(memberships);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ------------------------------------------------------
// Current Membership (Gym Admin)
// ------------------------------------------------------
exports.getCurrentMembership = async (req, res) => {
  try {
    const client = await Client.findOne({
      _id: req.params.clientId,
      gym: req.gym._id,
    });

    if (!client) {
      return res.status(404).json({
        message: "Client not found in your gym.",
      });
    }

    const membership = await Membership.findOne({
      gym: req.gym._id,
      client: req.params.clientId,
      status: "Active",
    });

    if (!membership) {
      return res.status(404).json({
        message: "No active membership found",
      });
    }

    res.json(membership);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ------------------------------------------------------
// Cancel Membership (Gym Admin)
// ------------------------------------------------------
exports.cancelMembership = async (req, res) => {
  try {
    const membership = await Membership.findOne({
      _id: req.params.membershipId,
      gym: req.gym._id,
    });

    if (!membership) {
      return res.status(404).json({
        message: "Membership not found",
      });
    }

    membership.status = "Cancelled";
    await membership.save();

    await Client.findOneAndUpdate(
      { _id: membership.client, gym: req.gym._id },
      { membershipStatus: "Cancelled" }
    );

    res.json({
      message: "Membership cancelled successfully",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};