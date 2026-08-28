// Print top-level response shape + array field for key endpoints
const BASE = "http://localhost:5000";

async function shape(path, token) {
    const res = await fetch(`${BASE}${path}`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    const d = await res.json();
    const keys = Object.keys(d);
    let arrField = keys.find((k) => Array.isArray(d[k]));
    let arrLen = arrField ? d[arrField].length : "n/a";
    console.log(`${path} -> keys=[${keys.join(",")}] arrayField=${arrField} len=${arrLen}`);
}

(async () => {
    const login = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "manju@gmail.com", password: "Password@123" }),
    }).then((r) => r.json());
    const token = login.token;
    for (const p of [
        "/api/foods",
        "/api/diets",
        "/api/workouts",
        "/api/exercises",
        "/api/payments",
        "/api/branches",
        "/api/roles",
        "/api/users",
    ]) {
        await shape(p, token);
    }
})();