// Diagnostic: login as gym admin and attempt the failing CREATE operations.
const BASE = "http://localhost:5000";

async function main() {
    const login = await (await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "manju@gmail.com", password: "Password@123" }),
    })).json();
    const token = login.token;
    const h = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

    // get a member id + branch id + role id
    const members = await (await fetch(`${BASE}/api/members?limit=1`, { headers: h })).json();
    const branches = await (await fetch(`${BASE}/api/branches`, { headers: h })).json();
    const roles = await (await fetch(`${BASE}/api/roles`, { headers: h })).json();
    const member = members.data && members.data[0];
    const branch = branches.data && branches.data[0];
    const role = roles.data && roles.data[0];
    console.log("member:", member && member._id, "| branch:", branch && branch._id, "| role:", role && role._id);

    // CREATE FOOD
    const foodPayload = {
        name: "Test Apple", mealType: "Breakfast", calories: 95, protein: 0.5, carbs: 25, fats: 0.3,
        category: "Whole Foods", quantity: 100, unit: "grams",
    };
    const foodRes = await fetch(`${BASE}/api/foods`, { method: "POST", headers: h, body: JSON.stringify(foodPayload) });
    const foodData = await foodRes.json();
    console.log("CREATE FOOD ->", foodRes.status, foodData.success ? "OK" : ("ERR: " + foodData.message), foodData.error || "");

    // CREATE PAYMENT
    const payPayload = {
        member: member ? member._id : undefined,
        amount: 500, paymentMethod: "Cash", description: "test", paymentDate: new Date().toISOString(),
    };
    const payRes = await fetch(`${BASE}/api/payments/collect`, { method: "POST", headers: h, body: JSON.stringify(payPayload) });
    const payData = await payRes.json();
    console.log("CREATE PAYMENT ->", payRes.status, payData.success ? "OK" : ("ERR: " + payData.message), payData.error || "");

    // CREATE BRANCH
    const brPayload = { branchName: "Test Branch " + Date.now(), email: "b@b.com", phone: "9999999999", city: "X" };
    const brRes = await fetch(`${BASE}/api/branches`, { method: "POST", headers: h, body: JSON.stringify(brPayload) });
    const brData = await brRes.json();
    console.log("CREATE BRANCH ->", brRes.status, brData.success ? "OK" : ("ERR: " + brData.message), brData.error || "");

    process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });