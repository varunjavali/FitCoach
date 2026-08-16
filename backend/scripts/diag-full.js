// Full diagnostic: login as gym admin, hit every endpoint the user mentioned, print results.
const BASE = "http://localhost:5000";

async function call(method, path, token, body) {
    const res = await fetch(`${BASE}${path}`, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    let data = null;
    try { data = await res.json(); } catch { }
    const msg = data && (data.message || (data.error && data.error.message)) || "";
    const success = data && (data.success === true || data.data !== undefined || Array.isArray(data.data));
    return { status: res.status, success, msg, data };
}

(async () => {
    try {
        const login = await call("POST", "/api/auth/login", null, {
            email: "manju@gmail.com",
            password: "Password@123",
        });
        if (!login.success) {
            console.log("LOGIN FAILED:", login.status, login.msg);
            return;
        }
        const token = login.data.token;
        const me = login.data.user || login.data.data || {};
        console.log("LOGGED IN. role=", me.role, "gym=", me.gym, "permissions=", JSON.stringify(me.permissions));
        console.log("");

        const endpoints = [
            ["GET", "/api/roles"],
            ["GET", "/api/users"],
            ["GET", "/api/branches"],
            ["GET", "/api/workouts"],
            ["GET", "/api/exercises"],
            ["GET", "/api/diets"],
            ["GET", "/api/foods"],
            ["GET", "/api/payments"],
            ["GET", "/api/members"],
            ["GET", "/api/memberships"],
            ["GET", "/api/dashboard"],
        ];

        for (const [m, p] of endpoints) {
            const r = await call(m, p, token);
            console.log(`${m} ${p} -> ${r.status} ${r.success ? "OK" : "FAIL"} ${r.msg}`);
        }

        console.log("\n--- POST tests ---");
        const branch = await call("POST", "/api/branches", token, {
            branchName: "Diag Branch " + Date.now(),
            address: "x", phone: "123", email: "b" + Date.now() + "@x.com",
        });
        console.log(`POST /api/branches -> ${branch.status} ${branch.success ? "OK" : "FAIL"} ${branch.msg}`);

        const food = await call("POST", "/api/foods", token, {
            name: "Diag Food " + Date.now(), category: "Protein", unit: "100g",
            calories: 100, protein: 10, carbs: 5, fats: 2,
        });
        console.log(`POST /api/foods -> ${food.status} ${food.success ? "OK" : "FAIL"} ${food.msg}`);

        const pay = await call("POST", "/api/payments/collect", token, {
            amount: 500, paymentMethod: "Cash", description: "diag",
        });
        console.log(`POST /api/payments/collect -> ${pay.status} ${pay.success ? "OK" : "FAIL"} ${pay.msg}`);

        const diet = await call("POST", "/api/diets", token, {
            title: "Diag Diet " + Date.now(), goal: "Maintenance", calories: 2000,
            protein: 100, carbs: 200, fats: 60,
        });
        console.log(`POST /api/diets -> ${diet.status} ${diet.success ? "OK" : "FAIL"} ${diet.msg}`);

    } catch (e) {
        console.error("ERROR:", e.message);
    }
})();