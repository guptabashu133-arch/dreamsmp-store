/* DreamSMP Store core: layout, login, cart, Tebex checkout, item icons, tooltips */
(() => {
const D = window.DS;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const usd = n => '$' + Number(n).toFixed(2);
const inr = n => '≈ ₹' + Math.round(n * D.inr).toLocaleString('en-IN');
const page = document.body.dataset.page || '';

/* ---------------- item icons ---------------- */
const T = n => `img/tex/${n}.png`;
const ALIAS = { crossbow: 'crossbow_standby', enchanted_golden_apple: 'golden_apple' };
const BLOCKS = {
  obsidian: ['obsidian', 'obsidian'], glowstone: ['glowstone', 'glowstone'], spawner: ['spawner', 'spawner'],
  respawn_anchor: ['respawn_anchor_top_off', 'respawn_anchor_side4'], oak_log: ['oak_log_top', 'oak_log'],
  beacon: ['beacon', 'beacon'], netherite_block: ['netherite_block', 'netherite_block'], gold_block: ['gold_block', 'gold_block'], emerald_block: ['emerald_block', 'emerald_block'],
  shulker_box: ['shulker_top', 'shulker_side'], chest: ['chest_top', 'chest_front'], cactus: ['cactus_top', 'cactus_side'], basalt: ['basalt_top', 'basalt_side'], grass_block: ['grass_block_top', 'grass_block_side']
};
const GLINT_ALWAYS = /^(enchanted_golden_apple|nether_star|breeze_rod|experience_bottle|end_crystal)$/;
let cubeN = 0;
function cube(top, side) {
  const id = 'c' + (++cubeN);
  return `<svg class="cube" viewBox="0 0 100 112" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%">
    <g style="image-rendering:pixelated">
    <image href="${T(top)}" width="1" height="1" preserveAspectRatio="none" transform="matrix(43,25,-43,25,50,6)"/>
    <image href="${T(side)}" width="1" height="1" preserveAspectRatio="none" transform="matrix(43,25,0,50,7,31)"/>
    <image href="${T(side)}" width="1" height="1" preserveAspectRatio="none" transform="matrix(43,-25,0,50,50,56)"/>
    </g>
    <polygon points="7,31 50,56 50,106 7,81" fill="#000" opacity=".22"/>
    <polygon points="50,56 93,31 93,81 50,106" fill="#000" opacity=".4"/>
  </svg>`;
}
const KEY = ['.XXXX...........','XLLLLX..........','XL..HXXXXXXXXXX.','XL..HLLLLLLLLLLX','XH..HHHHHHHHHHHX','XHHHHXXXXHHXHHX.','.XXXX...XHHXHHX.','........XXX.XXX.'];
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1))); return `rgb(${c})`; }
function keyIcon(color, cls = '') {
  const col = { X: shade(color, .35), H: color, L: shade(color, 1.45) };
  let r = '';
  KEY.forEach((row, y) => [...row].forEach((ch, x) => { if (col[ch]) r += `<rect x="${x}" y="${y + 4}" width="1.02" height="1.02" fill="${col[ch]}"/>`; }));
  return `<span class="ico keyi ${cls}"><svg viewBox="0 0 16 16" shape-rendering="crispEdges" style="width:100%;height:100%;transform:rotate(-38deg);filter:drop-shadow(0 0 6px ${color}88)">${r}</svg></span>`;
}
function icon(item, glint, cls = '', mob) {
  if (item.startsWith('key:')) return keyIcon(item.slice(4), cls);
  if (item === 'spawner' && mob) return `<span class="ico ${cls}" style="position:relative">${cube(...BLOCKS.spawner)}<img src="${T(mob + '_spawn_egg')}" alt="" onerror="this.remove()" style="position:absolute;right:-4%;bottom:-4%;width:52%;height:52%;image-rendering:pixelated;filter:drop-shadow(0 1px 1px #000)"></span>`;
  if (BLOCKS[item]) return `<span class="ico ${cls}">${cube(...BLOCKS[item])}</span>`;
  const f = T(ALIAS[item] || item);
  const g = glint || GLINT_ALWAYS.test(item);
  return `<span class="ico ${g ? 'glint' : ''} ${cls}" style="--m:url('${new URL(f, location.href).href}')"><img src="${f}" alt="" loading="lazy"></span>`;
}

/* ---------------- tooltips ---------------- */
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const ONE = /^(mending|infinity|aqua_affinity|channeling|flame|multishot|silk_touch)$/;
const enchName = e => e.split('_').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
function enchLines(str) {
  if (!str) return [];
  return str.split(',').map(s => s.trim()).filter(Boolean).map(s => {
    const [k, v] = s.split(' ');
    return enchName(k) + (ONE.test(k) && v === '1' ? '' : ' ' + (ROMAN[+v] || v));
  });
}
const prettyItem = id => id.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
function tipAttr({ name, item, ench, color, extra }) {
  const d = { n: name || prettyItem(item), e: ench || '', c: color || '', x: extra || '' };
  return `data-tip="${esc(JSON.stringify(d))}"`;
}
const tip = document.createElement('div'); tip.id = 'tip'; tip.hidden = true; document.body.appendChild(tip);
function showTip(el, x, y) {
  let d; try { d = JSON.parse(el.dataset.tip); } catch { return; }
  const lines = enchLines(d.e);
  tip.innerHTML = `<div class="tn" style="${d.c ? 'color:' + d.c : (lines.length ? 'color:#55ffff' : '')}">${esc(d.n)}</div>` +
    lines.map(l => `<div class="te">${esc(l)}</div>`).join('') + (d.x ? `<div style="margin-top:4px">${d.x}</div>` : '');
  tip.hidden = false; moveTip(x, y);
}
function moveTip(x, y) {
  const w = tip.offsetWidth, h = tip.offsetHeight;
  let l = x + 16, t = y - 10;
  if (l + w > innerWidth - 8) l = x - w - 16;
  if (t + h > innerHeight - 8) t = innerHeight - h - 8;
  tip.style.left = Math.max(8, l) + 'px'; tip.style.top = Math.max(8, t) + 'px';
}
document.addEventListener('mouseover', e => { const el = e.target.closest('[data-tip]'); if (el) showTip(el, e.clientX, e.clientY); });
document.addEventListener('mousemove', e => { if (!tip.hidden) { if (!e.target.closest('[data-tip]')) tip.hidden = true; else moveTip(e.clientX, e.clientY); } });
document.addEventListener('touchstart', e => { const el = e.target.closest('[data-tip]'); if (el) { const t = e.touches[0]; showTip(el, t.clientX, t.clientY); } else tip.hidden = true; }, { passive: true });

function slotsHtml(list, opts = {}) {
  const rows = Math.max(opts.minRows || 3, Math.ceil(list.length / 9));
  const cells = [];
  for (let i = 0; i < rows * 9; i++) {
    const it = list[i];
    if (!it) { cells.push('<div class="slot empty-s"></div>'); continue; }
    const [item, n, name, ench, color, extra] = it;
    cells.push(`<div class="slot" ${tipAttr({ name, item, ench, color, extra })}>${icon(item, !!ench, '', mobOf(name))}${n > 1 ? `<span class="n">${n}</span>` : ''}</div>`);
  }
  return `<div class="mc-gui">${opts.title ? `<div class="gt">${esc(opts.title)}</div>` : ''}<div class="mc-slots">${cells.join('')}</div></div>`;
}

/* ---------------- account ---------------- */
const ACC_KEY = 'dsmp_account';
const acct = {
  get() { try { return JSON.parse(localStorage.getItem(ACC_KEY)); } catch { return null; } },
  set(a) { localStorage.setItem(ACC_KEY, JSON.stringify(a)); render(); },
  clear() { localStorage.removeItem(ACC_KEY); render(); }
};
const head = (name, size = 64) => {
  const clean = String(name || 'Steve').replace(/^\./, '');
  return `https://mc-heads.net/avatar/${encodeURIComponent(clean)}/${size}`;
};

/* ---------------- packages (Tebex) ---------------- */
let PK = {};       // id -> package from Tebex
let pkReady;
function fallbackPkgs() {
  const out = {};
  for (const [id, p] of Object.entries(D.pkg)) {
    const now = p.fb[0] === p.fb[1] ? p.fb[0] : +(p.fb[0] * (100 - D.salePct) / 100).toFixed(2); // the sale of today, farms have none
    out[id] = { id: +id, name: id, total_price: now, base_price: now, discount: +(p.fb[0] - now).toFixed(2), description: '' };
  }
  return out;
}
function loadPackages() {
  if (pkReady) return pkReady;
  pkReady = fetch(`${D.api}/accounts/${D.token}/categories?includePackages=1`)
    .then(r => { if (!r.ok) throw 0; return r.json(); })
    .then(j => { j.data.forEach(c => c.packages.forEach(p => PK[p.id] = { ...p, category: c.id })); return PK; })
    .catch(() => { PK = fallbackPkgs(); return PK; });
  return pkReady;
}
const orig = p => (p.base_price || 0) + (p.discount || 0);
const pct = p => p.discount > 0 ? Math.round(p.discount / orig(p) * 100) : 0;
const cleanName = n => String(n || '').replace(/^[✯⚔❄🎅\s]+/u, '').trim();
function priceHtml(p) {
  const m = D.pkg[p.id];
  if (m?.inr) return `<b>₹${m.inr}</b>${p.discount > 0 ? `<s>₹${Math.round(orig(p) * D.inr)}</s>` : ''}<em>${usd(p.total_price)}</em>`;
  return `<b>${usd(p.total_price)}</b>${p.discount > 0 ? `<s>${usd(orig(p))}</s>` : ''}<em>${inr(p.total_price)}</em>`;
}
function visual(id, size = '') {
  const m = D.pkg[id] || {};
  if (m.kind === 'rank') return `<span class="stars-badge">${D.ranks[m.slug].stars}</span>`;
  if (m.kind === 'crate') return keyIcon(m.color, size);
  if (m.kind === 'farm') return `<img class="farm-pic" src="img/farms/${m.slug}.webp" alt="" loading="lazy">`;
  return icon(m.icon || 'chest', m.kind === 'crate' || m.slug === 'mace' || m.slug === 'elytra', size);
}
function card(id) {
  const p = PK[id]; const m = D.pkg[id] || {};
  if (!p) return '';
  const d = pct(p);
  return `<article class="card rv" style="--c:${m.color || '#F0643C'}">
    <a class="vis" href="package.html?id=${id}">${m.hot ? `<span class="ribbon">${m.hot}</span>` : ''}${d ? `<span class="off">-${d}%</span>` : ''}${visual(id)}</a>
    <div class="bd">
      <h3>${esc(cleanName(p.name))}</h3>
      <div class="sh">${esc(m.short || '')}</div>
      <div class="price">${priceHtml(p)}</div>
      <div class="act"><a class="btn btn-ghost" href="package.html?id=${id}">View</a><button class="btn btn-main" data-add="${id}">Add to cart</button></div>
    </div></article>`;
}

/* ---------------- cart ---------------- */
const CART_KEY = 'dsmp_cart2';
let cart = (() => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } })();
const MAX_Q = 50; // Tebex refuses an order with more than 50 of one product
for (const i of cart) if (i.q > MAX_Q) i.q = MAX_Q;
const saveCart = () => { localStorage.setItem(CART_KEY, JSON.stringify(cart)); renderCartCount(); if (!$('#drawer').hidden) renderDrawer(); };
const isRank = id => D.pkg[id]?.kind === 'rank';
function addToCart(id, q = 1) {
  id = +id;
  const it = cart.find(i => i.id === id);
  if (isRank(id)) {
    cart = cart.filter(i => !isRank(i.id) || i.id === id); // one rank at a time
    if (!it) cart.push({ id, q: 1 });
  } else {
    if ((it ? it.q : 0) + q > MAX_Q) { if (it) it.q = MAX_Q; else cart.push({ id, q: MAX_Q }); saveCart(); return toast(`You can buy up to ${MAX_Q} of one item per order`, D.pkg[id]?.icon); }
    if (it) it.q += q; else cart.push({ id, q });
  }
  saveCart();
  const b = $('#cartBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  const p = PK[id];
  toast(`Added <b>${esc(cleanName(p?.name || 'item'))}</b> to cart`, D.pkg[id]?.icon);
}
function renderCartCount() { const n = cart.reduce((s, i) => s + i.q, 0); const c = $('#cartCount'); if (c) { c.textContent = n; c.hidden = !n; } }
function cartTotal() { return cart.reduce((s, i) => s + (PK[i.id]?.total_price || 0) * i.q, 0); }

/* ---------------- layout ---------------- */
function header() {
  const a = acct.get();
  const nav = [['index.html', 'Home', 'grass_block'], ['ranks.html', 'Ranks', 'nether_star'], ['crates.html', 'Crates', 'tripwire_hook'], ['coins.html', 'Coins', 'gold_nugget'], ['farms.html', 'Farms', 'melon_slice'], ['items.html', 'Items', 'mace']];
  const navIcon = i => i === 'grass_block' ? `<span style="width:20px;height:20px;display:block">${cube('grass_block_top', 'grass_block_side')}</span>` : `<img class="px" src="${T(i)}" alt="">`;
  return `
  <div class="strip" id="strip"><div class="strip-in"><span class="pill">-${D.salePct}%</span><span>🎆 <b>${D.saleName}</b> on ranks, keys and more, today only</span><span class="cd" id="cd">ends in <b data-t="d">0d</b><b data-t="h">00h</b><b data-t="m">00m</b><b data-t="s">00s</b></span></div></div>
  <header class="hdr"><div class="wrap hdr-in">
    <a class="brand" href="index.html"><img src="img/logo.svg" alt="DreamSMP"><div><b>Dream<span>SMP</span></b><small>OFFICIAL STORE</small></div></a>
    <nav class="nav" id="nav">${nav.map(([h, t, i]) => `<a href="${h}" class="${location.pathname.endsWith(h) || (h === 'index.html' && page === 'home') ? 'on' : ''}">${navIcon(i)}${t}</a>`).join('')}</nav>
    <div class="hdr-r">
      ${a ? `<div class="acct-wrap"><button class="acct" id="acctBtn"><img src="${head(a.name, 64)}" alt="" onerror="this.src='img/tex/steve_head.png'"><span class="nm">${esc(a.name)}<small>${a.edition === 'bedrock' ? 'Bedrock' : 'Java'}</small></span><svg width="12" height="12" viewBox="0 0 12 12" style="opacity:.6"><path d="M2 4l4 4 4-4" stroke="currentColor" stroke-width="2" fill="none"/></svg></button>
              <div class="acct-menu" id="acctMenu" hidden><button data-login>Switch account</button><button data-logout>Log out</button></div></div>`
            : `<button class="btn btn-gold" data-login>Login</button>`}
      <button class="cart-btn" id="cartBtn" aria-label="Cart"><svg viewBox="0 0 12 12" width="24" height="24" shape-rendering="crispEdges"><path fill="currentColor" d="M0 1h2v1H0zM2 2h1v5H2zM3 3h8v1H3zM10 4h1v2h-1zM3 6h7v1H3zM3 7h1v1H3zM3 8h7v1H3zM3 10h2v2H3zM8 10h2v2H8z"/></svg><i id="cartCount" hidden>0</i></button>
      <button class="burger" id="burger" aria-label="Menu"><span></span><span></span><span></span></button>
    </div>
  </div></header>`;
}
function footer() {
  return `<footer class="ftr"><div class="wrap">
    <div class="ftr-in">
      <div><a class="brand" href="index.html"><img src="img/logo.svg" alt=""><div><b>Dream<span>SMP</span></b><small>OFFICIAL STORE</small></div></a>
        <p>Survival with custom crates, ranks and events. Every purchase helps keep DreamSMP online. Thank you for supporting us!</p></div>
      <div><h4>Store</h4><a href="ranks.html">Ranks</a><a href="crates.html">Crate Keys</a><a href="coins.html">Coins</a><a href="farms.html">Farms</a><a href="items.html">Items</a></div>
      <div><h4>Help</h4><a href="index.html#how">How delivery works</a><a href="index.html#faq">FAQ</a>${D.discord ? `<a href="${esc(D.discord)}" target="_blank" rel="noopener">Discord support</a>` : ''}<a href="#" data-copyip>Server IP: ${D.ip}</a></div>
      <div><h4>Legal</h4><a href="terms.html">Terms of Service</a><a href="privacy.html">Privacy Policy</a><a href="refund.html">Refund Policy</a></div>
    </div>
    <div class="legal"><span>© ${new Date().getFullYear()} DreamSMP. All rights reserved.</span><span>Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft. Payments are handled by Tebex.</span></div>
  </div></footer>`;
}
function overlays() {
  return `
  <div class="ov" id="ov" hidden></div>
  <div class="modal" id="loginModal" hidden role="dialog" aria-modal="true">
    <div class="scr-bar"><b>LOGIN</b><button class="x" data-close aria-label="Close">✕</button></div>
    <div class="in"><p class="sub">Enter your Minecraft username. Your purchases are delivered to this player. No password needed.</p>
    <div class="seg"><button data-ed="java" class="on">Java Edition</button><button data-ed="bedrock">Bedrock Edition</button></div>
    <div class="login-prev"><img id="lgHead" src="${head('Steve')}" alt=""><div><b id="lgName">Steve</b><small id="lgEd">Java Edition</small></div></div>
    <div class="field"><span id="lgPre" hidden>${esc(D.bedrockPrefix)}</span><input id="lgInput" placeholder="Your username" maxlength="20" autocomplete="off" spellcheck="false"></div>
    <div class="hint" id="lgHint">Type it exactly as in game (capital letters matter).</div>
    <div class="err" id="lgErr" hidden></div>
    <button class="btn btn-main btn-lg btn-block" id="lgGo" style="margin-top:16px">Continue</button></div>
  </div>
  <aside class="drawer" id="drawer" hidden>
    <div class="scr-bar"><b>YOUR CART</b><button class="x" data-close aria-label="Close">✕</button></div>
    <div class="di" id="dItems"></div>
    <div class="df" id="dFoot"></div>
  </aside>`;
}

/* ---------------- render shell ---------------- */
function render() {
  $('#hdr').innerHTML = header();
  renderCartCount();
  startCountdown();
  window.dispatchEvent(new Event('ds:account'));
}
function mountShell() {
  const h = document.createElement('div'); h.id = 'hdr'; document.body.prepend(h);
  const f = document.createElement('div'); f.innerHTML = footer() + overlays(); document.body.append(...f.children);
  render();
}

/* ---------------- countdown ---------------- */
let cdTimer;
function startCountdown() {
  clearInterval(cdTimer);
  const end = new Date(D.saleEnd).getTime();
  const tick = () => {
    const s = Math.max(0, Math.floor((end - Date.now()) / 1000));
    const strip = $('#strip'); if (!strip) return;
    if (!s) { strip.hidden = true; return clearInterval(cdTimer); }
    const v = { d: Math.floor(s / 86400) + 'd', h: String(Math.floor(s % 86400 / 3600)).padStart(2, '0') + 'h', m: String(Math.floor(s % 3600 / 60)).padStart(2, '0') + 'm', s: String(s % 60).padStart(2, '0') + 's' };
    $$('#cd [data-t]').forEach(b => b.textContent = v[b.dataset.t]);
  };
  tick(); cdTimer = setInterval(tick, 1000);
}

/* ---------------- overlays ---------------- */
function openOv(el) { $('#ov').hidden = false; el.hidden = false; document.body.classList.add('lock'); }
function closeAll() { $('#ov').hidden = true; $('#loginModal').hidden = true; $('#drawer').hidden = true; document.body.classList.remove('lock'); }
let loginEd = 'java', afterLogin = null;
function openLogin(then) {
  afterLogin = then || null;
  const a = acct.get();
  setEd(a?.edition || 'java');
  $('#lgInput').value = a ? a.name.replace(new RegExp('^\\' + D.bedrockPrefix), '') : '';
  $('#lgErr').hidden = true;
  updateLoginPreview();
  $('#drawer').hidden = true;
  openOv($('#loginModal'));
  setTimeout(() => $('#lgInput').focus(), 50);
}
function setEd(ed) {
  loginEd = ed;
  $$('.seg [data-ed]').forEach(b => b.classList.toggle('on', b.dataset.ed === ed));
  $('#lgPre').hidden = ed !== 'bedrock';
  $('#lgEd').textContent = ed === 'bedrock' ? 'Bedrock Edition' : 'Java Edition';
  $('#lgHint').textContent = ed === 'bedrock' ? `Bedrock names get "${D.bedrockPrefix}" in front on our server, and spaces become _ . We add it for you.` : 'Type it exactly as in game (capital letters matter).';
  updateLoginPreview();
}
function loginName() {
  let n = $('#lgInput').value.trim();
  if (loginEd === 'bedrock') n = D.bedrockPrefix + n.replace(/\s+/g, '_');
  return n;
}
let prevT;
function updateLoginPreview() {
  const n = loginName() || 'Steve';
  $('#lgName').textContent = n;
  clearTimeout(prevT);
  prevT = setTimeout(() => { $('#lgHead').src = head(loginEd === 'bedrock' ? 'Steve' : n, 64); }, 350);
}
function doLogin() {
  const raw = $('#lgInput').value.trim();
  const err = m => { $('#lgErr').textContent = m; $('#lgErr').hidden = false; };
  if (loginEd === 'java' && !/^[A-Za-z0-9_]{3,16}$/.test(raw)) return err('Java usernames are 3 to 16 letters, numbers or _ .');
  if (loginEd === 'bedrock' && !/^[A-Za-z0-9_ ]{2,16}$/.test(raw)) return err('Enter your Xbox gamertag (letters, numbers and spaces).');
  acct.set({ name: loginName(), edition: loginEd, at: Date.now() });
  closeAll();
  toast(`Welcome, <b>${esc(loginName())}</b>!`);
  if (afterLogin) { const f = afterLogin; afterLogin = null; f(); }
}

/* ---------------- drawer ---------------- */
function openCart() { renderDrawer(); openOv($('#drawer')); }
function renderDrawer() {
  const items = $('#dItems'), foot = $('#dFoot');
  if (!cart.length) {
    items.innerHTML = `<div class="empty" style="padding:50px 0"><div style="width:70px;margin:0 auto 14px">${icon('chest')}</div>Your cart is empty.<br><br><a class="btn btn-ghost" href="ranks.html">Browse ranks</a></div>`;
    foot.innerHTML = ''; return;
  }
  items.innerHTML = cart.map(i => {
    const p = PK[i.id]; const m = D.pkg[i.id] || {}; if (!p) return '';
    const vis = m.kind === 'rank' ? `<span class="st">${D.ranks[m.slug].stars}</span>` : visual(i.id);
    return `<div class="ci" style="--c:${m.color}"><div class="vis">${vis}</div>
      <div><b>${esc(cleanName(p.name))}</b><small>${m.inr ? '₹' + m.inr + ' · ' : ''}${usd(p.total_price)}${i.q > 1 ? ' each' : ''}</small>
      ${isRank(i.id) ? '' : `<div class="q"><button data-q="${i.id}" data-d="-1">−</button><span>${i.q}</span><button data-q="${i.id}" data-d="1"${i.q >= MAX_Q ? ' disabled style="opacity:.4;cursor:default"' : ''}>+</button></div>${i.q >= MAX_Q ? `<small>Max ${MAX_Q} per order</small>` : ''}`}</div>
      <button class="rm" data-rm="${i.id}">Remove</button></div>`;
  }).join('');
  const a = acct.get(); const t = cartTotal();
  foot.innerHTML = `
    ${a ? `<div class="who"><img src="${head(a.name, 40)}" alt=""><div>Delivering to <b>${esc(a.name)}</b></div><button data-login>Change</button></div>`
        : `<div class="who">Log in so we know who gets the items.<button data-login>Login</button></div>`}
    <div class="tot"><span>Total</span><b>${usd(t)}</b></div><div class="tot-inr">${inr(t)}</div>
    <button class="btn btn-main btn-lg btn-block" id="checkout">${a ? 'Checkout securely' : 'Login & checkout'}</button>
    <div class="secure">🔒 Secure payment by Tebex · Cards, PayPal & more</div>
    <div class="err" id="coErr" hidden></div>`;
}
async function checkout() {
  const a = acct.get();
  if (!a) return openLogin(() => openCart());
  const btn = $('#checkout'); btn.disabled = true; btn.textContent = 'Preparing checkout…';
  const err = m => { const e = $('#coErr'); e.textContent = m; e.hidden = false; btn.disabled = false; btn.textContent = 'Checkout securely'; };
  const post = (url, body) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    .then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.detail || j.title || j.message || 'Error ' + r.status); return j; });
  try {
    const here = location.origin + location.pathname.replace(/[^/]*$/, '');
    const b = await post(`${D.api}/accounts/${D.token}/baskets`, { complete_url: here + 'index.html?paid=1', cancel_url: location.href, complete_auto_redirect: true, username: a.name });
    const ident = b.data.ident;
    for (const i of cart) {
      try { await post(`${D.api}/baskets/${ident}/packages`, { package_id: i.id, quantity: i.q }); }
      catch (e) { throw new Error(`${cleanName(PK[i.id]?.name || 'an item that is no longer sold')} - ${e.message}`); }
    }
    const g = await fetch(`${D.api}/accounts/${D.token}/baskets/${ident}`).then(r => r.json());
    const url = g.data?.links?.checkout;
    if (!url) throw new Error('No checkout link yet');
    location.href = url;
  } catch (e) { err('Checkout failed: ' + e.message + '. Please try again.'); }
}

/* ---------------- toast ---------------- */
let toastT;
function toast(html, ic) {
  $('.toast')?.remove();
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = (ic ? `<img class="px" src="${T(ALIAS[ic] || BLOCKS[ic]?.[1] || ic)}" alt="" onerror="this.remove()">` : '') + `<span>${html}</span>`;
  document.body.appendChild(t); clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 2600);
}

/* ---------------- server status / recent ---------------- */
let statusP;
function serverStatus() {
  statusP = statusP || fetch(`https://api.mcsrvstat.us/3/${D.ip}`).then(r => r.json()).catch(() => ({}));
  return statusP;
}
function copyIp() { navigator.clipboard?.writeText(D.ip); toast(`Copied <b>${D.ip}</b>`, 'grass_block_side'); }
function ago(t) {
  const s = Math.max(1, (Date.now() - new Date(t).getTime()) / 1000);
  if (s < 3600) return Math.round(s / 60) + ' min ago';
  if (s < 86400) return Math.round(s / 3600) + ' h ago';
  return Math.round(s / 86400) + ' d ago';
}
const recent = () => fetch('data/recent.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : []).catch(() => []);

/* ---------------- reveal on scroll ---------------- */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 }) : null;
function reveal(root = document) { $$('.rv:not(.in)', root).forEach(el => io ? io.observe(el) : el.classList.add('in')); }
new MutationObserver(() => reveal()).observe(document.documentElement, { childList: true, subtree: true });

/* ---------------- events ---------------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-add],[data-q],[data-rm],[data-close],[data-login],[data-logout],[data-ed],[data-copyip],#cartBtn,#checkout,#lgGo,#acctBtn,#burger,#ov');
  if (!t) { $('#acctMenu') && ($('#acctMenu').hidden = true); return; }
  if (t.dataset.add) { e.preventDefault(); addToCart(t.dataset.add, +(t.dataset.qty || 1)); }
  else if (t.dataset.q) { const it = cart.find(i => i.id === +t.dataset.q); if (it) { it.q = Math.min(MAX_Q, it.q + +t.dataset.d); if (it.q < 1) cart = cart.filter(x => x !== it); saveCart(); } }
  else if (t.dataset.rm) { cart = cart.filter(i => i.id !== +t.dataset.rm); saveCart(); }
  else if ('close' in t.dataset || t.id === 'ov') closeAll();
  else if ('login' in t.dataset) { e.stopPropagation(); openLogin(!$('#drawer').hidden ? () => openCart() : null); }
  else if ('logout' in t.dataset) { e.stopPropagation(); acct.clear(); toast('Logged out'); }
  else if (t.dataset.ed) setEd(t.dataset.ed);
  else if ('copyip' in t.dataset) { e.preventDefault(); copyIp(); }
  else if (t.id === 'cartBtn') openCart();
  else if (t.id === 'checkout') checkout();
  else if (t.id === 'lgGo') doLogin();
  else if (t.id === 'acctBtn') { const m = $('#acctMenu'); m.hidden = !m.hidden; }
  else if (t.id === 'burger') $('#nav').classList.toggle('open');
});
document.addEventListener('input', e => { if (e.target.id === 'lgInput') updateLoginPreview(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); if (e.key === 'Enter' && e.target.id === 'lgInput') doLogin(); });

/* ---------------- boot ---------------- */
mountShell();
loadPackages().then(() => {
  const sold = cart.filter(i => PK[i.id]); // an item that left the store stayed in old carts, invisible, and stopped the checkout
  if (Object.keys(PK).length && sold.length !== cart.length) { cart = sold; saveCart(); }
  renderCartCount(); window.dispatchEvent(new Event('ds:packages')); });
if (new URLSearchParams(location.search).has('paid')) {
  cart = []; saveCart(); history.replaceState(null, '', location.pathname);
  setTimeout(() => toast('🎉 Thank you! Your items will arrive in-game in a moment.'), 500);
}

const mobOf = name => { const m = /([A-Za-z ]+) Spawner/.exec(name || ''); return m ? m[1].trim().toLowerCase().replace(/ /g, '_') : null; };
window.DSX = { mobOf, keyIcon, $, $$, esc, usd, inr, icon, cube, slotsHtml, tipAttr, enchLines, head, acct, loadPackages, get PK() { return PK; }, card, priceHtml, pct, orig, cleanName, visual, addToCart, openLogin, openCart, serverStatus, copyIp, recent, ago, toast, T };
})();
