const AppError = require("../utils/appError");

/**
 * Express middleware to validate request params, query, and body using a Zod schema
 * @param {import('zod').ZodSchema} schema - Zod schema object with optional `body`, `query`, `params`
 */
const validate = (schema) => (req, res, next) => {
  try {
    const dataToValidate = {};
    if (schema.shape.body) dataToValidate.body = req.body;
    if (schema.shape.query) dataToValidate.query = req.query;
    if (schema.shape.params) dataToValidate.params = req.params;

    const parsed = schema.parse(dataToValidate);

    if (parsed.body) req.body = parsed.body;
    if (parsed.query) req.query = parsed.query;
    if (parsed.params) req.params = parsed.params;

    next();
  } catch (error) {
    if (error.name === "ZodError") {
      const formattedErrors = error.errors.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      }));
      return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: formattedErrors,
      });
    }
    next(error);
  }
};

module.exports = validate;
