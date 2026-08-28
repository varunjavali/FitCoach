require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const mongoose = require("mongoose");

async function main() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected. Dropping ALL collections (full clean slate)...");

    const collections = await mongoose.connection.db.listCollections().toArray();
    for (const c of collections) {
        await mongoose.connection.db.dropCollection(c.name);
        console.log(`  dropped: ${c.name}`);
    }

    const remaining = await mongoose.connection.db.listCollections().toArray();
    console.log(`\nDone. Remaining collections: ${remaining.length}`);

    await mongoose.disconnect();
    process.exit(0);
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});