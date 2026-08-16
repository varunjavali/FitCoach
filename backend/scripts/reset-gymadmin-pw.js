require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

async function main() {
    await mongoose.connect(process.env.MONGO_URI);
    const hashed = await bcrypt.hash("Password@123", 10);
    const res = await User.updateMany(
        { role: { $exists: true, $ne: null } },
        { $set: { password: hashed } }
    );
    console.log(`Reset password to 'Password@123' for ${res.modifiedCount} gym-admin/user accounts.`);
    await mongoose.disconnect();
    process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });