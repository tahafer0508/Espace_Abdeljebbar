// Test (temporaire) : crée un utilisateur de test + simule le login complet NextAuth v4
// Usage : node test-status-login.mjs [STATUS]  (défaut SUSPENDED ; ACTIVE doit réussir)
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const status = process.argv[2] || 'SUSPENDED';
const base = 'http://localhost:3000';
const email = `tsc+${Date.now()}@test.com`;

async function main() {
  const passwordHash = await bcrypt.hash('Test1234!', 12);
  const user = await prisma.user.create({
    data: { email, passwordHash, firstName: 'T', lastName: 'S', role: 'STUDENT', status },
  });
  console.log(`USER_CREATED ${user.id} ${status}`);

  // 1) Récupérer le token CSRF : JSON body sinon depuis le cookie
  const csrfRes = await fetch(`${base}/api/auth/csrf`);
  const csrfData = await csrfRes.json();
  const cookies =
    typeof csrfRes.headers.getSetCookie === 'function'
      ? csrfRes.headers.getSetCookie()
      : [csrfRes.headers.get('set-cookie')].filter(Boolean);
  const cookieHeader = cookies
    .map((c) => {
      const part = c.split(';')[0]; // name=value
      const idx = part.indexOf('=');
      return `${part.slice(0, idx)}=${decodeURIComponent(part.slice(idx + 1))}`;
    })
    .join('; ');
  const cookieCsrfs = cookies.filter((c) => c.includes('next-auth.csrf-token'));
  const tokenFromCookie = cookieCsrfs.length
    ? decodeURIComponent(cookieCsrfs[0].split(';')[0].split('=')[1]).split('|')[0]
    : undefined;
  // Le champ de la réponse JSON est `csrfToken` (pas `token`)
  const csrfToken = csrfData.csrfToken || tokenFromCookie;
  console.log('CSRF_TOKEN_PRESENT', !!csrfToken, '| COOKIE_PRESENT', cookieCsrfs.length > 0);

  // 2) POST callback avec json:true → NextAuth renvoie {url,status,ok} au lieu de 302
  const form = new URLSearchParams();
  form.set('csrfToken', csrfData.token);
  form.set('email', email);
  form.set('password', 'Test1234!');
  form.set('json', 'true');

  const loginRes = await fetch(`${base}/api/auth/callback/credentials`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Cookie: cookieHeader,
    },
    body: form.toString(),
    redirect: 'manual',
  });

  const bodyText = await loginRes.text();
  let result;
  try {
    result = JSON.parse(bodyText);
  } catch {
    result = { raw: bodyText.slice(0, 200), location: loginRes.headers.get('location') };
  }

  const url = result.url || '';
  const errParam = new URL(url, base).searchParams.get('error');
  console.log('LOGIN_HTTP_STATUS', loginRes.status, result.status ?? '');
  console.log('LOGIN_URL', url);
  console.log('LOGIN_ERROR_PARAM', errParam);
  console.log(
    status === 'ACTIVE'
      ? `VERDICT: ${url.includes('error') ? 'ÉCHEC (inattendu)' : 'OK — connexion active'}`
      : `VERDICT: ${url.includes('error') ? 'OK — bloqué (' + errParam + ')' : 'ÉCHEC (pas bloqué!)'}`
  );

  // 3) Nettoyage
  await prisma.user.delete({ where: { id: user.id } });
  console.log('USER_CLEANED');
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error('ERROR', e.message);
  try { await prisma.user.deleteMany({ where: { email } }); } catch {}
  process.exit(1);
});
