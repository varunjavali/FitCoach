const AppError = require("../utils/appError");

/**
 * Tenant Middleware for Multi-Tenancy Boundary Enforcement
 * Ensures operational routes strictly filter by the authenticated user's Gym ID.
 */
const enforceTenantIsolation = (req, res, next) => {
  if (!req.user) {
    return next(new AppError("Authentication required.", 401));
  }

  // Extract gym ID from authenticated user object
  const userGymId = req.user.gym?._id
    ? req.user.gym._id.toString()
    : req.user.gym
    ? req.user.gym.toString()
    : null;

  if (userGymId) {
    req.gymId = userGymId;

    // Enforce tenant boundary on query parameters if present
    if (req.query && req.query.gym && req.query.gym !== userGymId) {
      req.query.gym = userGymId;
    }

    // Enforce tenant boundary on request body if present
    if (req.body && req.body.gym && req.body.gym !== userGymId) {
      req.body.gym = userGymId;
    }
  }

  next();
};

module.exports = {
  enforceTenantIsolation,
};
