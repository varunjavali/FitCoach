require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const SuperAdmin = require("./models/SuperAdmin");

const EMAIL = "admin@fitcoach.com";
const PASSWORD = "Admin@123";
const NAME = "Super Admin";

async function main() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected.");

    const existing = await SuperAdmin.findOne({ email: EMAIL.toLowerCase() });
    if (existing) {
        console.log(`SuperAdmin ${EMAIL} already exists (${existing._id}). Skipping.`);
    } else {
        const hashed = await bcrypt.hash(PASSWORD, 10);
        const admin = await SuperAdmin.create({
            name: NAME,
            email: EMAIL,
            password: hashed,
            role: "SuperAdmin",
            isActive: true,
        });
        console.log(`SuperAdmin created -> id: ${admin._id}`);
    }

    const count = await SuperAdmin.countDocuments();
    console.log(`Total SuperAdmin records: ${count}`);

    await mongoose.disconnect();
    process.exit(0);
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});