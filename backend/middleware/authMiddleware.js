const jwt = require("jsonwebtoken");
const Trainer = require("../models/Trainer");

// =====================================================
// Trainer Authentication Middleware
// =====================================================

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Token missing.",
      });
    }

    const token = authHeader.split(" ")[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token.",
      });
    }

    const trainer = await Trainer.findById(decoded.id).select("-password").populate("gym");

    if (!trainer) {
      return res.status(401).json({
        message: "Trainer not found.",
      });
    }

    if (!trainer.isActive || trainer.status !== "Active") {
      return res.status(403).json({
        message: "Trainer account is inactive or suspended.",
      });
    }

    if (!trainer.gym || !trainer.gym.isActive) {
      return res.status(403).json({
        message: "Gym is not active.",
      });
    }

    req.trainer = trainer;
    req.gym = trainer.gym;

    next();
  } catch (err) {
    console.error(err);
    res.status(401).json({
      message: "Invalid or expired token.",
    });
  }
};

module.exports = authMiddleware;
