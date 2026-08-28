const GymStaff = require("../models/GymStaff");

/**
 * Reusable Backend Permission Middleware
 * Enforces granular RBAC permissions against the current database state.
 *
 * @param {string} permissionKey e.g. 'payments.view', 'clients.create', 'memberships.renew'
 */
const requirePermission = (permissionKey) => {
  return async (req, res, next) => {
    try {
      // 1. Primary Gym Owner has full access to all endpoints
      if (!req.staff) {
        return next();
      }

      // 2. Fetch fresh staff permissions from DB to prevent stale JWT access
      const freshStaff = await GymStaff.findOne({ _id: req.staff._id, gym: req.gym._id });

      if (!freshStaff || !freshStaff.isActive) {
        return res.status(403).json({
          message: "403 Forbidden – Account is inactive or access has been revoked.",
        });
      }

      // 3. Evaluate permission
      const perms = freshStaff.permissions || {};
      const hasPerm = perms[permissionKey] === true || (perms.get && perms.get(permissionKey) === true);

      if (!hasPerm) {
        return res.status(403).json({
          message: "403 Forbidden – You do not have permission to access this resource.",
        });
      }

      // Update request context with fresh staff data
      req.staff = freshStaff;
      req.permissions = freshStaff.permissions;

      next();
    } catch (err) {
      console.error("requirePermission error:", err);
      res.status(500).json({ message: "Internal server authorization error" });
    }
  };
};

module.exports = requirePermission;
