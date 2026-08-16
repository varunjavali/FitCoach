// Seed one default branch per gym (idempotent by branchName+gym).
require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const mongoose = require("mongoose");
const Gym = require("./models/Gym");
const Branch = require("./models/Branch");
const User = require("./models/User");

function code(prefix) {
    return prefix + Math.random().toString().slice(2, 7);
}

async function main() {
    await mongoose.connect(process.env.MONGO_URI);
    const gyms = await Gym.find({});
    let created = 0;
    for (const g of gyms) {
        const existing = await Branch.findOne({ gym: g._id });
        if (existing) {
            console.log(`Gym '${g.gymName}' already has a branch -> skipped.`);
            continue;
        }
        await Branch.create({
            gym: g._id,
            branchName: `${g.gymName} - Main`,
            branchCode: code("BR"),
            email: g.email || "branch@fitcoach.com",
            phone: g.phone || "9999999999",
            address: g.address || "",
            city: g.city || "",
            state: g.state || "Karnataka",
            country: g.country || "India",
            pincode: g.pincode || "",
            openingTime: "05:00",
            closingTime: "23:00",
            status: "Active",
            createdBy: null,
        });
        created++;
        console.log(`Created branch for gym '${g.gymName}'.`);
    }
    console.log(`\nDone. Branches created: ${created}`);
    await mongoose.disconnect();
    process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });