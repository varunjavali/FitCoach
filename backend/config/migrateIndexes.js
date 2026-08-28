const mongoose = require("mongoose");

async function migrateIndexes() {
    try {
        const db = mongoose.connection.db;
        if (!db) {
            console.log("Migration skipped: Database connection not ready.");
            return;
        }

        // 1. Inspect and drop obsolete membershipNumber_1 index from memberships collection
        try {
            const membershipIndexes = await db.collection("memberships").indexes();
            const hasObsoleteMembershipIndex = membershipIndexes.some(idx => idx.name === "membershipNumber_1");

            if (hasObsoleteMembershipIndex) {
                await db.collection("memberships").dropIndex("membershipNumber_1");
                console.log("[Migration] Successfully dropped obsolete index 'membershipNumber_1' from 'memberships' collection.");
            } else {
                console.log("[Migration] Index 'membershipNumber_1' already removed from 'memberships'.");
            }
        } catch (err) {
            console.log("[Migration] Membership index check/drop note:", err.message);
        }

        // 2. Inspect and drop obsolete paymentNumber_1 and receiptNumber_1 indexes from payments collection
        try {
            const paymentIndexes = await db.collection("payments").indexes();

            const hasObsoletePaymentIndex = paymentIndexes.some(idx => idx.name === "paymentNumber_1");
            if (hasObsoletePaymentIndex) {
                await db.collection("payments").dropIndex("paymentNumber_1");
                console.log("[Migration] Successfully dropped obsolete index 'paymentNumber_1' from 'payments' collection.");
            } else {
                console.log("[Migration] Index 'paymentNumber_1' already removed from 'payments'.");
            }

            const hasObsoleteReceiptIndex = paymentIndexes.some(idx => idx.name === "receiptNumber_1");
            if (hasObsoleteReceiptIndex) {
                await db.collection("payments").dropIndex("receiptNumber_1");
                console.log("[Migration] Successfully dropped obsolete index 'receiptNumber_1' from 'payments' collection.");
            } else {
                console.log("[Migration] Index 'receiptNumber_1' already removed from 'payments'.");
            }
        } catch (err) {
            console.log("[Migration] Payment index check/drop note:", err.message);
        }
    } catch (err) {
        console.error("[Migration Error]", err.message);
    }
}

module.exports = migrateIndexes;
