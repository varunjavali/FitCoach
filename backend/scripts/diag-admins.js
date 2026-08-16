require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Role = require("./models/Role");
const RolePermission = require("./models/RolePermission");
const Permission = require("./models/Permission");
require("./models/Gym");
require("./models/Branch");

async function main() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    for (const email of ["manju@gmail.com", "limits@gmail.com"]) {
        const u = await User.findOne({ email, isDeleted: false })
            .populate("role")
            .populate("gym");
        if (!u) {
            console.log(`\n=== ${email}: USER NOT FOUND ===`);
            continue;
        }
        const role = u.role;
        console.log(`\n=== ${email} ===`);
        console.log(`  userId: ${u._id}`);
        console.log(`  status: ${u.status}`);
        console.log(`  role name: ${role?.name} (roleId=${role?._id}, isSystemRole=${role?.isSystemRole})`);
        console.log(`  gym name: ${u.gym?.gymName} (gymId=${u.gym?._id})`);

        // effective permissions from RolePermission
        const rps = await RolePermission.find({ role: role._id, isAllowed: true }).populate("permission");
        const codes = rps.map((rp) => rp.permission?.code).filter(Boolean);
        console.log(`  RolePermission count: ${rps.length}`);
        console.log(`  Has BRANCH_CREATE: ${codes.includes("BRANCH_CREATE")}`);
        console.log(`  Has MEMBER_CREATE: ${codes.includes("MEMBER_CREATE")}`);
        console.log(`  Has BRANCH_VIEW: ${codes.includes("BRANCH_VIEW")}`);
    }

    await mongoose.disconnect();
    process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
