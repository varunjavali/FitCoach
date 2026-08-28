require("dotenv").config();
const mongoose = require("mongoose");
const Gym = require("./models/Gym");
const Branch = require("./models/Branch");
const Member = require("./models/Member");
const User = require("./models/User");
require("./models/Plan");
require("./models/Role");
require("./models/RolePermission");
require("./models/Permission");

async function main() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    const gyms = await Gym.find({}).populate("plan");
    for (const g of gyms) {
        const branchCount = await Branch.countDocuments({ gym: g._id, isDeleted: false });
        const memberCount = await Member.countDocuments({ gym: g._id, isDeleted: false });
        const userCount = await User.countDocuments({ gym: g._id, isDeleted: false });
        console.log(`\nGym: ${g.gymName} (${g._id})`);
        console.log(`  gymCode: ${g.gymCode}`);
        console.log(`  plan: ${g.plan ? g.plan.name : "NONE"}`);
        console.log(`  plan.maxBranches: ${g.plan ? g.plan.maxBranches : "N/A"}`);
        console.log(`  branches: ${branchCount}`);
        console.log(`  members: ${memberCount}`);
        console.log(`  users: ${userCount}`);
    }

    // Admin B branch assignment
    const adminB = await User.findOne({ email: "limits@gmail.com" }).populate("branch");
    console.log(`\nadminB(limits) branch assigned: ${adminB?.branch ? adminB.branch._id : "NONE"}`);
    const adminA = await User.findOne({ email: "manju@gmail.com" }).populate("branch");
    console.log(`adminA(manju) branch assigned: ${adminA?.branch ? adminA.branch._id : "NONE"}`);

    await mongoose.disconnect();
    process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
