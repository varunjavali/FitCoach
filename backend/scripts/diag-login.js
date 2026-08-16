// Debug raw login response
fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "manju@gmail.com", password: "Password@123" }),
})
    .then((r) => r.json())
    .then((d) => {
        console.log("KEYS:", Object.keys(d));
        console.log("PREVIEW:", JSON.stringify(d).slice(0, 600));
    })
    .catch((e) => console.log("ERR", e.message));