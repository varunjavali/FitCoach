const GymBanner = require("../models/GymBanner");

// Upload banner image
exports.uploadBannerImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image file uploaded" });
    }
    const imageUrl = `/uploads/${req.file.filename}`;
    res.json({
      message: "Image uploaded successfully",
      imageUrl,
    });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// Create a new gym banner/image (Gym Admin)
exports.createBanner = async (req, res) => {
  try {
    const { title, description, imageUrl } = req.body;

    if (!imageUrl) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    const banner = await GymBanner.create({
      gym: req.gym._id,
      title: title || "",
      description: description || "",
      imageUrl,
      isActive: true,
    });

    res.status(201).json({
      message: "Banner/image added successfully",
      banner,
    });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get all gym banners/images (Gym Admin)
exports.getGymBanners = async (req, res) => {
  try {
    const banners = await GymBanner.find({
      gym: req.gym._id,
    }).sort({ createdAt: -1 });

    res.json(banners);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// Delete a gym banner/image (Gym Admin)
exports.deleteBanner = async (req, res) => {
  try {
    const banner = await GymBanner.findOneAndDelete({
      _id: req.params.id,
      gym: req.gym._id,
    });

    if (!banner) {
      return res.status(404).json({ message: "Banner not found" });
    }

    res.json({ message: "Banner deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get all active gym banners/images for authenticated Client (Client Side App)
exports.getClientGymBanners = async (req, res) => {
  try {
    const gymId = req.client.gym._id || req.client.gym;

    const banners = await GymBanner.find({
      gym: gymId,
      isActive: true,
    }).sort({ createdAt: -1 });

    res.json(banners);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};
