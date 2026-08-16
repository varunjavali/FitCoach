// Final verification: test gym admin login via API
async function verify() {
  // Test manju@gmail.com
  const res1 = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "manju@gmail.com", password: "Password@123" })
  });
  const data1 = await res1.json();
  console.log("manju@gmail.com login:", data1.success ? "✅ SUCCESS" : "❌ FAILED", data1.message);
  if (data1.user) {
    console.log("  User:", data1.user.fullName, "| Role:", data1.user.role?.name);
  }

  // Test limits@gmail.com
  const res2 = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "limits@gmail.com", password: "Password@123" })
  });
  const data2 = await res2.json();
  console.log("\nlimits@gmail.com login:", data2.success ? "✅ SUCCESS" : "❌ FAILED", data2.message);
  if (data2.user) {
    console.log("  User:", data2.user.fullName, "| Role:", data2.user.role?.name);
  }

  // Test ajay@gmail.com
  const res3 = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "ajay@gmail.com", password: "Password@123" })
  });
  const data3 = await res3.json();
  console.log("\najay@gmail.com login:", data3.success ? "✅ SUCCESS" : "❌ FAILED", data3.message);
  if (data3.user) {
    console.log("  User:", data3.user.fullName, "| Role:", data3.user.role?.name);
  }
}
verify().catch(console.error);
