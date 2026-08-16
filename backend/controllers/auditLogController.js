const AuditLog = require("../models/AuditLog");

// Get Audit Logs
exports.getAuditLogs = async (req, res) => {
  try {
    const { action, gymId, search } = req.query;
    let filter = {};

    if (action && action !== "All") filter.action = action;
    if (gymId) filter.gym = gymId;
    if (search) {
      filter.$or = [
        { action: { $regex: search, $options: "i" } },
        { actorName: { $regex: search, $options: "i" } },
        { details: { $regex: search, $options: "i" } },
      ];
    }

    const logs = await AuditLog.find(filter)
      .populate("gym", "gymName gymCode")
      .sort({ createdAt: -1 })
      .limit(200);

    res.json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
