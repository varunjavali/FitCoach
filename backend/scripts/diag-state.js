require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const mongoose = require("mongoose");
const Role = require("./models/Role");
const Permission = require("./models/Permission");
const RolePermission = require("./models/RolePermission");
const User = require("./models/User");
const Gym = require("./models/Gym");
const SuperAdmin = require("./models/SuperAdmin");

async function main() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("=== DB COUNTS ===");
    console.log("superadmins   :", await SuperAdmin.countDocuments());
    console.log("roles         :", await Role.countDocuments());
    console.log("permissions   :", await Permission.countDocuments());
    console.log("rolepermissions:", await RolePermission.countDocuments());
    console.log("users         :", await User.countDocuments());
    console.log("gyms          :", await Gym.countDocuments());

    const roles = await Role.find({});
    console.log("\nRoles present:", roles.map((r) => r.name).join(", ") || "(none)");

    const gymAdmins = await User.find({}).populate("role");
    console.log("Users present:", gymAdmins.length);
    for (const u of gymAdmins) {
        console.log("  -", u.email, "| role:", u.role ? u.role.name : "NONE", "| gym:", u.gym || "NONE");
    }

    await mongoose.disconnect();
    process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });