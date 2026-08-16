const Gym = require("../models/Gym");
const ErpPayment = require("../models/ErpPayment");
const GymSubscription = require("../models/GymSubscription");
const SupportTicket = require("../models/SupportTicket");

// Get Reports Analytics (Revenue, Gym Growth, Subscription Report, Storage Report, Top Paying Gyms, Expired Plans)
exports.getReports = async (req, res) => {
  try {
    // 1. Monthly Revenue Breakdown
    const monthlyRevenue = await ErpPayment.aggregate([
      { $match: { status: "Success" } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          revenue: { $sum: "$amount" },
          transactions: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // 2. Gym Growth Breakdown
    const gymGrowth = await Gym.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          gymsAdded: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // 3. Subscription Status Summary
    const subscriptionSummary = await GymSubscription.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    // 4. Top Paying Gyms
    const topPayingGyms = await ErpPayment.aggregate([
      { $match: { status: "Success" } },
      { $group: { _id: "$gym", totalPaid: { $sum: "$amount" } } },
      { $sort: { totalPaid: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "gyms",
          localField: "_id",
          foreignField: "_id",
          as: "gymInfo",
        },
      },
      { $unwind: "$gymInfo" },
      {
        $project: {
          gymName: "$gymInfo.gymName",
          ownerName: "$gymInfo.ownerName",
          email: "$gymInfo.email",
          totalPaid: 1,
        },
      },
    ]);

    // 5. Expired Plans
    const expiredPlans = await GymSubscription.find({ status: "Expired" })
      .populate("gym", "gymName ownerName email phone")
      .populate("plan", "name price");

    // 6. Support Tickets Report
    const supportReport = await SupportTicket.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      data: {
        monthlyRevenue,
        gymGrowth,
        subscriptionSummary,
        topPayingGyms,
        expiredPlans,
        supportReport,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
