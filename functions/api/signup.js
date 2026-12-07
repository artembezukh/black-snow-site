// Black Snow waiting list. Cloudflare Pages Function, D1 binding name: DB.
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export async function onRequestPost({ request, env }) {
  let b;
  try { b = await request.json(); } catch (e) { return json({ ok: false }, 400); }
  if (b.company) return json({ ok: true }); // filled only by scripts
  const email = String(b.email || '').trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ ok: false }, 400);
  const origin = request.headers.get('origin') || '';
  if (origin && !/^https:\/\/(www\.)?black-snow\.ch$/.test(origin)) return json({ ok: false }, 403);
  const country = (request.cf && request.cf.country) || '';
  const age = Number(b.age) || 0;
  const src = String(b.src || '').slice(0, 40);
  const consent = String(b.consent || '').slice(0, 300);
  try {
    await env.DB.prepare(
      'INSERT INTO signups (email, created_at, country, age_confirmed, source, consent_text) VALUES (?1, ?2, ?3, ?4, ?5, ?6) ON CONFLICT(email) DO NOTHING'
    ).bind(email, new Date().toISOString(), country, age, src, consent).run();
  } catch (e) { return json({ ok: false }, 500); }
  return json({ ok: true });
}

export const onRequest = () => json({ ok: false }, 405);
