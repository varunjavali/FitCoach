// One-off: raise every Plan's maxBranches so gyms can add branches.
require("dotenv").config();
const mongoose = require("mongoose");
const Plan = require("./models/Plan");

(async () => {
    await mongoose.connect(process.env.MONGO_URI);
    const res = await Plan.updateMany(
        {},
        { $set: { maxBranches: 9999, maxEmployees: 9999, maxMembers: 999999 } }
    );
    console.log("Plans updated:", res.modifiedCount);
    await mongoose.disconnect();
})();