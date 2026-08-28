async function main() {
    const base = "http://localhost:5000";
    const login = await fetch(`${base}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "limits@gmail.com", password: "Password@123" }),
    });
    const ld = await login.json();
    const codes = (ld.user.permissions || []).map((p) => p.code);
    console.log("USER_CREATE:", codes.includes("USER_CREATE"));
    console.log("USER_VIEW:", codes.includes("USER_VIEW"));
    console.log("MEMBER_CREATE:", codes.includes("MEMBER_CREATE"));
    console.log("DASHBOARD_VIEW:", codes.includes("DASHBOARD_VIEW"));
    console.log("Total codes:", codes.length);
    process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });