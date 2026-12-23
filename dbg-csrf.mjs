const base = "http://localhost:3000";
const csrfRes = await fetch(`${base}/api/auth/csrf`);
const d = await csrfRes.json();
const cookies = typeof csrfRes.headers.getSetCookie === "function" ? csrfRes.headers.getSetCookie() : [csrfRes.headers.get("set-cookie")];
console.log("TOKEN", d.token ? d.token.slice(0,12)+"..." : d.token);
console.log("COOKIES:");
cookies.forEach(c => console.log("  ", c.split(";")[0].slice(0,60)));
