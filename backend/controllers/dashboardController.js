const Member = require("../models/Member");
const Membership = require("../models/Membership");
const Payment = require("../models/Payment");
const Attendance = require("../models/Attendance");
const Workout = require("../models/Workout");
const Diet = require("../models/Diet");
const Progress = require("../models/Progress");

// =====================================================
// Dashboard Summary
// GET /api/dashboard
// =====================================================

exports.getDashboardSummary = async (req, res) => {
  try {
    const trainerId = req.trainer._id;
    const gymId = req.gym._id;

    // Clients - only active clients assigned to this trainer
    const clients = await Client.find({ gym: gymId, trainer: trainerId, isActive: true });

    // Default to the authenticated user's gym for tenant isolation.
    // Only a super-admin explicitly passing ?gym= overrides this.
    const resolvedGym = gym || (req.user && req.user.gym ? req.user.gym._id || req.user.gym : null);

    const filter = {};

    if (resolvedGym) filter.gym = resolvedGym;
    if (branch) filter.branch = branch;

    // Filter by trainer if user role is Trainer
    if (req.user && req.user.role && req.user.role.name === "Trainer") {
      filter.assignedTrainer = req.user._id;
    }

    // =====================================================
    // Dates
    // =====================================================

    const today = new Date();

    const startOfToday = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );

    const endOfToday = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
      23,
      59,
      59
    );

    const todayResult = await Payment.aggregate([
      {
        $match: {
          gym: gymId,
          trainer: trainerId,
          status: "Success",
          createdAt: { $gte: today },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]);

    // Current month's revenue
    const monthStart = new Date(
      today.getFullYear(),
      today.getMonth(),
      1
    );

    // =====================================================
    // Members
    // =====================================================

    const totalMembers = await Member.countDocuments({
      ...filter,
      isDeleted: false,
    });

    const activeMembers = await Membership.countDocuments({
      ...filter,
      status: "Active",
      isDeleted: false,
    });

    const expiredMembers = await Membership.countDocuments({
      ...filter,
      status: "Expired",
      isDeleted: false,
    });

    const pendingMembers = await Membership.countDocuments({
      ...filter,
      status: "Pending",
      isDeleted: false,
    });

    // =====================================================
    // Today's Attendance
    // =====================================================

    const todayAttendance = await Attendance.countDocuments({
      ...filter,
      attendanceDate: {
        $gte: startOfToday,
        $lte: endOfToday,
      },
      isDeleted: false,
    });

    // =====================================================
    // Today's Workouts
    // Workout schema has no dedicated "session date" field
    // (only startDate/endDate range + a weekday enum "day"),
    // so "today" here means workouts created today.
    // =====================================================

    const todayWorkouts = await Workout.countDocuments({
      ...filter,
      createdAt: {
        $gte: startOfToday,
        $lte: endOfToday,
      },
      isDeleted: false,
    });

    // =====================================================
    // Today's Diets
    // Same reasoning as Workouts above - Diet schema has no
    // dedicated "session date" field either.
    // =====================================================

    const todayDiets = await Diet.countDocuments({
      ...filter,
      createdAt: {
        $gte: startOfToday,
        $lte: endOfToday,
      },
      isDeleted: false,
    });

    // =====================================================
    // Progress Entries This Month
    // =====================================================

    const progressThisMonth = await Progress.countDocuments({
      ...filter,
      progressDate: {
        $gte: startOfMonth,
      },
      isDeleted: false,
    });

    // =====================================================
    // Expiring Soon (memberships expiring in next 7 days)
    // =====================================================

    const sevenDaysLater = new Date(today);
    sevenDaysLater.setDate(today.getDate() + 7);
    const memberFilter = { ...filter };
    // membership filter uses 'gym' same as member filter
    const expiringSoon = await Membership.countDocuments({
      gym: filter.gym,
      status: "Active",
      endDate: { $gte: today, $lte: sevenDaysLater },
      isDeleted: false,
    });

    // =====================================================
    // Today's Collection
    // =====================================================

    const todayCollectionResult = await Payment.aggregate([
      {
        $match: {
          gym: gymId,
          trainer: trainerId,
          status: "Success",
          createdAt: { $gte: monthStart },
        },
      },
      {
        $group: {
          _id: null,
          total: {
            $sum: "$amount",
          },
        },
      },
    ]);

    // =====================================================
    // Monthly Revenue
    // =====================================================

    const monthlyRevenueResult = await Payment.aggregate([
      {
        $match: {
          ...filter,
          isDeleted: false,
          paymentStatus: "Paid",
          paymentDate: {
            $gte: startOfMonth,
          },
        },
      },
      {
        $group: {
          _id: null,
          total: {
            $sum: "$amount",
          },
        },
      },
    ]);

    // =====================================================
    // Total Revenue
    // =====================================================

    const totalRevenueResult = await Payment.aggregate([
      {
        $match: {
          gym: gymId,
          trainer: trainerId,
          status: "Success",
        },
      },
      {
        $group: {
          _id: null,
          total: {
            $sum: "$amount",
          },
        },
      },
    ]);

    // =====================================================
    // Pending Payments
    // =====================================================

    const pendingPaymentsResult = await Payment.aggregate([
      {
        $match: {
          ...filter,
          isDeleted: false,
          paymentStatus: "Pending",
        },
      },
      {
        $group: {
          _id: null,
          total: {
            $sum: "$balanceAmount",
          },
        },
      },
    ]);

    // =====================================================
    // Total Transactions
    // =====================================================

    const totalTransactions = await Payment.countDocuments({
      gym: gymId,
      trainer: trainerId,
      status: "Success",
    });

    // =====================================================
    // Response
    // =====================================================

    // Flat fields for the mobile trainer app
    const trainerName = req.user
      ? (req.user.fullName || `${req.user.firstName || ""} ${req.user.lastName || ""}`.trim() || "Trainer")
      : "Trainer";

    return res.status(200).json({

      success: true,

      // Flat fields consumed by the mobile trainer app
      trainerName,
      totalClients: totalMembers,
      activeMembers,
      expiredMembers,
      expiringSoon,
      totalTransactions,
      todayCollection: todayCollectionResult[0]?.total || 0,
      monthlyRevenue: monthlyRevenueResult[0]?.total || 0,
      totalRevenue: totalRevenueResult[0]?.total || 0,
      pendingBalance: pendingPaymentsResult[0]?.total || 0,

      // Nested structure for the gymadmin web app
      data: {

        members: {

          total: totalMembers,

          active: activeMembers,

          expired: expiredMembers,

          pending: pendingMembers,

        },

        attendance: {

          today: todayAttendance,

        },

        workouts: {

          today: todayWorkouts,

        },

        diets: {

          today: todayDiets,

        },

        progress: {

          thisMonth: progressThisMonth,

        },

        payments: {

          todayCollection:
            todayCollectionResult[0]?.total || 0,

          monthlyRevenue:
            monthlyRevenueResult[0]?.total || 0,

          totalRevenue:
            totalRevenueResult[0]?.total || 0,

          pendingAmount:
            pendingPaymentsResult[0]?.total || 0,

          totalTransactions,

        },

      },

    });

  } catch (err) {
    res.status(500).json({
      message: err.message,
    });

  }
};

exports.getDashboard = exports.getDashboardSummary;
// =====================================================
// Revenue Chart
// GET /api/dashboard/revenue
// =====================================================

exports.getRevenueChart = async (req, res) => {
  try {
    const { gym, branch, year = new Date().getFullYear() } = req.query;

    const resolvedGym = gym || (req.user && req.user.gym ? req.user.gym._id || req.user.gym : null);

    const filter = {
      paymentStatus: "Paid",
      isDeleted: false,
    };

    if (resolvedGym) filter.gym = resolvedGym;
    if (branch) filter.branch = branch;

    // Filter by trainer if user role is Trainer
    if (req.user && req.user.role && req.user.role.name === "Trainer") {
      filter.assignedTrainer = req.user._id;
    }

    const startDate = new Date(year, 0, 1);
    const endDate = new Date(Number(year) + 1, 0, 1);

    filter.paymentDate = {
      $gte: startDate,
      $lt: endDate,
    };

    const revenue = await Payment.aggregate([
      {
        $match: filter,
      },
      {
        $group: {
          _id: {
            month: { $month: "$paymentDate" },
          },
          revenue: {
            $sum: "$amount",
          },
        },
      },
      {
        $sort: {
          "_id.month": 1,
        },
      },
    ]);

    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const chart = months.map((month, index) => {
      const found = revenue.find(
        (r) => r._id.month === index + 1
      );

      return {
        month,
        revenue: found ? found.revenue : 0,
      };
    });

    return res.status(200).json({
      success: true,
      data: chart,
    });

  } catch (error) {

    console.error("Revenue Chart Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

// =====================================================
// Member Growth Chart
// GET /api/dashboard/member-growth
// =====================================================

exports.getMemberGrowthChart = async (req, res) => {
  try {

    const { gym, branch, year = new Date().getFullYear() } = req.query;

    const resolvedGym = gym || (req.user && req.user.gym ? req.user.gym._id || req.user.gym : null);

    const filter = {
      isDeleted: false,
    };

    if (resolvedGym) filter.gym = resolvedGym;
    if (branch) filter.branch = branch;

    // Filter by trainer if user role is Trainer
    if (req.user && req.user.role && req.user.role.name === "Trainer") {
      filter.assignedTrainer = req.user._id;
    }

    filter.createdAt = {
      $gte: new Date(year, 0, 1),
      $lt: new Date(Number(year) + 1, 0, 1),
    };

    const growth = await Member.aggregate([
      {
        $match: filter,
      },
      {
        $group: {
          _id: {
            month: {
              $month: "$createdAt",
            },
          },
          members: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          "_id.month": 1,
        },
      },
    ]);

    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const chart = months.map((month, index) => {

      const found = growth.find(
        (g) => g._id.month === index + 1
      );

      return {
        month,
        members: found ? found.members : 0,
      };

    });

    return res.status(200).json({

      success: true,

      data: chart,

    });

  } catch (error) {

    console.error("Member Growth Error:", error);

    return res.status(500).json({

      success: false,

      message: error.message,

    });

  }
};
// =====================================================
// Attendance Chart
// GET /api/dashboard/attendance
// Last 7 Days Attendance
// =====================================================

exports.getAttendanceChart = async (req, res) => {
  try {

    const { gym, branch } = req.query;

    const resolvedGym = gym || (req.user && req.user.gym ? req.user.gym._id || req.user.gym : null);

    const filter = {
      isDeleted: false,
    };

    if (resolvedGym) filter.gym = resolvedGym;

    if (branch) filter.branch = branch;

    // Filter by trainer if user role is Trainer
    if (req.user && req.user.role && req.user.role.name === "Trainer") {
      filter.assignedTrainer = req.user._id;
    }

    const today = new Date();

    const last7Days = [];

    for (let i = 6; i >= 0; i--) {

      const start = new Date(today);

      start.setDate(today.getDate() - i);

      start.setHours(0, 0, 0, 0);

      const end = new Date(start);

      end.setHours(23, 59, 59, 999);

      const count = await Attendance.countDocuments({
        ...filter,
        attendanceDate: {
          $gte: start,
          $lte: end,
        },
      });

      last7Days.push({
        date: start.toISOString().split("T")[0],
        attendance: count,
      });
    }

    return res.status(200).json({
      success: true,
      data: last7Days,
    });

  } catch (error) {

    console.error("Attendance Chart Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

// =====================================================
// Membership Distribution
// GET /api/dashboard/membership-distribution
// =====================================================

exports.getMembershipDistribution = async (req, res) => {

  try {

    const { gym, branch } = req.query;

    const resolvedGym = gym || (req.user && req.user.gym ? req.user.gym._id || req.user.gym : null);

    const filter = {
      isDeleted: false,
    };

    if (resolvedGym) filter.gym = resolvedGym;

    if (branch) filter.branch = branch;

    // Filter by trainer if user role is Trainer
    if (req.user && req.user.role && req.user.role.name === "Trainer") {
      filter.assignedTrainer = req.user._id;
    }

    const distribution = await Membership.aggregate([

      {
        $match: filter,
      },

      {
        $lookup: {
          from: "membershipplans",
          localField: "membershipPlan",
          foreignField: "_id",
          as: "plan",
        },
      },

      {
        $unwind: "$plan",
      },

      {
        $group: {

          _id: "$plan.planName",

          totalMembers: {
            $sum: 1,
          },

        },
      },

      {
        $sort: {
          totalMembers: -1,
        },
      },

    ]);

    return res.status(200).json({

      success: true,

      data: distribution,

    });

  } catch (error) {

    console.error("Membership Distribution Error:", error);

    return res.status(500).json({

      success: false,

      message: error.message,

    });

  }

};
// =====================================================
// Recent Members
// GET /api/dashboard/recent-members
// =====================================================

exports.getRecentMembers = async (req, res) => {
  try {

    const { gym, branch, limit = 10 } = req.query;

    const resolvedGym = gym || (req.user && req.user.gym ? req.user.gym._id || req.user.gym : null);

    const filter = {
      isDeleted: false,
    };

    if (resolvedGym) filter.gym = resolvedGym;

    if (branch) filter.branch = branch;

    // Filter by trainer if user role is Trainer
    if (req.user && req.user.role && req.user.role.name === "Trainer") {
      filter.assignedTrainer = req.user._id;
    }

    const members = await Member.find(filter)
      .populate("branch", "branchName")
      .sort({
        createdAt: -1,
      })
      .limit(parseInt(limit));

    return res.status(200).json({
      success: true,
      count: members.length,
      data: members,
    });

  } catch (error) {

    console.error("Recent Members Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

// =====================================================
// Recent Payments
// GET /api/dashboard/recent-payments
// =====================================================

exports.getRecentPayments = async (req, res) => {
  try {

    const { gym, branch, limit = 10 } = req.query;

    const resolvedGym = gym || (req.user && req.user.gym ? req.user.gym._id || req.user.gym : null);

    const filter = {
      isDeleted: false,
    };

    if (resolvedGym) filter.gym = resolvedGym;

    if (branch) filter.branch = branch;

    // Filter by trainer if user role is Trainer
    if (req.user && req.user.role && req.user.role.name === "Trainer") {
      filter.assignedTrainer = req.user._id;
    }

    const payments = await Payment.find(filter)
      .populate("member", "memberCode firstName lastName")
      .populate("membership", "membershipNumber")
      .sort({
        paymentDate: -1,
      })
      .limit(parseInt(limit));

    return res.status(200).json({

      success: true,

      count: payments.length,

      data: payments,

    });

  } catch (error) {

    console.error("Recent Payments Error:", error);

    return res.status(500).json({

      success: false,

      message: error.message,

    });

  }
};

// =====================================================
// Recent Attendance
// GET /api/dashboard/recent-attendance
// =====================================================

exports.getRecentAttendance = async (req, res) => {

  try {

    const { gym, branch, limit = 10 } = req.query;

    const resolvedGym = gym || (req.user && req.user.gym ? req.user.gym._id || req.user.gym : null);

    const filter = {
      isDeleted: false,
    };

    if (resolvedGym) filter.gym = resolvedGym;

    if (branch) filter.branch = branch;

    // Filter by trainer if user role is Trainer
    if (req.user && req.user.role && req.user.role.name === "Trainer") {
      filter.assignedTrainer = req.user._id;
    }

    const attendance = await Attendance.find(filter)
      .populate("member", "memberCode firstName lastName")
      .sort({
        attendanceDate: -1,
      })
      .limit(parseInt(limit));

    return res.status(200).json({

      success: true,

      count: attendance.length,

      data: attendance,

    });

  } catch (error) {

    console.error("Recent Attendance Error:", error);

    return res.status(500).json({

      success: false,

      message: error.message,

    });

  }

};