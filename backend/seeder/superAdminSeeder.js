const mongoose = require("mongoose");
require("dotenv").config();

const User = require("../models/User");
const Role = require("../models/Role");

async function seedSuperAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected");

    // ==========================================
    // Find or Create Super Admin Role
    // ==========================================

    let role = await Role.findOne({
      name: "Super Admin",
      isDeleted: false,
    });

    if (!role) {
      role = await Role.create({
        name: "Super Admin",
        description: "System Super Administrator",
        isSystemRole: true,
        displayOrder: 1,
        status: "Active",
        createdBy: null,
      });

      console.log("Super Admin Role Created");
    }

    // ==========================================
    // Delete Existing Super Admin (Optional)
    // ==========================================

    await User.deleteOne({
      email: "admin@fitcoach.com",
    });

    // ==========================================
    // Create Super Admin
    // IMPORTANT:
    // Do NOT hash password here.
    // User model will hash automatically.
    // ==========================================

    const user = await User.create({
      firstName: "Super",
      lastName: "Admin",

      email: "varun@fitcoach.com",

      phone: "9999999999",

      password: "Admin@123",

      role: role._id,

      status: "Active",

      isEmailVerified: true,

      createdBy: null,
    });

    console.log("=================================");
    console.log("Super Admin Created Successfully");
    console.log("=================================");
    console.log("Email    : admin@fitcoach.com");
    console.log("Password : Admin@123");
    console.log("=================================");

    process.exit(0);

  } catch (error) {

    console.error(error);

    process.exit(1);

  }
}

seedSuperAdmin();