const { z } = require("zod");

const loginSchema = z.object({
  body: z.object({
    email: z.string().email({ message: "Invalid email format" }),
    password: z.string().min(6, { message: "Password must be at least 6 characters long" }),
  }),
});

const registerUserSchema = z.object({
  body: z.object({
    firstName: z.string().min(1, { message: "First name is required" }),
    lastName: z.string().optional(),
    email: z.string().email({ message: "Invalid email format" }),
    password: z.string().min(6, { message: "Password must be at least 6 characters" }),
    phone: z.string().optional(),
    role: z.string().min(1, { message: "Role ID is required" }),
    gym: z.string().optional(),
    branch: z.string().optional(),
  }),
});

const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, { message: "Current password is required" }),
    newPassword: z.string().min(6, { message: "New password must be at least 6 characters long" }),
  }),
});

// Member/Client validation schemas
const clientLoginSchema = z.object({
  body: z.object({
    email: z.string().email({ message: "Invalid email format" }),
    password: z.string().min(6, { message: "Password must be at least 6 characters long" }),
  }),
});

const clientChangePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, { message: "Current password is required" }),
    newPassword: z.string().min(6, { message: "New password must be at least 6 characters long" }),
    confirmPassword: z.string().min(1, { message: "Confirm password is required" }),
  }),
});

module.exports = {
  loginSchema,
  registerUserSchema,
  changePasswordSchema,
  clientLoginSchema,
  clientChangePasswordSchema,
};
