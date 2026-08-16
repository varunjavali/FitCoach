// Inspect users with Gym Admin role and their permission coverage
const mongoose = require("mongoose");
require("dotenv").config();

(async () => {
    await mongoose.connect(process.env.MONGO_URI);
    const User = require("./models/User");
    const Role = require("./models/Role");
    const RolePermission = require("./models/RolePermission");

    const roles = await Role.find({});
    console.log("ROLES:", roles.map((r) => `${r.name}(${r._id})`).join(" | "));

    // permission coverage per role
    for (const role of roles) {
        const permits = await RolePermission.find({ role: role._id, isAllowed: true }).lean();
        console.log(`\nRole ${role.name}: ${permits.length} allowed RolePermission entries`);
    }

    const users = await User.find({ isDeleted: false }).populate("role").lean();
    console.log("\nUSERS (count=" + users.length + "):");
    for (const u of users) {
        const roleName = u.role ? u.role.name : "None";
        const rps = await RolePermission.find({ role: u.role?._id, isAllowed: true }).lean();
        console.log(`- ${u.email} | role=${roleName} | perms=${rps.length} | status=${u.status}`);
    }
    mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });