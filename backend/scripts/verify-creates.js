// Verification of CREATE endpoints for a logged-in Gym Admin.
const BASE = "http://localhost:5000/api";

async function login(email, password) {
    const res = await fetch(`${BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!data.success) throw new Error("login failed: " + data.message);
    return data.token;
}

async function getFirstBranch(token) {
    const res = await fetch(`${BASE}/branches`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    const list = data.data || data.branches || [];
    return list.length ? list[0]._id : null;
}

async function post(token, path, body, label) {
    const res = await fetch(`${BASE}${path}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    const ok = res.status >= 200 && res.status < 300;
    console.log(
        `${label}: HTTP ${res.status} -> ${ok ? "✅" : "❌"} ${data.message || ""}`
    );
    return { ok, status: res.status, data };
}

(async () => {
    try {
        const token = await login("manju@gmail.com", "Password@123");
        console.log("Logged in as Gym Admin\n");

        const branchId = await getFirstBranch(token);
        console.log("Using branchId:", branchId, "\n");

        const food = await post(
            token,
            "/foods",
            {
                name: "Test Chicken Breast",
                category: "Protein",
                unit: "100g",
                calories: 165,
                protein: 31,
                carbs: 0,
                fats: 3.6,
            },
            "POST /foods"
        );

        const branch = await post(
            token,
            "/branches",
            {
                branchName: "Test Branch " + Date.now(),
                address: "123 Test St",
                phone: "1234567890",
                email: "branch" + Date.now() + "@test.com",
            },
            "POST /branches"
        );

        const payment = await post(
            token,
            "/payments",
            {
                amount: 1200,
                paymentMethod: "Cash",
                description: "Test payment",
            },
            "POST /payments"
        );

        const exercise = await post(
            token,
            "/exercises",
            {
                name: "Test Bench Press",
                muscleGroup: "Chest",
                equipment: "Dumbbell",
                category: "Strength",
                difficulty: "Intermediate",
                branch: branchId,
                duration: 30,
                caloriesBurned: 150,
            },
            "POST /exercises"
        );

        const diet = await post(
            token,
            "/diets",
            {
                title: "Test Bulk Plan",
                goal: "Muscle Gain",
                calories: 2800,
                protein: 180,
                carbs: 300,
                fats: 90,
            },
            "POST /diets"
        );

        console.log("\nSummary:", {
            food: food.ok,
            branch: branch.ok,
            payment: payment.ok,
            exercise: exercise.ok,
            diet: diet.ok,
        });
    } catch (e) {
        console.error("ERROR:", e.message);
    }
})();