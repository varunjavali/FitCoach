const { z } = require("zod");

const createMemberSchema = z.object({
  body: z.object({
    firstName: z.string().min(1, { message: "First name is required" }),
    lastName: z.string().optional(),
    email: z.string().email({ message: "Invalid email format" }).optional().or(z.literal("")),
    phone: z.string().min(10, { message: "Phone number must be at least 10 digits" }),
    gender: z.enum(["Male", "Female", "Other"]).optional(),
    dateOfBirth: z.string().optional(),
    membershipPlan: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    amountPaid: z.number().nonnegative().optional(),
    paymentMethod: z.string().optional(),
  }),
});

const updateMemberSchema = z.object({
  body: z.object({
    firstName: z.string().min(1).optional(),
    lastName: z.string().optional(),
    email: z.string().email().optional().or(z.literal("")),
    phone: z.string().min(10).optional(),
    status: z.enum(["Active", "Inactive", "Pending", "Suspended", "Expired"]).optional(),
  }),
});

module.exports = {
  createMemberSchema,
  updateMemberSchema,
};
