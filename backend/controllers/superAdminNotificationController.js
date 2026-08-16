const Notification = require("../models/Notification");
const Gym = require("../models/Gym");
const AuditLog = require("../models/AuditLog");

// Get Broadcast History
exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find()
      .populate("targetGyms", "gymName email")
      .sort({ createdAt: -1 });

    res.json({ success: true, count: notifications.length, data: notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Send Broadcast Announcement
exports.sendNotification = async (req, res) => {
  try {
    const { title, message, targetType, targetGymIds, channels } = req.body;

    if (!title || !message) {
      return res.status(400).json({ success: false, message: "Title and message are required." });
    }

    let targetGyms = [];
    if (targetType === "Single" || targetType === "Multiple") {
      targetGyms = targetGymIds || [];
    } else {
      const allGyms = await Gym.find({}, "_id");
      targetGyms = allGyms.map((g) => g._id);
    }

    const notification = await Notification.create({
      title,
      message,
      targetType: targetType || "All",
      targetGyms,
      channels: channels || ["Email"],
      sentBy: req.admin._id,
    });

    await AuditLog.create({
      action: "Broadcast Notification Sent",
      actorId: req.admin._id,
      actorName: req.admin.name,
      details: `Sent broadcast notification '${title}' to ${targetGyms.length} gym(s)`,
    });

    res.status(201).json({
      success: true,
      message: `Notification broadcasted to ${targetGyms.length} gym(s).`,
      data: notification,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
