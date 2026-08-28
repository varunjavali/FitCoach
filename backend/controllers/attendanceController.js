const Attendance = require("../models/Attendance");
const Member = require("../models/Member");
const Membership = require("../models/Membership");

// =====================================================
// Member Check In
// =====================================================

exports.checkIn = async (req, res) => {
  try {
    let {
      gym,
      branch,
      branchId,
      member,
      memberId,
      membership,
      trainer,
      entryMethod,
      notes,
    } = req.body;

    gym = gym || req.user?.gym;
    branch = branch || branchId || req.user?.branch;
    member = member || memberId;

    if (!gym || !member) {
      return res.status(400).json({
        success: false,
        message: "Gym and member are required.",
      });
    }

    const memberData = await Member.findOne({
      _id: member,
      gym,
      isDeleted: false,
    });

    if (!memberData) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    let membershipData = null;
    if (membership) {
      membershipData = await Membership.findOne({
        _id: membership,
        gym,
        isDeleted: false,
      });
    } else {
      membershipData = await Membership.findOne({
        member: memberData._id,
        gym,
        isDeleted: false,
      }).sort({ createdAt: -1 });
    }

    if (membershipData && membershipData.status !== "Active") {
      return res.status(400).json({
        success: false,
        message:
          "Member does not have an active membership.",
      });
    }

    // =====================================================
    // Today's Attendance Check
    // =====================================================

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // Tenant isolation: daily duplicate check is explicitly gym-scoped (§7).
    const existingAttendance =
      await Attendance.findOne({
        member,
        gym,
        attendanceDate: {
          $gte: startOfDay,
          $lte: endOfDay,
        },
        isDeleted: false,
      });

    if (existingAttendance) {
      return res.status(400).json({
        success: false,
        message:
          "Member has already checked in today.",
      });
    }

    // =====================================================
    // Create Attendance
    // =====================================================

    const attendance =
      new Attendance({
        gym,
        branch,
        member,
        membership,
        trainer,

        attendanceDate: new Date(),
        checkInTime: new Date(),

        entryMethod:
          entryMethod || "Manual",

        notes,

        createdBy: req.user._id,
      });

    await attendance.save();

    // =====================================================
    // Response
    // =====================================================

    const savedAttendance =
      await Attendance.findById(
        attendance._id
      )
        .populate(
          "member",
          "memberId firstName lastName phone"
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
          "createdBy",
          "firstName lastName"
        );

    return res.status(201).json({
      success: true,
      message:
        "Member checked in successfully.",
      attendance: savedAttendance,
    });

  } catch (error) {

    console.error(
      "Attendance Check In Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to check in member.",
      error: error.message,
    });

  }
};

// =====================================================
// Get All Attendances
// =====================================================

exports.getAttendances = async (
  req,
  res
) => {
  try {

    const page =
      parseInt(req.query.page) || 1;

    const limit =
      parseInt(req.query.limit) || 10;

    const skip =
      (page - 1) * limit;

    // Tenant isolation: never trust a client-supplied Gym ID over authenticated context (§7).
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

    // Branch Filter

    if (req.query.branch) {
      filter.branch = req.query.branch;
    }

    // Member Filter

    if (req.query.member) {
      filter.member = req.query.member;
    }

    // Status Filter

    if (req.query.status) {
      filter.status =
        req.query.status;
    }

    // Entry Method

    if (req.query.entryMethod) {
      filter.entryMethod =
        req.query.entryMethod;
    }
    // =====================================================
    // Date Filter
    // =====================================================

    if (
      req.query.fromDate &&
      req.query.toDate
    ) {
      filter.attendanceDate = {
        $gte: new Date(req.query.fromDate),
        $lte: new Date(req.query.toDate),
      };
    }

    // =====================================================
    // Fetch Attendances
    // =====================================================

    const attendances = await Attendance.find(filter)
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
        "createdBy",
        "firstName lastName"
      )
      .sort({
        attendanceDate: -1,
        checkInTime: -1,
      })
      .skip(skip)
      .limit(limit);

    const total =
      await Attendance.countDocuments(filter);

    return res.status(200).json({
      success: true,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      data: attendances,
      attendances,
    });

  } catch (error) {

    console.error(
      "Get Attendances Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch attendances.",
      error: error.message,
    });

  }
};

// =====================================================
// Get Single Attendance
// =====================================================

exports.getAttendance = async (
  req,
  res
) => {
  try {

    // Tenant isolation: attendance records are read strictly within the acting gym.
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const attendance =
      await Attendance.findOne({
        _id: req.params.id,
        gym: authGymId,
        isDeleted: false,
      })
        .populate(
          "gym",
          "name"
        )
        .populate(
          "branch",
          "name"
        )
        .populate(
          "member",
          "memberId firstName lastName phone email"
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
          "createdBy",
          "firstName lastName"
        );

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message:
          "Attendance not found.",
      });
    }

    return res.status(200).json({
      success: true,
      attendance,
    });

  } catch (error) {

    console.error(
      "Get Attendance Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch attendance.",
      error: error.message,
    });

  }
};

// =====================================================
// Get Attendance By Member
// =====================================================

exports.getAttendanceByMember =
  async (req, res) => {
    try {

      // Tenant isolation
      const authGymId = req.user?.gym?._id || req.user?.gym;

      if (!authGymId) {
        return res.status(403).json({
          success: false,
          message: "Gym context is required.",
        });
      }

      const member =
        await Member.findOne({
          _id: req.params.memberId,
          gym: authGymId,
          isDeleted: false,
        });

      if (!member) {
        return res.status(404).json({
          success: false,
          message:
            "Member not found.",
        });
      }

      const attendances =
        await Attendance.find({
          member: req.params.memberId,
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
          .sort({
            attendanceDate: -1,
          });

      return res.status(200).json({
        success: true,
        total:
          attendances.length,
        attendances,
      });

    } catch (error) {

      console.error(
        "Member Attendance Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to fetch member attendance.",
        error:
          error.message,
      });

    }
  };

// =====================================================
// Get Today's Attendance
// =====================================================

exports.getTodayAttendance =
  async (req, res) => {
    try {

      const startOfDay =
        new Date();

      startOfDay.setHours(
        0,
        0,
        0,
        0
      );

      const endOfDay =
        new Date();

      endOfDay.setHours(
        23,
        59,
        59,
        999
      );

      // Tenant isolation: never trust a client-supplied Gym ID (§7).
      const authGymId = req.user?.gym?._id || req.user?.gym;

      if (!authGymId) {
        return res.status(403).json({
          success: false,
          message: "Gym context is required.",
        });
      }

      const filter = {
        attendanceDate: {
          $gte: startOfDay,
          $lte: endOfDay,
        },
        isDeleted: false,
        gym: authGymId,
      };

      if (req.query.branch) {
        filter.branch =
          req.query.branch;
      }

      const attendances =
        await Attendance.find(
          filter
        )
          .populate(
            "member",
            "memberId firstName lastName phone"
          )
          .populate(
            "trainer",
            "firstName lastName"
          )
          .sort({
            checkInTime: -1,
          });

      return res.status(200).json({
        success: true,
        total:
          attendances.length,
        attendances,
      });

    } catch (error) {

      console.error(
        "Today's Attendance Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to fetch today's attendance.",
        error:
          error.message,
      });

    }
  };
// =====================================================
// Member Check Out
// =====================================================

exports.checkOut = async (req, res) => {
  try {

    // Tenant isolation
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const attendance = await Attendance.findOne({
      _id: req.params.id,
      gym: authGymId,
      isDeleted: false,
    });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance not found.",
      });
    }

    if (attendance.checkOutTime) {
      return res.status(400).json({
        success: false,
        message: "Member has already checked out.",
      });
    }

    attendance.checkOutTime = new Date();

    attendance.status = "Checked Out";

    const duration =
      attendance.checkOutTime.getTime() -
      attendance.checkInTime.getTime();

    attendance.duration = Math.max(
      Math.round(duration / (1000 * 60)),
      0
    );

    await attendance.save();

    const updatedAttendance =
      await Attendance.findById(attendance._id)
        .populate(
          "member",
          "memberId firstName lastName phone"
        )
        .populate(
          "membership",
          "membershipNumber"
        )
        .populate(
          "trainer",
          "firstName lastName"
        );

    return res.status(200).json({
      success: true,
      message: "Check out successful.",
      attendance: updatedAttendance,
    });

  } catch (error) {

    console.error(
      "Attendance Check Out Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to check out.",
      error: error.message,
    });

  }
};

// =====================================================
// Update Attendance
// =====================================================

exports.updateAttendance = async (
  req,
  res
) => {
  try {

    // Tenant isolation
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const attendance =
      await Attendance.findOne({
        _id: req.params.id,
        gym: authGymId,
        isDeleted: false,
      });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message:
          "Attendance not found.",
      });
    }

    if (
      req.body.checkInTime
    ) {
      attendance.checkInTime =
        new Date(
          req.body.checkInTime
        );
    }

    if (
      req.body.checkOutTime
    ) {
      attendance.checkOutTime =
        new Date(
          req.body.checkOutTime
        );
    }

    if (req.body.status) {
      attendance.status =
        req.body.status;
    }

    if (
      req.body.entryMethod
    ) {
      attendance.entryMethod =
        req.body.entryMethod;
    }

    if (
      req.body.notes !==
      undefined
    ) {
      attendance.notes =
        req.body.notes;
    }

    // ==========================================
    // Recalculate Duration
    // ==========================================

    if (
      attendance.checkInTime &&
      attendance.checkOutTime
    ) {

      const diff =
        attendance.checkOutTime.getTime() -
        attendance.checkInTime.getTime();

      attendance.duration =
        Math.max(
          Math.round(
            diff /
            (1000 * 60)
          ),
          0
        );

    }

    await attendance.save();

    const updatedAttendance =
      await Attendance.findById(
        attendance._id
      )
        .populate(
          "member",
          "memberId firstName lastName"
        )
        .populate(
          "membership",
          "membershipNumber"
        )
        .populate(
          "trainer",
          "firstName lastName"
        );

    return res.status(200).json({
      success: true,
      message:
        "Attendance updated successfully.",
      attendance:
        updatedAttendance,
    });

  } catch (error) {

    console.error(
      "Update Attendance Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to update attendance.",
      error:
        error.message,
    });

  }
};

// =====================================================
// Delete Attendance (Soft Delete)
// =====================================================

exports.deleteAttendance =
  async (req, res) => {
    try {

      // Tenant isolation
      const authGymId = req.user?.gym?._id || req.user?.gym;

      if (!authGymId) {
        return res.status(403).json({
          success: false,
          message: "Gym context is required.",
        });
      }

      const attendance =
        await Attendance.findOne({
          _id: req.params.id,
          gym: authGymId,
          isDeleted: false,
        });

      if (!attendance) {
        return res.status(404).json({
          success: false,
          message:
            "Attendance not found.",
        });
      }

      attendance.isDeleted =
        true;

      await attendance.save();

      return res.status(200).json({
        success: true,
        message:
          "Attendance deleted successfully.",
      });

    } catch (error) {

      console.error(
        "Delete Attendance Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to delete attendance.",
        error:
          error.message,
      });

    }
  };

// =====================================================
// Attendance Statistics
// =====================================================

exports.getAttendanceStatistics =
  async (req, res) => {
    try {

      // Tenant isolation: never trust a client-supplied Gym ID (§7).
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
        filter.branch =
          req.query.branch;
      }

      const attendances =
        await Attendance.find(
          filter
        );

      const total =
        attendances.length;

      const checkedIn =
        attendances.filter(
          (a) =>
            a.status ===
            "Checked In"
        ).length;

      const checkedOut =
        attendances.filter(
          (a) =>
            a.status ===
            "Checked Out"
        ).length;

      const absent =
        attendances.filter(
          (a) =>
            a.status ===
            "Absent"
        ).length;

      const totalMinutes =
        attendances.reduce(
          (sum, a) =>
            sum + a.duration,
          0
        );

      return res.status(200).json({
        success: true,
        statistics: {
          total,
          checkedIn,
          checkedOut,
          absent,
          totalWorkoutMinutes:
            totalMinutes,
          averageWorkoutMinutes:
            total > 0
              ? Math.round(
                totalMinutes /
                total
              )
              : 0,
        },
      });

    } catch (error) {

      console.error(
        "Attendance Statistics Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to fetch attendance statistics.",
        error:
          error.message,
      });

    }
  };