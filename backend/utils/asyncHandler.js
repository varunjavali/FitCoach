/**
 * Async Handler wrapper to catch unhandled promise rejections
 * and pass errors to Express error middleware
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

module.exports = asyncHandler;
