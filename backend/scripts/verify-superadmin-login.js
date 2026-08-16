async function main() {
    const res = await fetch("http://localhost:5000/api/super-admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "admin@fitcoach.com", password: "Admin@123" }),
    });
    const text = await res.text();
    try {
        const data = JSON.parse(text);
        if (data.success) {
            console.log("LOGIN OK");
            console.log("  email:", data.admin && data.admin.email);
            console.log("  id   :", data.admin && data.admin._id);
            console.log("  token:", data.token ? "present" : "MISSING");
        } else {
            console.log("LOGIN FAILED:", JSON.stringify(data));
        }
    } catch (e) {
        console.log("NON-JSON RESPONSE (status " + res.status + "):");
        console.log(text.slice(0, 300));
    }
    process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });