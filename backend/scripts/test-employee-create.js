// Verify gym-admin can create an employee (the previously failing flow).
const BASE = "http://localhost:5000";

async function main() {
    // 1) Login as gym admin
    const login = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "manju@gmail.com", password: "Password@123" }),
    });
    const auth = await login.json();
    if (!auth.success) {
        console.log("LOGIN FAILED:", auth.message);
        process.exit(1);
    }
    const token = auth.token;
    console.log("Login OK as", auth.user.fullName);

    // 2) Fetch roles + branches to pick valid IDs
    const rolesRes = await fetch(`${BASE}/api/roles`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    const rolesData = await rolesRes.json();
    const roles = rolesData.data || rolesData.roles || [];
    const trainerRole = roles.find((r) => r.name === "Trainer") || roles[0];
    console.log("Picked role:", trainerRole?.name);

    const branchesRes = await fetch(`${BASE}/api/branches`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    const branchesData = await branchesRes.json();
    const branches = branchesData.data || [];
    const branch = branches[0];
    console.log("Picked branch:", branch?.branchName);

    if (!trainerRole || !branch) {
        console.log("Missing role or branch - cannot test create");
        process.exit(1);
    }

    // 3) Create employee (mirror the frontend payload, which includes gym)
    const payload = {
        firstName: "Test",
        lastName: "Employee",
        email: `testemp${Date.now()}@gmail.com`,
        phone: "9" + Math.floor(100000000 + Math.random() * 899999999),
        password: "Password@123",
        gym: auth.user.gym,
        role: trainerRole._id,
        branch: branch._id,
        designation: "Trainer",
    };
    const createRes = await fetch(`${BASE}/api/users`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
    });
    const created = await createRes.json();
    console.log("Create employee status:", createRes.status);
    console.log("Create employee result:", created.success ? "✅ SUCCESS" : "❌ FAILED", created.message);
    process.exit(created.success ? 0 : 1);
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});