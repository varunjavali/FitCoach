const License = require("../models/License");
const Gym = require("../models/Gym");
const AuditLog = require("../models/AuditLog");

// Get Licenses
exports.getLicenses = async (req, res) => {
  try {
    const licenses = await License.find()
      .populate("gym", "gymName ownerName email gymCode status")
      .populate("plan", "name code")
      .sort({ expiresAt: 1 });

    res.json({ success: true, count: licenses.length, data: licenses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Issue / Renew License Key
exports.generateLicense = async (req, res) => {
  try {
    const { gymId, validityDays = 365, gracePeriodDays = 7 } = req.body;
    const gym = await Gym.findById(gymId);

    if (!gym) return res.status(404).json({ success: false, message: "Gym not found." });

    const keyPart = () => Math.random().toString(36).substring(2, 6).toUpperCase();
    const licenseKey = `FIT-${keyPart()}-${keyPart()}-${keyPart()}-${keyPart()}`;

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + validityDays);

    const license = await License.create({
      licenseKey,
      gym: gym._id,
      plan: gym.plan,
      expiresAt,
      gracePeriodDays,
      status: "Active",
    });

    gym.licenseKey = licenseKey;
    await gym.save();

    await AuditLog.create({
      action: "License Key Issued",
      actorId: req.admin._id,
      actorName: req.admin.name,
      gym: gym._id,
      details: `Generated license key ${licenseKey} valid until ${expiresAt.toISOString().split("T")[0]}`,
    });

    res.status(201).json({ success: true, message: "License key generated.", data: license });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
