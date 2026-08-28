// Diagnostic: login as gym admin and probe each failing endpoint.
const BASE = "http://localhost:5000";

async function main() {
    const login = await (await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "manju@gmail.com", password: "Password@123" }),
    })).json();
    if (!login.success) { console.log("LOGIN FAILED:", login.message); process.exit(1); }
    const token = login.token;
    console.log("LoggedIn:", login.user.fullName, "| perms:", (login.user.permissions || []).length);
    const h = { Authorization: `Bearer ${token}` };

    const endpoints = [
        ["GET", "/api/branches"],
        ["GET", "/api/users"],
        ["GET", "/api/roles"],
        ["GET", "/api/workouts"],
        ["GET", "/api/diets"],
        ["GET", "/api/foods"],
        ["GET", "/api/payments"],
        ["GET", "/api/members"],
    ];
    for (const [m, p] of endpoints) {
        try {
            const r = await fetch(BASE + p, { method: m, headers: h });
            const d = await r.json();
            console.log(`${m} ${p} -> ${r.status}`, d.success ? "OK" : ("ERR: " + d.message));
            if (!d.success) console.log("   body:", JSON.stringify(d).slice(0, 300));
        } catch (e) {
            console.log(`${m} ${p} -> THREW`, e.message);
        }
    }
    process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });