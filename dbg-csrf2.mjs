const base = "http://localhost:3000";
const csrfRes = await fetch(`${base}/api/auth/csrf`);
const csrfData = await csrfRes.json();
const cookies = typeof csrfRes.headers.getSetCookie === "function" ? csrfRes.headers.getSetCookie() : [csrfRes.headers.get("set-cookie")].filter(Boolean);
const cookieHeader = cookies.map((c) => c.split(";")[0]).join("; ");
const cookieCsrfs = cookies.filter((c) => c.includes("next-auth.csrf-token"));
const tokenFromCookie = cookieCsrfs.length ? cookieCsrfs[0].split("=")[1]?.split(".")[0] : undefined;
const csrfToken = csrfData.token || tokenFromCookie;
console.log("JSON:", JSON.stringify(csrfData));
console.log("SENT_TOKEN:", csrfToken);
console.log("COOKIE_HDR:", cookieHeader.slice(0, 120));
const form = new URLSearchParams();
form.set("csrfToken", csrfToken);
form.set("email", "nonexistent@test.com");
form.set("password", "x");
const loginRes = await fetch(`${base}/api/auth/callback/credentials`, {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookieHeader },
  body: form.toString(),
  redirect: "manual",
});
console.log("BODY:", (await loginRes.text()).slice(0, 300));
