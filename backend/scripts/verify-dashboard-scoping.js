require("dotenv").config({ path: require("path").join(__dirname, ".env") });

const BASE = "http://localhost:5000";

async function login(email, password) {
    const res = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    const token = data?.token || data?.data?.token;
    if (!token) throw new Error(`Login failed for ${email}: ${JSON.stringify(data)}`);
    return { token, gym: data?.data?.user?.gym?.gymName || data?.user?.gym?.gymName || "?" };
}

async function main() {
    console.log("=== Frontend-style call: GET /api/dashboard (NO gym param) ===\n");
    for (const [email, pw] of [["manju@gmail.com", "Password@123"], ["limits@gmail.com", "Password@123"]]) {
        const { token, gym } = await login(email, pw);
        const res = await fetch(`${BASE}/api/dashboard`, { headers: { Authorization: `Bearer ${token}` } });
        const body = await res.json();
        const d = body.data;
        console.log(`Logged in as ${email} (gym: ${gym})`);
        console.log(`  -> Total Members shown: ${d?.members?.total}  (active ${d?.members?.active})`);
        console.log(`  -> This should equal ONLY their own gym's count, NOT the cross-gym union.\n`);
    }
    process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });