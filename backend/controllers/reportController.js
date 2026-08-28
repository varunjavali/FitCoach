const Member = require("../models/Member");
const Membership = require("../models/Membership");
const Payment = require("../models/Payment");
const Attendance = require("../models/Attendance");
const Workout = require("../models/Workout");
const Diet = require("../models/Diet");
const Progress = require("../models/Progress");

// =====================================================
// Revenue Report
// GET /api/reports/revenue
// =====================================================

exports.getRevenueReport = async (req, res) => {
  try {
    const {
      gym,
      branch,
      startDate,
      endDate,
      paymentMethod,
    } = req.query;

    const filter = {
      isDeleted: false,
      paymentStatus: "Paid",
    };

    if (gym) filter.gym = gym;

    if (branch) filter.branch = branch;

    if (paymentMethod) {
      filter.paymentMethod = paymentMethod;
    }

    if (startDate || endDate) {
      filter.paymentDate = {};

      if (startDate) {
        filter.paymentDate.$gte = new Date(startDate);
      }

      if (endDate) {
        filter.paymentDate.$lte = new Date(endDate);
      }
    }

    const payments = await Payment.find(filter)
      .populate(
        "member",
        "memberId firstName lastName mobile"
      )
      .populate(
        "membership",
        "membershipNumber"
      )
      .sort({
        paymentDate: -1,
      });

    // ==========================================
    // Revenue Summary
    // ==========================================

    const totalRevenue = payments.reduce(
      (sum, payment) => sum + payment.amount,
      0
    );

    const cashRevenue = payments
      .filter((p) => p.paymentMethod === "Cash")
      .reduce((sum, p) => sum + p.amount, 0);

    const upiRevenue = payments
      .filter((p) => p.paymentMethod === "UPI")
      .reduce((sum, p) => sum + p.amount, 0);

    const cardRevenue = payments
      .filter((p) => p.paymentMethod === "Card")
      .reduce((sum, p) => sum + p.amount, 0);

    const bankRevenue = payments
      .filter(
        (p) =>
          p.paymentMethod === "Bank Transfer"
      )
      .reduce((sum, p) => sum + p.amount, 0);

    const totalTransactions =
      payments.length;

    // ==========================================
    // Response
    // ==========================================

    return res.status(200).json({

      success: true,

      summary: {

        totalRevenue,

        cashRevenue,

        upiRevenue,

        cardRevenue,

        bankTransferRevenue:
          bankRevenue,

        totalTransactions,

      },

      data: payments,

    });

  } catch (error) {

    console.error(
      "Revenue Report Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message: error.message,

    });

  }
};
// =====================================================
// Payment Report
// GET /api/reports/payments
// =====================================================

exports.getPaymentReport = async (req, res) => {
    try {
  
      const {
        gym,
        branch,
        member,
        paymentStatus,
        paymentMethod,
        startDate,
        endDate,
        page = 1,
        limit = 20,
      } = req.query;
  
      const filter = {
        isDeleted: false,
      };
  
      if (gym) filter.gym = gym;
  
      if (branch) filter.branch = branch;
  
      if (member) filter.member = member;
  
      if (paymentStatus)
        filter.paymentStatus = paymentStatus;
  
      if (paymentMethod)
        filter.paymentMethod = paymentMethod;
  
      if (startDate || endDate) {
  
        filter.paymentDate = {};
  
        if (startDate)
          filter.paymentDate.$gte = new Date(startDate);
  
        if (endDate)
          filter.paymentDate.$lte = new Date(endDate);
  
      }
  
      const totalRecords =
        await Payment.countDocuments(filter);
  
      const payments = await Payment.find(filter)
        .populate(
          "member",
          "memberId firstName lastName mobile"
        )
        .populate(
          "membership",
          "membershipNumber"
        )
        .populate(
          "createdBy",
          "firstName lastName"
        )
        .sort({
          paymentDate: -1,
        })
        .skip((page - 1) * limit)
        .limit(Number(limit));
  
      return res.status(200).json({
  
        success: true,
  
        totalRecords,
  
        currentPage: Number(page),
  
        totalPages: Math.ceil(
          totalRecords / limit
        ),
  
        count: payments.length,
  
        data: payments,
  
      });
  
    } catch (error) {
  
      console.error(
        "Payment Report Error:",
        error
      );
  
      return res.status(500).json({
  
        success: false,
  
        message: error.message,
  
      });
  
    }
  };
  
  // =====================================================
  // Attendance Report
  // GET /api/reports/attendance
  // =====================================================
  
  exports.getAttendanceReport = async (
    req,
    res
  ) => {
  
    try {
  
      const {
        gym,
        branch,
        member,
        status,
        startDate,
        endDate,
        page = 1,
        limit = 20,
      } = req.query;
  
      const filter = {
        isDeleted: false,
      };
  
      if (gym) filter.gym = gym;
  
      if (branch) filter.branch = branch;
  
      if (member) filter.member = member;
  
      if (status) filter.status = status;
  
      if (startDate || endDate) {
  
        filter.attendanceDate = {};
  
        if (startDate)
          filter.attendanceDate.$gte =
            new Date(startDate);
  
        if (endDate)
          filter.attendanceDate.$lte =
            new Date(endDate);
  
      }
  
      const totalRecords =
        await Attendance.countDocuments(filter);
  
      const attendance =
        await Attendance.find(filter)
          .populate(
            "member",
            "memberId firstName lastName mobile"
          )
          .populate(
            "trainer",
            "firstName lastName"
          )
          .sort({
            attendanceDate: -1,
          })
          .skip((page - 1) * limit)
          .limit(Number(limit));
  
      const presentCount =
        await Attendance.countDocuments({
          ...filter,
          status: "Present",
        });
  
      const absentCount =
        await Attendance.countDocuments({
          ...filter,
          status: "Absent",
        });
  
      const lateCount =
        await Attendance.countDocuments({
          ...filter,
          status: "Late",
        });
  
      return res.status(200).json({
  
        success: true,
  
        summary: {
  
          totalAttendance:
            totalRecords,
  
          present: presentCount,
  
          absent: absentCount,
  
          late: lateCount,
  
        },
  
        currentPage: Number(page),
  
        totalPages: Math.ceil(
          totalRecords / limit
        ),
  
        count: attendance.length,
  
        data: attendance,
  
      });
  
    } catch (error) {
  
      console.error(
        "Attendance Report Error:",
        error
      );
  
      return res.status(500).json({
  
        success: false,
  
        message: error.message,
  
      });
  
    }
  
  };
  // =====================================================
// Membership Report
// GET /api/reports/memberships
// =====================================================

exports.getMembershipReport = async (req, res) => {
    try {
  
      const {
        gym,
        branch,
        member,
        status,
        startDate,
        endDate,
        page = 1,
        limit = 20,
      } = req.query;
  
      const filter = {
        isDeleted: false,
      };
  
      if (gym) filter.gym = gym;
  
      if (branch) filter.branch = branch;
  
      if (member) filter.member = member;
  
      if (status) filter.status = status;
  
      if (startDate || endDate) {
  
        filter.startDate = {};
  
        if (startDate)
          filter.startDate.$gte = new Date(startDate);
  
        if (endDate)
          filter.startDate.$lte = new Date(endDate);
  
      }
  
      const totalRecords =
        await Membership.countDocuments(filter);
  
      const memberships = await Membership.find(filter)
        .populate(
          "member",
          "memberId firstName lastName mobile"
        )
        .populate(
          "membershipPlan",
          "planName duration price"
        )
        .populate(
          "trainer",
          "firstName lastName"
        )
        .sort({
          createdAt: -1,
        })
        .skip((page - 1) * limit)
        .limit(Number(limit));
  
      const active =
        await Membership.countDocuments({
          ...filter,
          status: "Active",
        });
  
      const expired =
        await Membership.countDocuments({
          ...filter,
          status: "Expired",
        });
  
      const pending =
        await Membership.countDocuments({
          ...filter,
          status: "Pending",
        });
  
      const cancelled =
        await Membership.countDocuments({
          ...filter,
          status: "Cancelled",
        });
  
      const today = new Date();
  
      const next7Days = new Date();
  
      next7Days.setDate(today.getDate() + 7);
  
      const expiringSoon =
        await Membership.countDocuments({
  
          ...filter,
  
          status: "Active",
  
          endDate: {
            $gte: today,
            $lte: next7Days,
          },
  
        });
  
      return res.status(200).json({
  
        success: true,
  
        summary: {
  
          totalMemberships:
            totalRecords,
  
          active,
  
          expired,
  
          pending,
  
          cancelled,
  
          expiringSoon,
  
        },
  
        currentPage: Number(page),
  
        totalPages: Math.ceil(
          totalRecords / limit
        ),
  
        count: memberships.length,
  
        data: memberships,
  
      });
  
    } catch (error) {
  
      console.error(
        "Membership Report Error:",
        error
      );
  
      return res.status(500).json({
  
        success: false,
  
        message: error.message,
  
      });
  
    }
  
  };
  
  // =====================================================
  // Workout Report
  // GET /api/reports/workouts
  // =====================================================
  
  exports.getWorkoutReport = async (req, res) => {
  
    try {
  
      const {
        gym,
        branch,
        member,
        trainer,
        status,
        startDate,
        endDate,
        page = 1,
        limit = 20,
      } = req.query;
  
      const filter = {
        isDeleted: false,
      };
  
      if (gym) filter.gym = gym;
  
      if (branch) filter.branch = branch;
  
      if (member) filter.member = member;
  
      if (trainer) filter.trainer = trainer;
  
      if (status) filter.status = status;
  
      if (startDate || endDate) {
  
        filter.startDate = {};
  
        if (startDate)
          filter.startDate.$gte = new Date(startDate);
  
        if (endDate)
          filter.startDate.$lte = new Date(endDate);
  
      }
  
      const totalRecords =
        await Workout.countDocuments(filter);
  
      const workouts =
        await Workout.find(filter)
          .populate(
            "member",
            "memberId firstName lastName"
          )
          .populate(
            "trainer",
            "firstName lastName"
          )
          .populate(
            "membership",
            "membershipNumber"
          )
          .sort({
            createdAt: -1,
          })
          .skip((page - 1) * limit)
          .limit(Number(limit));
  
      const active =
        await Workout.countDocuments({
          ...filter,
          status: "Active",
        });
  
      const completed =
        await Workout.countDocuments({
          ...filter,
          status: "Completed",
        });
  
      const cancelled =
        await Workout.countDocuments({
          ...filter,
          status: "Cancelled",
        });
  
      const totalExercises = workouts.reduce(
        (sum, workout) =>
          sum +
          (workout.exercises
            ? workout.exercises.length
            : 0),
        0
      );
  
      const averageExercises =
        workouts.length > 0
          ? (
              totalExercises /
              workouts.length
            ).toFixed(2)
          : 0;
  
      return res.status(200).json({
  
        success: true,
  
        summary: {
  
          totalWorkouts:
            totalRecords,
  
          active,
  
          completed,
  
          cancelled,
  
          totalExercises,
  
          averageExercises,
  
        },
  
        currentPage: Number(page),
  
        totalPages: Math.ceil(
          totalRecords / limit
        ),
  
        count: workouts.length,
  
        data: workouts,
  
      });
  
    } catch (error) {
  
      console.error(
        "Workout Report Error:",
        error
      );
  
      return res.status(500).json({
  
        success: false,
  
        message: error.message,
  
      });
  
    }
  
  };
  // =====================================================
// Diet Report
// GET /api/reports/diets
// =====================================================

exports.getDietReport = async (req, res) => {
    try {
      const {
        gym,
        branch,
        member,
        trainer,
        status,
        startDate,
        endDate,
        page = 1,
        limit = 20,
      } = req.query;
  
      const filter = {
        isDeleted: false,
      };
  
      if (gym) filter.gym = gym;
      if (branch) filter.branch = branch;
      if (member) filter.member = member;
      if (trainer) filter.trainer = trainer;
      if (status) filter.status = status;
  
      if (startDate || endDate) {
        filter.startDate = {};
  
        if (startDate)
          filter.startDate.$gte = new Date(startDate);
  
        if (endDate)
          filter.startDate.$lte = new Date(endDate);
      }
  
      const totalRecords = await Diet.countDocuments(filter);
  
      const diets = await Diet.find(filter)
        .populate(
          "member",
          "memberId firstName lastName"
        )
        .populate(
          "trainer",
          "firstName lastName"
        )
        .populate(
          "membership",
          "membershipNumber"
        )
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit));
  
      const active = await Diet.countDocuments({
        ...filter,
        status: "Active",
      });
  
      const completed =
        await Diet.countDocuments({
          ...filter,
          status: "Completed",
        });
  
      const cancelled =
        await Diet.countDocuments({
          ...filter,
          status: "Cancelled",
        });
  
      const totalCalories = diets.reduce(
        (sum, d) => sum + (d.totalCalories || 0),
        0
      );
  
      const totalProtein = diets.reduce(
        (sum, d) => sum + (d.protein || 0),
        0
      );
  
      const totalCarbs = diets.reduce(
        (sum, d) => sum + (d.carbs || 0),
        0
      );
  
      const totalFat = diets.reduce(
        (sum, d) => sum + (d.fat || 0),
        0
      );
  
      return res.status(200).json({
        success: true,
  
        summary: {
          totalDiets: totalRecords,
          active,
          completed,
          cancelled,
          totalCalories,
          totalProtein,
          totalCarbs,
          totalFat,
        },
  
        currentPage: Number(page),
  
        totalPages: Math.ceil(
          totalRecords / limit
        ),
  
        count: diets.length,
  
        data: diets,
      });
  
    } catch (error) {
  
      console.error(
        "Diet Report Error:",
        error
      );
  
      return res.status(500).json({
        success: false,
        message: error.message,
      });
  
    }
  };
  
  // =====================================================
  // Progress Report
  // GET /api/reports/progress
  // =====================================================
  
  exports.getProgressReport = async (req, res) => {
  
    try {
  
      const {
        gym,
        branch,
        member,
        trainer,
        startDate,
        endDate,
        page = 1,
        limit = 20,
      } = req.query;
  
      const filter = {
        isDeleted: false,
      };
  
      if (gym) filter.gym = gym;
      if (branch) filter.branch = branch;
      if (member) filter.member = member;
      if (trainer) filter.trainer = trainer;
  
      if (startDate || endDate) {
  
        filter.progressDate = {};
  
        if (startDate)
          filter.progressDate.$gte =
            new Date(startDate);
  
        if (endDate)
          filter.progressDate.$lte =
            new Date(endDate);
  
      }
  
      const totalRecords =
        await Progress.countDocuments(filter);
  
      const progress =
        await Progress.find(filter)
          .populate(
            "member",
            "memberId firstName lastName"
          )
          .populate(
            "trainer",
            "firstName lastName"
          )
          .sort({
            progressDate: -1,
          })
          .skip((page - 1) * limit)
          .limit(Number(limit));
  
      const averageWeight =
        progress.length > 0
          ? (
              progress.reduce(
                (sum, p) =>
                  sum + (p.weight || 0),
                0
              ) / progress.length
            ).toFixed(2)
          : 0;
  
      const averageBodyFat =
        progress.length > 0
          ? (
              progress.reduce(
                (sum, p) =>
                  sum + (p.bodyFat || 0),
                0
              ) / progress.length
            ).toFixed(2)
          : 0;
  
          const averageBMI =
          progress.length > 0
            ? (
                progress.reduce((sum, p) => {
        
                  if (!p.height || !p.weight) return sum;
        
                  const bmi =
                    p.weight /
                    Math.pow(p.height / 100, 2);
        
                  return sum + bmi;
        
                }, 0) / progress.length
              ).toFixed(2)
            : 0;
  
      return res.status(200).json({
  
        success: true,
  
        summary: {
  
          totalRecords,
  
          averageWeight,
  
          averageBodyFat,
  
          averageBMI,
  
        },
  
        currentPage: Number(page),
  
        totalPages: Math.ceil(
          totalRecords / limit
        ),
  
        count: progress.length,
  
        data: progress,
  
      });
  
    } catch (error) {
  
      console.error(
        "Progress Report Error:",
        error
      );
  
      return res.status(500).json({
  
        success: false,
  
        message: error.message,
  
      });
  
    }
  
  };