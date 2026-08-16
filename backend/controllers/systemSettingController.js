const SystemSetting = require("../models/SystemSetting");
const AuditLog = require("../models/AuditLog");

// Get All System Settings
exports.getSettings = async (req, res) => {
  try {
    const settings = await SystemSetting.find();
    let grouped = {};

    settings.forEach((s) => {
      if (!grouped[s.category]) grouped[s.category] = {};
      grouped[s.category][s.key] = s.value;
    });

    res.json({ success: true, data: grouped, raw: settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update / Create System Setting
exports.updateSettings = async (req, res) => {
  try {
    const { category, settings } = req.body;

    if (!category || !settings) {
      return res.status(400).json({ success: false, message: "Category and settings object required." });
    }

    const keys = Object.keys(settings);
    for (const key of keys) {
      await SystemSetting.findOneAndUpdate(
        { category, key },
        { category, key, value: settings[key], updatedBy: req.admin._id },
        { upsert: true, new: true }
      );
    }

    await AuditLog.create({
      action: "System Settings Updated",
      actorId: req.admin._id,
      actorName: req.admin.name,
      details: `Updated settings for category '${category}'`,
    });

    res.json({ success: true, message: `System settings for ${category} updated successfully.` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
