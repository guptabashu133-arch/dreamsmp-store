// Fills data/recent.json with the latest store purchases (username + item only).
// Needs the Tebex plugin secret in the TEBEX_SECRET environment variable (GitHub repo secret).
import { writeFileSync } from 'node:fs';
const secret = process.env.TEBEX_SECRET;
if (!secret) { console.log('TEBEX_SECRET not set, skipping'); process.exit(0); }
const r = await fetch('https://plugin.tebex.io/payments', { headers: { 'X-Tebex-Secret': secret } });
if (!r.ok) { console.error('Tebex API error', r.status); process.exit(1); }
const j = await r.json();
const list = (Array.isArray(j) ? j : j.data || [])
  .filter(p => (p.status || 'Complete') === 'Complete' && p.player?.name)
  .slice(0, 12)
  .map(p => ({ name: p.player.name, item: (p.packages || []).map(k => k.name).join(', ') || 'Purchase', date: p.date }));
writeFileSync('data/recent.json', JSON.stringify(list, null, 1));
console.log('wrote', list.length, 'purchases');
