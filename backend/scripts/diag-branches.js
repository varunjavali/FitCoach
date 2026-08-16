require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const mongoose = require("mongoose");
const Gym = require("./models/Gym");
const Branch = require("./models/Branch");
const User = require("./models/User");

async function main() {
    await mongoose.connect(process.env.MONGO_URI);
    const gyms = await Gym.find({});
    console.log("Gyms:", gyms.length);
    for (const g of gyms) {
        const b = await Branch.find({ gym: g._id });
        console.log(`  Gym ${g.gymName} (${g._id}) -> branches: ${b.length}`);
        for (const br of b) console.log(`     - ${br.branchName} (${br._id})`);
    }
    await mongoose.disconnect();
    process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });