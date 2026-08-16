/**
 * authHelpers.js
 *
 * Shared tenant-isolation utilities used across controllers.
 * These helpers ensure that every request is scoped to the correct gym.
 */
const Branch = require("../models/Branch");

/**
 * Extracts the authenticated user's gym ID from the request.
 * Handles both populated objects { _id } and raw ObjectId strings.
 *
 * @param {object} req - Express request object (must have req.user populated by authMiddleware)
 * @returns {string|null} The gym's string ID, or null if unavailable.
 */
const getAuthGymId = (req) => req.user?.gym?._id || req.user?.gym || null;

/**
 * Normalizes a gym reference to a plain string ID.
 * Handles populated Mongoose documents ({ _id }) or raw ObjectId/string values.
 *
 * @param {object|string|null} gymRef - The gym reference to normalize.
 * @returns {string|null} The gym's string ID, or null if input is falsy.
 */
const toGymId = (gymRef) => {
  if (!gymRef) return null;
  if (typeof gymRef === "object" && gymRef._id) return String(gymRef._id);
  return String(gymRef);
};

/**
 * Verifies that a target gym ID belongs to the authenticated user's own tenant.
 * Returns an object describing whether access is allowed.
 *
 * Usage:
 *   const scope = assertGymScope(req, resource.gym);
 *   if (!scope.allowed) return res.status(scope.status).json({ message: scope.message });
 *
 * @param {object} req - Express request object.
 * @param {object|string} targetGymId - The gym ID to validate against the current user's gym.
 * @returns {{ allowed: boolean, status?: number, message?: string }}
 */
const assertGymScope = (req, targetGymId) => {
  const authGymId = toGymId(getAuthGymId(req));
  const targetGym = toGymId(targetGymId);

  if (!authGymId) {
    return {
      allowed: false,
      status: 403,
      message: "Gym context is required.",
    };
  }

  if (authGymId !== targetGym) {
    return {
      allowed: false,
      status: 403,
      message: "Cannot access resources from another gym.",
    };
  }

  return { allowed: true };
};

/**
 * Verifies that a target branch belongs to the authenticated user's own gym.
 * Returns an object describing whether access is allowed, and the branch document.
 *
 * @param {object} req - Express request object.
 * @param {string|object} branchId - The branch ID to validate.
 * @returns {{ allowed: boolean, status?: number, message?: string, branch?: object }}
 */
const assertBranchScope = async (req, branchId) => {
  const authGymId = toGymId(getAuthGymId(req));

  if (!authGymId) {
    return {
      allowed: false,
      status: 403,
      message: "Gym context is required.",
    };
  }

  const branch = await Branch.findOne({
    _id: branchId,
    gym: authGymId,
  });

  if (!branch) {
    return {
      allowed: false,
      status: 404,
      message: "Branch not found.",
    };
  }

  return { allowed: true, branch };
};


module.exports = {
  getAuthGymId,
  toGymId,
  assertGymScope,
  assertBranchScope,
};
