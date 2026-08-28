const jwt = require("jsonwebtoken");
const Trainer = require("../models/Trainer");

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.header("Authorization");

    if (!authHeader) {
      return res.status(401).json({
        message: "Access denied. No token provided.",
      });
    }

    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Invalid token format.",
      });
    }

    const token = authHeader.replace("Bearer ", "");

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    console.log("Decoded JWT:", decoded);

    const trainer = await Trainer.findById(decoded.id).select("-password").populate("gym");

    console.log("Trainer Found:", trainer);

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

    // Don't expose stack traces in production
    res.status(401).json({
      message: "Invalid or expired token.",
    });
  }
};

module.exports = authMiddleware;
