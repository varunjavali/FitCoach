/**
 * Seed Super Admin Account
 * Run: node backend/seed-superadmin.js
 *
 * SECURITY: This script generates a temporary one-time password.
 * In production, use environment variables (SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD)
 * or a secure secret manager for initial credentials.
 */

require("dotenv").config();
const mongoose = require("mongoose");
const crypto = require("crypto");
const SuperAdmin = require("./models/SuperAdmin");

const generateSecurePassword = () => {
  // Generate a strong random password: 16 chars, mixed case, numbers, symbols
  return crypto.randomBytes(12).toString("hex") + "Aa1!";
};

const seedSuperAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected");

    // Check if Super Admin already exists
    const existing = await SuperAdmin.findOne({
      email: process.env.SUPER_ADMIN_EMAIL || "admin@fitcoach.com",
    });

    if (existing) {
      console.log("⚠️  Super Admin already exists:", existing.email);
      console.log("   To reset, delete from database or use environment variables");
      process.exit(0);
    }

    // Get credentials from environment or use defaults
    const email = process.env.SUPER_ADMIN_EMAIL || "admin@fitcoach.com";
    const password = process.env.SUPER_ADMIN_PASSWORD || generateSecurePassword();
    const name = process.env.SUPER_ADMIN_NAME || "FitCoach Super Admin";
    const phone = process.env.SUPER_ADMIN_PHONE || "9000000000";

    // Create Super Admin
    const superAdmin = await SuperAdmin.create({
      name,
      email,
      password, // Will be hashed by pre-save hook
      phone,
      role: "superAdmin",
      isActive: true,
    });

    console.log("✅ Super Admin created successfully:");
    console.log(`   Email: ${superAdmin.email}`);
    console.log(`   Name: ${superAdmin.name}`);
    console.log(`   Phone: ${superAdmin.phone}`);
    console.log(`   ID: ${superAdmin._id}`);
    console.log("");
    console.log("🔐 SECURITY NOTICE:");
    console.log("   This is a ONE-TIME password generation.");
    console.log("   Store these credentials securely:");
    console.log(`   - Email: ${email}`);
    console.log(`   - Password: ${password}`);
    console.log("");
    console.log("   For production, use environment variables:");
    console.log("   - SUPER_ADMIN_EMAIL");
    console.log("   - SUPER_ADMIN_PASSWORD");
    console.log("   - SUPER_ADMIN_NAME");
    console.log("   - SUPER_ADMIN_PHONE");

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("❌ Error creating Super Admin:", err.message);
    process.exit(1);
  }
};

seedSuperAdmin();
