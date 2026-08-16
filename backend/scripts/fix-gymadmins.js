// Fix gym-admin data: assign a branch to each unassigned gym admin,
// and recreate the known gym-admin accounts (manju / ajay) that were lost
// during a previous DB reset.
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Role = require("./models/Role");
const Gym = require("./models/Gym");
const Branch = require("./models/Branch");

async function main() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    const gymAdminRole = await Role.findOne({ name: "Gym Admin", isDeleted: false });
    if (!gymAdminRole) {
        console.log("Gym Admin role not found. Aborting.");
        process.exit(1);
    }

    // 1) Ensure every gym-admin has a branch assigned (from their own gym).
    const admins = await User.find({ role: gymAdminRole._id, isDeleted: false });
    for (const admin of admins) {
        if (!admin.branch) {
            const branch = await Branch.findOne({ gym: admin.gym, isDeleted: false });
            if (branch) {
                admin.branch = branch._id;
                await admin.save();
                console.log(`Assigned branch ${branch.branchName} to admin ${admin.email}`);
            } else {
                console.log(`No branch found for admin ${admin.email}'s gym`);
            }
        }
    }

    // 2) Recreate known gym-admin accounts if missing.
    //    Attach them to the gym of an existing Gym Admin (avoids hard-coded gym names).
    const existingAdmin = await User.findOne({ role: gymAdminRole._id, isDeleted: false, gym: { $exists: true } });
    const targetGym = existingAdmin ? existingAdmin.gym : null;
    const targetBranch = targetGym ? await Branch.findOne({ gym: targetGym, isDeleted: false }) : null;

    const accounts = [
        { email: "manju@gmail.com", fullName: "Manju Mogaveer" },
        { email: "ajay@gmail.com", fullName: "Ajay" },
    ];

    for (const acc of accounts) {
        const existing = await User.findOne({ email: acc.email.toLowerCase(), isDeleted: false });
        if (existing) {
            console.log(`Account ${acc.email} already exists - skipping`);
            continue;
        }
        if (!targetGym) {
            console.log(`No gym found to attach ${acc.email} - skipping`);
            continue;
        }
        const phone = "9" + Math.floor(100000000 + Math.random() * 899999999);
        const password = "Password@123";
        const user = await User.create({
            firstName: acc.fullName.split(" ")[0],
            lastName: acc.fullName.split(" ").slice(1).join(" ") || "",
            email: acc.email.toLowerCase(),
            phone,
            password,
            gym: targetGym,
            branch: targetBranch ? targetBranch._id : null,
            role: gymAdminRole._id,
            designation: "Gym Admin",
            status: "Active",
            isEmailVerified: true,
            isFirstLogin: false,
            createdBy: null,
        });
        console.log(`Created gym-admin ${acc.email} (phone ${phone}) password: ${password}`);
    }

    await mongoose.disconnect();
    process.exit(0);
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});