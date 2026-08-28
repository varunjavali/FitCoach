const mongoose = require("mongoose");
const migrateIndexes = require("./migrateIndexes");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected");

        // Run safe index migration
        await migrateIndexes();
    } catch (err) {
        console.log(err.message);
        process.exit(1);
    }
};

module.exports = connectDB;