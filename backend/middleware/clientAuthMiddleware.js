const jwt = require("jsonwebtoken");
const Client = require("../models/Client");

module.exports = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        message: "Authorization token missing",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const client = await Client.findById(decoded.id).populate("gym");

    if (!client) {
      return res.status(401).json({
        message: "Client not found",
      });
    }

    if (!client.isActive) {
      return res.status(403).json({
        message: "Client account is inactive or suspended.",
      });
    }

    if (!client.gym || !client.gym.isActive) {
      return res.status(403).json({
        message: "Gym is not active.",
      });
    }

    req.client = client;
    req.gym = client.gym;

    next();

  } catch (err) {
    console.error(err);

    // Don't expose stack traces in production
    return res.status(401).json({
      message: "Unauthorized",
    });
  }
};
