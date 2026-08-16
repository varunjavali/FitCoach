const CloudBackup = require("../models/CloudStorage");
const Gym = require("../models/Gym");
const AuditLog = require("../models/AuditLog");

// Get Storage Analytics across all gyms
exports.getCloudAnalytics = async (req, res) => {
  try {
    const gyms = await Gym.find({}, "gymName gymCode storageUsageBytes storageLimitBytes logo status")
      .sort({ storageUsageBytes: -1 });

    const totalBackups = await CloudBackup.countDocuments({ status: "Completed" });

    res.json({
      success: true,
      data: {
        gyms,
        totalBackups,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update Storage Quota (Increase/Reduce)
exports.updateStorageQuota = async (req, res) => {
  try {
    const { gymId, storageLimitGB } = req.body;
    const gym = await Gym.findById(gymId);

    if (!gym) return res.status(404).json({ success: false, message: "Gym not found." });

    gym.storageLimitBytes = storageLimitGB * 1024 * 1024 * 1024;
    await gym.save();

    await AuditLog.create({
      action: "Storage Quota Updated",
      actorId: req.admin._id,
      actorName: req.admin.name,
      gym: gym._id,
      details: `Updated storage limit to ${storageLimitGB} GB for Gym '${gym.gymName}'`,
    });

    res.json({ success: true, message: `Storage quota updated to ${storageLimitGB} GB.`, data: gym });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Trigger Manual Backup
exports.triggerBackup = async (req, res) => {
  try {
    const { gymId } = req.body;
    const gym = await Gym.findById(gymId);

    if (!gym) return res.status(404).json({ success: false, message: "Gym not found." });

    const backupId = `BCK-ERP-${Date.now()}`;
    const backup = await CloudBackup.create({
      backupId,
      gym: gym._id,
      fileName: `${gym.gymCode}_backup_${new Date().toISOString().split("T")[0]}.zip`,
      fileSizeBytes: Math.floor(Math.random() * 50 * 1024 * 1024) + 10 * 1024 * 1024, // Mock 10MB - 60MB
      backupType: "Manual",
      status: "Completed",
      createdBy: req.admin._id,
    });

    await AuditLog.create({
      action: "Cloud Backup Created",
      actorId: req.admin._id,
      actorName: req.admin.name,
      gym: gym._id,
      details: `Created cloud backup ${backupId} for Gym '${gym.gymName}'`,
    });

    res.status(201).json({ success: true, message: "Backup completed successfully.", data: backup });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Backup History
exports.getBackupHistory = async (req, res) => {
  try {
    const { gymId } = req.query;
    let filter = {};
    if (gymId) filter.gym = gymId;

    const backups = await CloudBackup.find(filter)
      .populate("gym", "gymName gymCode ownerName")
      .sort({ createdAt: -1 });

    res.json({ success: true, count: backups.length, data: backups });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete Backup
exports.deleteBackup = async (req, res) => {
  try {
    const backup = await CloudBackup.findById(req.params.id);
    if (!backup) return res.status(404).json({ success: false, message: "Backup not found." });

    await backup.deleteOne();

    res.json({ success: true, message: "Backup deleted successfully." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
