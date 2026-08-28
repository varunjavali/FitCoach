async function testSuperAdmin() {
  try {
    const loginRes = await fetch("http://localhost:5000/api/super-admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "test@superadmin.com", password: "password123" })
    });
    const loginData = await loginRes.json();
    console.log("Login Success:", loginData.success);
    console.log("Token:", loginData.token);
    
    if (!loginData.success) {
      console.log("Login Error:", loginData);
      return;
    }

    const statsRes = await fetch("http://localhost:5000/api/super-admin/dashboard-stats", {
      headers: { Authorization: `Bearer ${loginData.token}` }
    });
    
    const statsData = await statsRes.json();
    console.log("Dashboard Stats Success:", statsData.success);
    if (!statsData.success) {
      console.log("Stats Error:", statsData);
    }
  } catch (err) {
    console.error("Error:", err);
  }
}
testSuperAdmin();
