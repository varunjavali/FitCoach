const mongoose = require("./backend/node_modules/mongoose");

const MONGO_URI = "mongodb+srv://varun:varun07@varun.gh1mh9v.mongodb.net/?appName=varun&compressors=zlib";

async function reset() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Connected to MongoDB");

        // Register all models to ensure collections are recognized
        const models = [
            "./backend/models/User",
            "./backend/models/Gym",
            "./backend/models/Branch",
            "./backend/models/Role",
            "./backend/models/Permission",
            "./backend/models/RolePermission",
            "./backend/models/Member",
            "./backend/models/MembershipPlan",
            "./backend/models/Membership",
            "./backend/models/Attendance",
            "./backend/models/Payment",
            "./backend/models/Expense",
            "./backend/models/Workout",
            "./backend/models/Exercise",
            "./backend/models/Diet",
            "./backend/models/Food",
            "./backend/models/Progress",
            "./backend/models/Inventory",
            "./backend/models/Supplier",
            "./backend/models/Purchase",
            "./backend/models/PurchaseReturn",
            "./backend/models/Sale",
            "./backend/models/StockMovement",
            "./backend/models/SuperAdmin",
            "./backend/models/AuditLog",
            "./backend/models/Notification",
            "./backend/models/CloudStorage",
            "./backend/models/License",
            "./backend/models/SupportTicket",
            "./backend/models/SystemSetting",
            "./backend/models/GymSubscription",
            "./backend/models/Plan",
            "./backend/models/ErpPayment",
            "./backend/models/ErpInvoice",
            "./backend/models/Client",
            "./backend/models/Chat",
            "./backend/models/Conversation",
            "./backend/models/Trainer",
        ];

        const loadedModels = [];
        for (const m of models) {
            try {
                const model = require(m);
                loadedModels.push(model);
                console.log(`  Loaded: ${model.modelName}`);
            } catch (e) {
                console.log(`  Skip: ${m} (${e.message})`);
            }
        }

        // Drop all collections
        const collections = await mongoose.connection.db.collections();
        console.log(`\nDropping ${collections.length} collections...`);

        for (const collection of collections) {
            const name = collection.collectionName;
            // Never drop system collections
            if (name.startsWith("system.")) continue;
            await collection.drop().catch(() => { });
            console.log(`  Dropped: ${name}`);
        }

        console.log("\n=== ALL DATA DELETED SUCCESSFULLY ===");
        console.log("Database is now empty. Run the seeder to repopulate.");
        await mongoose.disconnect();
    } catch (err) {
        console.error("ERROR:", err);
        process.exit(1);
    }
}

reset();