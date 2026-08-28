require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const mongoose = require("mongoose");
const Gym = require("./models/Gym");
const User = require("./models/User");
require("./models/Member");
require("./models/Membership");
require("./models/Payment");
require("./models/Attendance");

const BASE = "http://localhost:5000";
const ADMIN_EMAIL = "manju@gmail.com";
const ADMIN_PASSWORD = "Password@123";

async function login(email, password) {
    const res = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    const token = data?.token || data?.data?.token;
    if (!token) throw new Error(`Login failed for ${email}: ${JSON.stringify(data)}`);
    return token;
}

function fmt(n) {
    return Number(n || 0).toLocaleString("en-IN");
}

async function main() {
    // 1) Get a valid token (dashboard only requires authMiddleware, gym is a query param)
    const token = await login(ADMIN_EMAIL, ADMIN_PASSWORD);
    console.log(`Logged in as ${ADMIN_EMAIL}\n`);

    // 2) List all gyms
    await mongoose.connect(process.env.MONGO_URI);
    const gyms = await Gym.find({}).sort({ createdAt: 1 });
    console.log(`Found ${gyms.length} gym(s)\n`);

    for (const g of gyms) {
        const res = await fetch(
            `${BASE}/api/dashboard?gym=${g._id}`,
            { headers: { Authorization: `Bearer ${token}` } }
        );
        const body = await res.json();
        if (!res.ok || !body.success) {
            console.log(`Gym: ${g.gymName} (${g._id}) -> ERROR ${res.status}: ${body.message || ""}`);
            continue;
        }
        const d = body.data;
        console.log(`========================================================`);
        console.log(`Gym: ${g.gymName}  (${g._id})`);
        console.log(`  gymCode            : ${g.gymCode || "N/A"}`);
        console.log(`  status             : ${g.status || "N/A"}`);
        console.log(`  -----------------------------------------------------`);
        console.log(`  Members            : total=${fmt(d.members.total)} active=${fmt(d.members.active)} expired=${fmt(d.members.expired)} pending=${fmt(d.members.pending)}`);
        console.log(`  Attendance today   : ${fmt(d.attendance.today)}`);
        console.log(`  Workouts today     : ${fmt(d.workouts.today)}`);
        console.log(`  Diets today        : ${fmt(d.diets.today)}`);
        console.log(`  Progress this month: ${fmt(d.progress.thisMonth)}`);
        console.log(`  -----------------------------------------------------`);
        console.log(`  Revenue            : today=${fmt(d.payments.todayCollection)} monthly=${fmt(d.payments.monthlyRevenue)} total=${fmt(d.payments.totalRevenue)}`);
        console.log(`  Pending amount     : ${fmt(d.payments.pendingAmount)}`);
        console.log(`  Transactions       : ${fmt(d.payments.totalTransactions)}`);
        console.log(``);
    }

    await mongoose.disconnect();
    process.exit(0);
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});