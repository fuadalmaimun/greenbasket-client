// Creates the demo Admin / Store Manager / Customer accounts through
// the real Register API. Run while the client is running:
//   node scripts/create-demo-users.mjs
// Change these demo passwords before submission and re-run with env:
//   ADMIN_PASSWORD=... MANAGER_PASSWORD=... CUSTOMER_PASSWORD=... node scripts/create-demo-users.mjs
const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

const users = [
  {
    name: "Admin",
    email: process.env.ADMIN_EMAIL || "admin@greenbasket.com",
    password: process.env.ADMIN_PASSWORD || "GreenAdmin@2026",
    role: "customer", // becomes admin because the email matches ADMIN_EMAIL
  },
  {
    name: "Store Manager",
    email: process.env.MANAGER_EMAIL || "manager@greenbasket.com",
    password: process.env.MANAGER_PASSWORD || "GreenManager@2026",
    role: "store-manager",
    storeName: "GreenFarm Store",
  },
  {
    name: "Fuad Al Maimun",
    email: process.env.CUSTOMER_EMAIL || "customer@greenbasket.com",
    password: process.env.CUSTOMER_PASSWORD || "GreenCustomer@2026",
    role: "customer",
  },
];

for (const user of users) {
  const res = await fetch(`${base}/api/auth/sign-up/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: base },
    body: JSON.stringify(user),
  });
  const text = await res.text();
  console.log(user.email, res.status, res.ok ? "created" : text.slice(0, 160));
}

console.log("\nNote: the Store Manager starts as pending.");
console.log("Login as Admin > Manage Users > Approve to activate the store.");
