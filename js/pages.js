/* DreamSMP Store pages */
(() => {
const D = window.DS, X = window.DSX;
const { $, $$, esc, usd, icon, slotsHtml, head, acct } = X;
const page = document.body.dataset.page;
const main = $('#main');
const TIER = { COMMON: '#AAAAAA', UNCOMMON: '#55FF55', RARE: '#55FFFF', EPIC: '#FF55FF', LEGENDARY: '#FFAA00', SPECIAL: '#FF5555', MYTHIC: '#FF4FD8' };
const linkFor = id => { const m = D.pkg[id]; return m.kind === 'rank' ? `ranks.html#${m.slug}` : m.kind === 'crate' ? `crates.html#${m.slug}` : m.kind === 'farm' ? `farms.html#${m.slug}` : `package.html?id=${id}`; };
const CAT_COL = { ranks: '#7a3fb8', crates: '#1f6f9e', coins: '#b8860b', farms: '#3f7d2c', items: '#b3461f' };

/* ---------------- shared pieces ---------------- */
function starsHtml(n) {
  let s = ''; for (let i = 0; i < n; i++) s += `<i style="left:${(i * 37.3) % 100}%;top:${(i * 53.7) % 88}%;animation-delay:${(i % 7) * .4}s"></i>`;
  return s;
}
function phead(title, sub, ic) {
  return `<section class="wall phead"><div class="wrap"><div class="screen">
    <div class="scr-bar"><b>DREAMSMP</b><span>Official store · ${D.ip}</span></div>
    <div class="stars">${starsHtml(26)}</div>
    <div class="phead-in"><div class="phead-ic">${ic}</div><div><div class="crumbs"><a href="index.html">Store</a> / ${esc(title)}</div><h1>${esc(title)}</h1><p>${sub}</p></div></div>
  </div></div></section>`;
}
function meBox() {
  const a = acct.get();
  return `<div class="screen" id="sbMe"><div class="scr-bar"><b>YOUR ACCOUNT</b></div><div class="in">
    ${a ? `<div class="me"><img src="${head(a.name, 64)}" alt=""><div><small>Logged in as</small><b>${esc(a.name)}</b><small>${a.edition === 'bedrock' ? 'Bedrock' : 'Java'} Edition</small></div></div>
        <p>Everything you buy goes to this player.</p><button class="btn btn-ghost btn-block" data-login>Switch account</button>`
      : `<p>Log in with your Minecraft username so your items reach the right player. No password needed.</p><button class="btn btn-main btn-block" data-login>Login</button>`}
  </div></div>`;
}
function infoBand() {
  return `<section class="band alt info"><div class="wrap">
    <h2>Account &amp; server</h2><p>Who you are buying for, if the server is up, and who bought what.</p>
    <div class="info-grid">
      ${meBox()}
      <div class="screen"><div class="scr-bar"><b>SERVER</b></div><div class="in">
        <div class="status-row"><span>Status</span><b id="sbOn">Checking…</b></div>
        <div class="status-row"><span>Players</span><b id="sbPl">–</b></div>
        <div class="status-row"><span>IP</span><b>${D.ip}</b></div>
        <button class="btn btn-ghost btn-block" data-copyip>Copy IP</button></div></div>
      <div class="screen"><div class="scr-bar"><b>RECENT PURCHASES</b><span class="live-tag">LIVE</span></div><div class="in"><div class="rp-list" id="sbRecent"><div class="empty">Loading…</div></div></div></div>
      <div class="screen"><div class="scr-bar"><b>SAFE CHECKOUT</b></div><div class="in">
        <p>Payments go through Tebex, the store platform most Minecraft servers use. We never see your card.</p>
        <div class="pay-ic"><span>VISA</span><span>Mastercard</span><span>PayPal</span><span>+ more</span></div>
        ${D.discord ? `<a class="btn btn-ghost btn-block" href="${esc(D.discord)}" target="_blank" rel="noopener">Help on Discord</a>` : `<a class="btn btn-ghost btn-block" href="refund.html">Refund policy</a>`}
      </div></div>
    </div></div></section>`;
}
function fillInfo() {
  X.serverStatus().then(s => {
    const on = $('#sbOn'); if (!on) return;
    on.innerHTML = s.online ? '<span style="color:var(--green)">■ Online</span>' : '<span style="color:#ff8f8c">■ Offline</span>';
    $('#sbPl').textContent = s.online ? `${s.players?.online ?? 0} / ${s.players?.max ?? 0}` : '–';
  });
  X.recent().then(list => {
    const el = $('#sbRecent'); if (!el) return;
    if (!list.length) { el.innerHTML = '<div class="empty">No purchases yet.<br>Be the first supporter!</div>'; return; }
    el.innerHTML = list.slice(0, 5).map(r => `<div class="rp-item"><img src="${head(r.name, 40)}" alt=""><div><b>${esc(r.name)}</b><small>${esc(r.item)} · ${X.ago(r.date)}</small></div></div>`).join('');
  });
}
window.addEventListener('ds:account', () => { const s = $('#sbMe'); if (s) { const t = document.createElement('div'); t.innerHTML = meBox(); s.replaceWith(t.firstElementChild); } });
function layout(html) { return `<div class="wrap page">${html}</div>${infoBand()}`; }
function cardsFor(ids) { return `<div class="grid">${ids.map(id => X.card(id).split(`href="package.html?id=${id}"`).join(`href="${linkFor(id)}"`)).join('')}</div>`; }
function idsInCat(cat) { const kind = { ranks: 'rank', crates: 'crate', coins: 'coins', farms: 'farm', items: 'item' }[cat]; return Object.keys(D.pkg).map(Number).filter(id => X.PK[id] && D.pkg[id].kind === kind); }
function qtyRow(id, label) {
  return `<div class="buy-row"><div class="qty"><button data-qd="-1" aria-label="Less">−</button><input id="kq" value="1" inputmode="numeric" aria-label="Amount"><button data-qd="1" aria-label="More">+</button></div>
    <button class="btn btn-main btn-lg" id="kAdd" data-add="${id}" data-qty="1">${label}</button></div>`;
}
function bindQty(p, label) {
  const q = $('#kq'), add = $('#kAdd'); if (!q) return;
  const set = v => { v = Math.max(1, Math.min(99, parseInt(v) || 1)); q.value = v; add.dataset.qty = v; add.textContent = label(v) + ' · ' + usd(p.total_price * v); };
  $$('[data-qd]').forEach(b => b.onclick = () => set(+q.value + +b.dataset.qd)); q.oninput = () => set(q.value); set(1);
}

/* ---------------- HOME ---------------- */
function home() {
  const floats = [['mace', 3, 30], ['totem_of_undying', 47, 70], ['end_crystal', 92, 62], ['nether_star', 42, 14]];
  main.innerHTML = `
  <section class="wall"><div class="wrap"><div class="screen hero">
    <div class="scr-bar"><b>DREAMSMP</b><span>Official store · ${D.ip}</span></div>
    <div class="stars">${starsHtml(44)}</div>
    ${floats.map(([it, x, y], i) => `<span class="float-item" style="left:${x}%;top:${y}%;animation-delay:${i * .8}s">${icon(it, true)}</span>`).join('')}
    <div class="hero-in">
      <div>
        <span class="tag">${D.salePct ? `🎆 ${D.saleName} · ${D.salePct}% off ranks, keys and more, today only` : `Official DreamSMP store`}</span>
        <h1>Dream big.<br><em>Play legendary.</em></h1>
        <p class="lead">Ranks with full kits, crate keys with custom Santa and Frost armor, coins and OP items. Paid safely, given to your player in game.</p>
        <div class="hero-cta"><a class="btn btn-main btn-lg" href="ranks.html">Browse ranks</a><a class="btn btn-ghost btn-lg" href="crates.html">See crate loot</a></div>
        <div class="ip" data-copyip><span class="dot" id="hDot"></span><div><small id="hPl">Checking server…</small><b>${D.ip}</b></div><span class="cp">Copy IP</span></div>
      </div>
      <div class="hero-logo"><img src="img/logo.svg" alt="DreamSMP"><span class="zz" style="right:6%;top:4%;font-size:40px">Z</span><span class="zz" style="right:2%;top:-2%;font-size:30px">z</span><span class="zz" style="right:10%;top:0;font-size:24px">z</span></div>
      <div class="ground"></div>
    </div>
    <dl class="nums"><div><dt>players online now</dt><dd class="g" id="nOn">–</dd></div>${D.salePct ? `<div><dt>off ranks, keys and more</dt><dd class="y">${D.salePct}%</dd></div><div><dt>left in the sale</dt><dd id="nEnd">–</dd></div>` : ''}<div><dt>ranks and crate keys</dt><dd>4 + ${Object.keys(D.crates).length}</dd></div></dl>
  </div></div></section>

  ${farmsOver() ? '' : `<section class="band farm-band"><div class="wrap">
    <div class="farm-home rv">
      <a class="farm-home-pic" href="farms.html#kelp-5"><img src="img/farms/cactus-4.webp" alt="Industrial Cactus Farm" loading="lazy"><img src="img/farms/kelp-5.webp" alt="Mega Kelp Farm" loading="lazy"><img src="img/farms/snow-4.webp" alt="Industrial Snow Farm" loading="lazy"></a>
      <div><span class="tag">New · only for ${D.farms.days} days</span>
        <h2>A whole farm in one egg</h2>
        <p>Hold the egg, see the farm in the world, right click and it builds itself. Kelp, cactus, sugar cane, melon, snow and basalt.</p>
        <div class="farm-home-price">${D.farms.tiers.map(t => `<span>${t.name}<b>₹${t.inr}</b></span>`).join('')}</div>
        <a class="btn btn-main btn-lg" href="farms.html">See all farms in 3D</a></div>
    </div>
  </div></section>`}

  <section class="band"><div class="wrap">
    <div class="sec-t rv"><div><h2>Shop by category</h2><p>Pick what you want on DreamSMP.</p></div></div>
    <div class="cats rv">${Object.entries(D.cats).map(([k, c]) => `<a class="cat" href="${c.page}" style="--c:${CAT_COL[k]}"><span class="ic">${k === 'crates' ? X.keyIcon('#9fe3ff') : icon(c.icon, k !== 'coins')}</span><b>${c.name}</b><small>${c.blurb}</small><span class="go">Open ${c.name.toLowerCase()}</span></a>`).join('')}</div>
  </div></section>

  <section class="band alt"><div class="wrap">
    <div class="sec-t"><div><h2>Most popular</h2><p>What players are getting right now.</p></div><a href="ranks.html">All ranks</a></div>
    <div id="pop"><div class="empty">Loading…</div></div>
  </div></section>

  <section class="band"><div class="wrap">
    <div class="spot rv" style="--c:#6EC8FF">
      <div class="spot-vis viewer" style="height:340px"><div class="stars">${starsHtml(18)}</div><div class="floor snow"></div><div class="stage" id="homeStage">${icon('frost_chestplate', true)}</div></div>
      <div><span class="tag" style="background:#1f6f9e;border-color:#7cc3ec #0b3550 #0b3550 #7cc3ec;color:#fff">Limited · Winter only</span>
        <h2 style="margin:12px 0 6px">Frost Armor is here</h2>
        <p style="font-weight:500;max-width:52ch">The strongest set on DreamSMP. Protection VI on every piece, Speed and Fire Resistance on the chestplate, and a sword that freezes and poisons on hit. Only from the Frost Crate.</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><a class="btn btn-main btn-lg" href="crates.html#winter">See it in 3D</a><button class="btn btn-ghost btn-lg" data-add="7891642">Add Frost Key</button></div>
      </div>
    </div>
  </div></section>

  <section class="band alt" id="how"><div class="wrap">
    <div class="sec-t"><div><h2>How it works</h2><p>From checkout to in game in about a minute.</p></div></div>
    <div class="steps rv">
      <div class="step"><i>1</i><b>Log in</b><small>Type your Minecraft name. Bedrock players pick Bedrock.</small></div>
      <div class="step"><i>2</i><b>Add to cart</b><small>Ranks, keys, coins or items. Mix anything.</small></div>
      <div class="step"><i>3</i><b>Pay safely</b><small>Checkout by Tebex with card, PayPal and more.</small></div>
      <div class="step"><i>4</i><b>Get it in game</b><small>Your items are given to your player. Be online to get them.</small></div>
    </div>
  </div></section>

  <section class="band faq" id="faq"><div class="wrap" style="max-width:900px">
    <div class="sec-t"><div><h2>Questions</h2></div></div>
    <details><summary>How long does delivery take?</summary><p>Usually under a minute after the payment is confirmed. Be online on ${D.ip}. If you were offline, you get it the next time you join.</p></details>
    <details><summary>I play on Bedrock. What name do I use?</summary><p>Choose "Bedrock Edition" when you log in and type your gamertag. On DreamSMP Bedrock names start with a dot (.) and spaces become _ . The store adds this for you.</p></details>
    <details><summary>How often can I claim my rank kit?</summary><p>Every rank has its own kit (/kit star1 to /kit star4). You can claim it one time only.</p></details>
    <details><summary>Can I buy something for a friend?</summary><p>Yes. Log in with your friend's username before checkout and the items go to them.</p></details>
    <details><summary>Can I get a refund?</summary><p>Everything is digital and given right away, so purchases are final. If something did not arrive, contact us and we will fix it. See the <a href="refund.html">Refund Policy</a>.</p></details>
  </div></section>
  ${infoBand()}`;
  X.serverStatus().then(s => {
    $('#hDot')?.classList.toggle('on', !!s.online);
    $('#hPl').textContent = s.online ? `${s.players?.online ?? 0} players online now` : 'Server status unavailable';
    $('#nOn').textContent = s.online ? (s.players?.online ?? 0) : '–';
  });
  const end = new Date(D.saleEnd).getTime();
  const tick = () => { const s = Math.max(0, (end - Date.now()) / 1000); const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); if ($('#nEnd')) $('#nEnd').textContent = s ? `${d}d ${h}h ${m}m` : 'ended'; };
  tick(); setInterval(tick, 30000);
  X.loadPackages().then(() => { $('#pop').innerHTML = cardsFor([7891630, 7891642, 7891636, 7891658].filter(id => X.PK[id])); });
  const hs = $('#homeStage');
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); mountViewer(hs, 'frost', { zoom: .5 }); } }, { rootMargin: '200px' }).observe(hs);
  fillInfo();
}

/* ---------------- RANKS ---------------- */
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const perksOn = () => D.perksLive || location.search === '?perks' ? D.perks : [];
function kitStats(slug) {
  const k = D.kits[slug]; const n = it => k.filter(i => i[0] === it).reduce((s, i) => s + i[1], 0);
  const armor = k.find(i => /chestplate/.test(i[0]));
  return { spawners: n('spawner'), totems: n('totem_of_undying'), egap: n('enchanted_golden_apple'), gap: n('golden_apple'), crystals: n('end_crystal'), xp: n('experience_bottle'),
    armor: (armor[0].startsWith('netherite') ? 'Netherite' : 'Diamond') + ' Prot ' + ROMAN[(armor[3].match(/protection (\d)/) || [])[1]],
    sharp: 'Sharp ' + ROMAN[(k.find(i => /sword/.test(i[0]))[3].match(/sharpness (\d)/) || [])[1]],
    has: it => k.some(i => i[0] === it) };
}
function ranks() {
  main.innerHTML = phead('Ranks', 'Every rank gives you a rank tag and its own big kit you can claim one time only. Hover the items to see every enchantment.', `<span class="title" style="font-size:44px;color:#C77DFF;width:auto;height:auto">✯</span>`) +
    layout(`
    <div class="rtabs" id="rtabs">${Object.entries(D.ranks).map(([s, r]) => `<button class="rtab" data-rank="${s}" style="--c:${r.color}"><span>${r.stars}</span>${r.name}</button>`).join('')}</div>
    <div id="rview"></div>
    <section class="sec rv" style="margin-top:46px"><div class="sec-t"><div><h2>Compare ranks</h2><p>${perksOn().length ? 'Every kit and every perk' : 'Everything in each kit'}, side by side.${perksOn().length && D.perksNote ? ' ' + D.perksNote : ''}</p></div></div><div class="tbl" id="cmp"></div></section>`);
  const show = s => {
    if (!D.ranks[s]) s = 'star4';
    $$('.rtab').forEach(b => b.classList.toggle('on', b.dataset.rank === s));
    const r = D.ranks[s], p = X.PK[r.pkg], st = kitStats(s), a = acct.get();
    $('#rview').innerHTML = `<div class="rank-view" style="--c:${r.color}">
      <div class="rank-card">
        <div class="top"><div class="rank-stars">${r.stars}</div><h2>${r.name} Rank</h2><div class="sub">${esc(D.pkg[r.pkg].short)}</div></div>
        <div class="body">
          <div class="chat"><span class="rk">[${r.stars}]</span> ${esc(a ? a.name : 'You')}<span class="msg">: gg, just got my kit!</span></div>
          <ul class="perks">
            <li><span><b>[${r.stars}] rank tag</b> next to your name in chat and tab</span></li>
            <li><span><b>/kit ${s}</b>: the full kit on the right, <b>one time only</b></span></li>
            <li><span>${st.armor} armor set with Mending</span></li>
            <li><span><b>${st.spawners} spawners</b>, ${st.totems} totems and ${st.crystals} end crystals in every kit</span></li>
            ${st.has('elytra') ? '<li><span>Elytra, Mace, Trident and Spear included</span></li>' : ''}
            ${perksOn().slice(0, 11).filter(k => k[r.stars.length]).map(k => `<li><span>${k[0]}: <b>${k[r.stars.length]}</b></span></li>`).join('')}
            <li><span>Given to your player after payment${perksOn().length && D.perksNote ? '. ' + D.perksNote : ''}</span></li>
          </ul>
          ${p ? `<div class="price">${X.priceHtml(p)}</div><button class="btn btn-main btn-lg btn-block" data-add="${r.pkg}" style="margin-top:14px">Add ${r.name} to cart</button>` : '<div class="empty">Loading price…</div>'}
          <div class="upg">One rank at a time in the cart.</div>
        </div>
      </div>
      <div class="kit-wrap"><div class="scr-bar"><b>/KIT ${s.toUpperCase()}</b><span>One time only</span></div>
        <div class="in"><p class="note">The exact kit from our server. Hover or tap an item to see its enchantments.</p>
        ${slotsHtml(D.kits[s], { title: r.name + ' Kit' })}</div>
        <dl class="nums"><div><dt>spawners</dt><dd>${st.spawners}</dd></div><div><dt>totems</dt><dd>${st.totems}</dd></div><div><dt>golden apples</dt><dd>${st.egap + st.gap}</dd></div><div><dt>XP bottles</dt><dd>${st.xp}</dd></div></dl>
      </div></div>`;
    if (location.hash !== '#' + s) history.replaceState(null, '', '#' + s);
  };
  const cmp = () => {
    const S = Object.keys(D.ranks), st = S.map(kitStats);
    const row = (label, f) => `<tr><td>${label}</td>${S.map((s, i) => `<td class="${s === 'star4' ? 'best' : ''}">${f(st[i], s)}</td>`).join('')}</tr>`;
    const yes = b => b ? '<span style="color:var(--green);font-weight:900">■</span>' : '<span style="color:#555">—</span>';
    $('#cmp').innerHTML = `<table class="cmp"><tr><th></th>${S.map(s => `<th class="${s === 'star4' ? 'best' : ''}" style="color:${D.ranks[s].color}">${D.ranks[s].stars}<br><span style="font-size:1.2rem;color:#fff">${D.ranks[s].name}</span></th>`).join('')}</tr>
      ${row('Armor', t => t.armor)}${row('Sword', t => t.sharp)}${row('Crossbow', t => yes(t.has('crossbow')))}${row('Mace', t => yes(t.has('mace')))}${row('Trident', t => yes(t.has('trident')))}${row('Spear', t => yes(t.has('netherite_spear')))}${row('Elytra + rockets', t => yes(t.has('elytra')))}
      ${row('Spawners', t => `<b>${t.spawners}</b>`)}${row('Totems', t => t.totems)}${row('Enchanted gapples', t => t.egap || '—')}${row('Golden apples', t => t.gap)}${row('End crystals', t => t.crystals)}${row('XP bottles', t => t.xp)}
      ${row('Extra', (t, s) => ({ star1: 'Iron, logs, food', star2: '16 diamonds, 64 iron', star3: '2 netherite ingots, 32 diamonds', star4: 'Beacon + 2 shulker boxes' })[s])}
      ${row('Kit claims', () => 'One time')}
      ${perksOn().map(k => row(k[0], (t, s) => { const v = k[S.indexOf(s) + 1]; return v === 'Yes' ? yes(1) : v || yes(0); })).join('')}
      <tr><td>Price</td>${S.map(s => { const p = X.PK[D.ranks[s].pkg]; return `<td class="${s === 'star4' ? 'best' : ''}">${p ? `<b class="title" style="font-size:1.8rem">${usd(p.total_price)}</b><br><s style="color:#777">${usd(X.orig(p))}</s>` : ''}<br><button class="btn btn-main btn-sm" data-add="${D.ranks[s].pkg}" style="margin-top:8px">Add</button></td>`; }).join('')}</tr></table>`;
  };
  $('#rtabs').addEventListener('click', e => { const b = e.target.closest('[data-rank]'); if (b) show(b.dataset.rank); });
  window.addEventListener('ds:account', () => show(location.hash.slice(1)));
  window.addEventListener('hashchange', () => { show(location.hash.slice(1)); $('#rtabs').scrollIntoView({ behavior: 'smooth' }); });
  show(location.hash.slice(1)); cmp();
  X.loadPackages().then(() => { show(location.hash.slice(1)); cmp(); });
  fillInfo();
}

/* ---------------- 3D armor viewer ---------------- */
let skinLib;
function loadSkinview() {
  skinLib = skinLib || new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/skinview3d@3.1.0/bundles/skinview3d.bundle.js'; s.onload = () => res(window.skinview3d); s.onerror = rej; document.head.appendChild(s); });
  return skinLib;
}
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
/* Armor texture (64x32 Minecraft armor layer) laid out on a 64x64 skin so it fits the player's own boxes. */
function armorCanvas(layer) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(layer, 0, 0);
  g.drawImage(layer, 40, 16, 16, 16, 32, 48, 16, 16); // left arm uses the right arm texture
  g.drawImage(layer, 0, 16, 16, 16, 16, 48, 16, 16);  // left leg uses the right leg texture
  return c;
}
let viewerState = null;
const SET_LOOK = { frost: { rim: 0x7fd4ff, key: 0xdff4ff, glint: "rgba(150,210,255,.55)" }, santa: { rim: 0xff4d5e, key: 0xfff1e0, glint: "rgba(190,110,255,.55)" } };
/* falling snow + soft shadow around the 3D stage (pure CSS, cheap) */
function viewerDecor(stage) {
  const box = stage.parentElement; if (!box || box.querySelector(".snowfall")) return;
  const s = document.createElement("div"); s.className = "snowfall";
  s.innerHTML = Array.from({ length: 28 }, () => `<i style="left:${(Math.random() * 100).toFixed(1)}%;--d:${(6 + Math.random() * 7).toFixed(1)}s;--w:${(Math.random() * 40 - 20).toFixed(0)}px;animation-delay:-${(Math.random() * 12).toFixed(1)}s;width:${Math.random() < .3 ? 6 : 4}px;height:${Math.random() < .3 ? 6 : 4}px"></i>`).join("");
  box.insertBefore(s, stage);
  const sh = document.createElement("div"); sh.className = "vshadow"; box.insertBefore(sh, stage);
}
async function mountViewer(stage, set, opt = {}) {
  if (viewerState && !opt.zoom) { viewerState.stop(); viewerState = null; }
  stage.innerHTML = '<div class="empty" style="color:#c2c6cd">Loading 3D preview…</div>';
  try {
    const sv = await loadSkinview();
    const look = SET_LOOK[set] || SET_LOOK.frost;
    const [l1, l2, swordImg] = await Promise.all([loadImg(`img/tex/layer_${set}.png`), loadImg(`img/tex/layer_${set}_legs.png`), loadImg(`img/tex/${set}_sword.png`).catch(() => null)]);
    if (!stage.isConnected) return;
    viewerDecor(stage);
    stage.innerHTML = '<canvas></canvas>';
    const v = new sv.SkinViewer({ canvas: $('canvas', stage), width: stage.clientWidth, height: stage.clientHeight, pixelRatio: Math.min(2, window.devicePixelRatio || 1) });
    await v.loadSkin('img/tex/steve.png', { model: 'default' });
    v.fov = 36; v.zoom = opt.zoom || (stage.clientWidth < 520 ? .48 : .62); v.autoRotate = true; v.autoRotateSpeed = .6;
    v.animation = new sv.IdleAnimation();
    v.controls.enableZoom = true;
    // lighting: softer fill, a warm key light and a coloured rim light so the armor has shape
    v.globalLight.intensity = 1.9; v.cameraLight.intensity = .55;
    const PL = v.cameraLight.constructor;
    const key = new PL(look.key, 1.1, 0, 0); key.position.set(28, 30, 40); v.scene.add(key);
    const rim = new PL(look.rim, 1.6, 0, 0); rim.position.set(-34, 22, -38); v.scene.add(rim);
    const rim2 = new PL(look.rim, .8, 0, 0); rim2.position.set(36, -6, -30); v.scene.add(rim2);

    const sk = v.playerObject.skin;
    const base = sk.head.innerLayer.material;
    const bm = base.map;
    const mats = [], live = [];
    // armor texture + moving enchant glint, redrawn on a 64x64 canvas (tiny, cheap)
    const mk = layer => {
      const src = armorCanvas(layer);
      const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0);
      const t = new bm.constructor(c);
      t.magFilter = bm.magFilter; t.minFilter = bm.minFilter; t.generateMipmaps = false; t.flipY = bm.flipY; if ('colorSpace' in bm) t.colorSpace = bm.colorSpace; t.needsUpdate = true;
      const m = base.clone(); m.map = t; m.transparent = true; m.alphaTest = .1; m.side = 2;
      if ('roughness' in m) { m.roughness = .55; m.metalness = .15; }
      m.needsUpdate = true; mats.push(m); live.push({ src, c, g, t }); return m;
    };
    const m1 = mk(l1), m2 = mk(l2);
    const add = (part, mat, sx, sy, sz) => {
      let src = part.innerLayer; while (src && !src.isMesh) src = src.children.find(c => c.isMesh || c.children.length);
      if (!src) return null;
      const mesh = src.clone(); mesh.material = mat; mesh.scale.set(src.scale.x * sx, src.scale.y * sy, src.scale.z * sz); mesh.renderOrder = 2; src.parent.add(mesh); return src;
    };
    add(sk.head, m1, 10 / 8, 10 / 8, 10 / 8);                 // helmet (+1 px each side)
    add(sk.body, m1, 10 / 8, 14 / 12, 6 / 4);                 // chestplate
    const armSrc = add(sk.rightArm, m1, 6 / 4, 14 / 12, 6 / 4); add(sk.leftArm, m1, 6 / 4, 14 / 12, 6 / 4);
    add(sk.body, m2, 9 / 8, 13 / 12, 5 / 4);                  // leggings waist (+0.5 px)
    add(sk.rightLeg, m2, 5 / 4, 13 / 12, 5 / 4); add(sk.leftLeg, m2, 5 / 4, 13 / 12, 5 / 4);
    add(sk.rightLeg, m1, 6 / 4, 14 / 12, 6 / 4); add(sk.leftLeg, m1, 6 / 4, 14 / 12, 6 / 4); // boots

    // the set's sword in the right hand, built from its 16x16 item picture as little 3D pixels
    if (swordImg && armSrc) {
      const cc = document.createElement('canvas'); cc.width = 16; cc.height = 16; const cg = cc.getContext('2d'); cg.drawImage(swordImg, 0, 0, 16, 16);
      const px = cg.getImageData(0, 0, 16, 16).data;
      const Group = Object.getPrototypeOf(sk.rightArm.constructor), Mesh = armSrc.constructor, Box = armSrc.geometry.constructor, Mat = base.constructor;
      const holder = new Group(), blade = new Group();
      const P = .8, geo = new Box(P, P, P * 1.2), byColor = {};
      let hx = 0, hy = 15, best = -99; // handle = the most bottom-left solid pixel
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (px[(y * 16 + x) * 4 + 3] > 100 && y - x > best) { best = y - x; hx = x; hy = y; }
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const i = (y * 16 + x) * 4; if (px[i + 3] < 100) continue;
        const k = (px[i] << 16) | (px[i + 1] << 8) | px[i + 2];
        const mat = byColor[k] || (byColor[k] = new Mat({ color: k, roughness: .35, metalness: .25, emissive: k, emissiveIntensity: .22 }));
        const m = new Mesh(geo, mat); m.position.set((x - hx - 1.5) * P, (hy - y - 1.5) * P, 0); blade.add(m);
      }
      blade.rotation.y = -Math.PI / 2 - .55; // points forward and a little out from the body, flat side half to the front
      holder.add(blade);
      holder.position.set(armSrc.position.x - .4, armSrc.position.y - 5.4, armSrc.position.z + .8);
      holder.rotation.x = -.45; holder.rotation.z = .12;
      armSrc.parent.add(holder);
    }

    // glint: diagonal pixel bands sliding over the armor only, like enchanted gear in game
    let raf, n = 0; const t0 = performance.now();
    const glint = () => {
      if (n++ % 2 === 0) {
        const off = ((performance.now() - t0) / 70) % 32;
        live.forEach(({ src, c, g, t }) => {
          g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 64, 64); g.drawImage(src, 0, 0);
          g.globalCompositeOperation = 'source-atop'; g.fillStyle = look.glint;
          for (let k = -64; k < 96; k += 32) { g.beginPath(); const x0 = k + off; g.moveTo(x0, 0); g.lineTo(x0 + 6, 0); g.lineTo(x0 + 6 + 64, 64); g.lineTo(x0 + 64, 64); g.closePath(); g.fill(); }
          g.globalCompositeOperation = 'source-over'; t.needsUpdate = true;
        });
      }
      raf = requestAnimationFrame(glint);
    };
    glint();
    // stand the player on the snow: find where the feet land on screen and move the canvas so they touch the floor
    const cv = $('canvas', stage);
    const fit = () => {
      try {
        const V = v.camera.position.constructor; let leg = sk.rightLeg.innerLayer; while (leg && !leg.isMesh) leg = leg.children.find(c => c.isMesh || c.children.length);
        if (!leg) return;
        v.playerObject.updateMatrixWorld(true); v.camera.updateMatrixWorld(); leg.geometry.computeBoundingBox();
        const p = new V(0, leg.geometry.boundingBox.min.y, 0); leg.localToWorld(p); p.project(v.camera);
        const yPx = (1 - p.y) / 2 * stage.clientHeight;
        const fl = stage.parentElement.querySelector('.floor'); const floorTop = stage.clientHeight - (fl ? fl.offsetHeight : 0);
        cv.style.transform = `translateY(${Math.round(floorTop + 4 - yPx)}px)`;
      } catch (e) { }
    };
    requestAnimationFrame(() => requestAnimationFrame(fit));
    const ro = new ResizeObserver(() => { if (stage.isConnected) { v.setSize(stage.clientWidth, stage.clientHeight); fit(); } });
    ro.observe(stage);
    const st = { v, sv, stop() { cancelAnimationFrame(raf); ro.disconnect(); v.dispose(); } };
    if (!opt.zoom) viewerState = st;
  } catch (e) {
    console.warn('3D viewer', e);
    stage.innerHTML = `<div style="display:flex;gap:10px">${['helmet', 'chestplate', 'leggings', 'boots'].map(p => `<span style="width:80px;height:80px">${icon(set + '_' + p, true)}</span>`).join('')}</div>`;
  }
}
function setAnim(name) {
  if (!viewerState) return;
  const { v, sv } = viewerState;
  if (name === 'spin') { v.autoRotate = !v.autoRotate; return v.autoRotate; }
  v.animation = new ({ idle: sv.IdleAnimation, walk: sv.WalkingAnimation, run: sv.RunningAnimation })[name]();
  if (name !== 'idle') v.animation.speed = name === 'run' ? .9 : .8;
}

/* ---------------- CRATES ---------------- */
function crates() {
  main.innerHTML = phead('Crate Keys', 'Use a key on its crate in game. Every key gives one random reward. The chances below are the real ones from our server.', X.keyIcon('#6EC8FF')) +
    layout(`<div class="rtabs" id="ctabs">${Object.entries(D.crates).map(([s, c]) => `<button class="rtab" data-crate="${s}" style="--c:${c.color}"><span style="width:28px;height:28px">${X.keyIcon(c.color)}</span>${c.key}</button>`).join('')}</div><div id="cview"></div>
    <section class="sec rv" style="margin-top:46px"><div class="sec-t"><div><h2>All keys</h2><p>Buy more than one to open more crates.</p></div></div><div id="allKeys"></div></section>`);
  const show = s => {
    if (!D.crates[s]) s = 'winter';
    $$('#ctabs .rtab').forEach(b => b.classList.toggle('on', b.dataset.crate === s));
    const c = D.crates[s], p = X.PK[c.pkg];
    const total = c.loot.reduce((a, l) => a + l[1], 0);
    const pctOf = l => +(l[1] / total * 100).toFixed(l[1] / total < .01 ? 2 : 1);
    const best = [...c.loot].sort((a, b) => a[1] - b[1]).slice(0, 4);
    const setItems = c.set ? c.loot.filter(l => l[3].startsWith(c.set + '_')).map(l => [l[3], 1, l[0], l[5], TIER[l[2]]]) : [];
    const left = c.set
      ? `<div class="screen"><div class="scr-bar"><b>${c.set.toUpperCase()} ARMOR · 3D</b><span>Drag to turn · scroll to zoom</span></div>
          <div class="viewer"><div class="stars">${starsHtml(24)}</div><div class="floor snow"></div><div class="stage" id="stage"></div>
            <div class="vctl" id="vctl"><button data-anim="idle" class="on">Stand</button><button data-anim="walk">Walk</button><button data-anim="run">Run</button><button data-anim="spin" class="on">Spin</button></div></div>
          <div class="set-row">${slotsHtml(setItems, { title: 'Full set (hover for enchants)', minRows: 1 })}</div></div>`
      : `<div class="screen"><div class="scr-bar"><b>${c.name.toUpperCase()} · PREVIEW</b><span>Like the menu in game</span></div>
          <div class="kit-wrap" style="border:0"><div class="in">${slotsHtml(c.loot.map(l => [l[3], l[4], l[0], l[5] || '', TIER[l[2]], `<span style="color:${TIER[l[2]]}">${l[2]}</span> · ${pctOf(l)}% chance`]), { title: c.name })}</div></div></div>`;
    $('#cview').innerHTML = `<div class="crate-view" style="--c:${c.color}">
      <div style="display:flex;flex-direction:column;gap:22px">${left}
        <div class="screen crate-info"><div class="scr-bar"><b>${c.key.toUpperCase()}</b>${p && X.pct(p) ? `<span class="off" style="position:static">-${X.pct(p)}%</span>` : ''}</div><div class="in">
          <h2>${c.name}</h2><p class="lead">${esc(D.pkg[c.pkg].short)}. ${c.loot.length} possible rewards.</p>
          ${c.abilities ? `<div class="abil">${c.abilities.map(([n, d], i) => `<div><i>${['♥', '⚔', '❄'][i]}</i><span><b>${n}</b><small>${d}</small></span></div>`).join('')}</div>
            <p class="hint">The custom look comes from the DreamSMP resource pack, which loads when you join.</p>` : ''}
          <div style="margin-top:14px"><b style="font-size:14px;color:#c2c6cd">Rarest rewards</b>
            <div class="rare-chips">${best.map(l => `<span class="tier" style="--tc:${TIER[l[2]]}">${esc(l[0])}${l[4] > 1 ? ' x' + l[4] : ''} · ${pctOf(l)}%</span>`).join('')}</div></div>
          ${p ? `<div class="price" style="margin-top:14px">${X.priceHtml(p)}<span style="color:#a9aeb7;font-size:13px">per key</span></div>${qtyRow(c.pkg, 'Add')}` : ''}
        </div></div>
      </div>
      <div class="screen"><div class="scr-bar"><b>REWARDS &amp; CHANCES</b><span>Hover for enchantments</span></div>
        <div class="loot">${c.loot.map(l => `<div class="loot-row" ${X.tipAttr({ name: l[0], item: l[3], ench: l[5] || '', color: TIER[l[2]] })}>${icon(l[3], !!l[5], '', X.mobOf(l[0]))}<div><b>${esc(l[0])}${l[4] > 1 ? ` <span style="color:#a9aeb7">x${l[4]}</span>` : ''}</b><small>${l[5] ? X.enchLines(l[5]).slice(0, 3).join(', ') + (X.enchLines(l[5]).length > 3 ? '…' : '') : `<span style="color:${TIER[l[2]]}">${l[2][0] + l[2].slice(1).toLowerCase()}</span>`}</small></div><span class="tier" style="--tc:${TIER[l[2]]}">${l[2]}</span><span class="chance">${pctOf(l)}%</span></div>`).join('')}</div>
      </div></div>`;
    if (c.set) {
      mountViewer($('#stage'), c.set);
      $('#vctl').onclick = e => { const b = e.target.closest('[data-anim]'); if (!b) return; const a = b.dataset.anim;
        if (a === 'spin') b.classList.toggle('on', !!setAnim('spin'));
        else { setAnim(a); $$('#vctl [data-anim]:not([data-anim=spin])').forEach(x => x.classList.toggle('on', x === b)); } };
    } else if (viewerState) { viewerState.stop(); viewerState = null; }
    if (p) bindQty(p, v => `Add ${v} ${c.key}${v > 1 ? 's' : ''}`);
    if (location.hash !== '#' + s) history.replaceState(null, '', '#' + s);
  };
  $('#ctabs').addEventListener('click', e => { const b = e.target.closest('[data-crate]'); if (b) show(b.dataset.crate); });
  window.addEventListener('hashchange', () => { show(location.hash.slice(1)); $('#ctabs').scrollIntoView({ behavior: 'smooth' }); });
  show(location.hash.slice(1));
  X.loadPackages().then(() => { show(location.hash.slice(1)); $('#allKeys').innerHTML = cardsFor(idsInCat('crates')); });
  fillInfo();
}

/* ---------------- COINS ---------------- */
function coins() {
  main.innerHTML = phead('Coins', 'Coins go straight to your account in game. Bigger packs give you more coins for each dollar.', icon('gold_ingot')) +
    layout(`<section class="sec"><div id="coinGrid"><div class="empty">Loading…</div></div></section>
      <section class="sec rv"><div class="steps">
        <div class="step"><i>1</i><b>Pick a pack</b><small>Bigger packs give more coins per dollar.</small></div>
        <div class="step"><i>2</i><b>Pay</b><small>Safe checkout by Tebex.</small></div>
        <div class="step"><i>3</i><b>Coins arrive</b><small>Added to the player you logged in with.</small></div>
        <div class="step"><i>4</i><b>Spend them</b><small>Use them in the coin shop in game. Coins can't be turned back into money.</small></div>
      </div></section>`);
  X.loadPackages().then(() => {
    const ids = idsInCat('coins'); if (!ids.length) return;
    const per = id => D.pkg[id].coins / X.PK[id].total_price;
    $('#coinGrid').innerHTML = cardsFor(ids);
    ids.slice(1).forEach(id => {
      const bonus = Math.round((per(id) / per(ids[0]) - 1) * 100);
      const card = $(`[data-add="${id}"]`)?.closest('.card');
      if (card && bonus > 0) $('.sh', card).innerHTML += ` <b style="color:var(--green)">+${bonus}% more coins per $</b>`;
    });
  });
  fillInfo();
}

/* ---------------- ITEMS ---------------- */
function items() {
  main.innerHTML = phead('Items', 'Single items given straight to your inventory.', icon('mace', true)) +
    layout(`<section class="sec"><div id="itemGrid"><div class="empty">Loading…</div></div></section>
      <section class="sec rv"><div class="spot" style="--c:#FF7A45">
        <div class="spot-vis">${icon('mace', true)}</div>
        <div><span class="ribbon" style="position:static;display:inline-block">Spotlight</span><h2 style="margin:10px 0 6px">The OP Mace</h2><p style="font-weight:500">Jump, fall, smash. The strongest mace on DreamSMP.</p>
          <div class="mc-tip"><div style="color:#FF7A45">⚔ OP Mace</div>${X.enchLines(D.items.mace[3]).map(l => `<div>${l}</div>`).join('')}</div><br>
          <button class="btn btn-main btn-lg" data-add="7891658">Add OP Mace to cart</button></div></div></section>`);
  X.loadPackages().then(() => { $('#itemGrid').innerHTML = cardsFor(idsInCat('items')); });
  fillInfo();
}

/* ---------------- FARMS ---------------- */
const farmEnd = () => D.farms.end ? new Date(D.farms.end).getTime() : 0;
const farmsOver = () => farmEnd() > 0 && Date.now() >= farmEnd();
const num = n => n.toLocaleString('en-US');
const big = n => n >= 1e6 ? '$' + +(n / 1e6).toFixed(2) + 'M' : '$' + Math.round(n / 1e3) + 'K';
function farms() {
  const F = D.farms, kinds = Object.keys(F.list);
  let kind = 'kelp', tier = 1, view = null, cut = 0, night = false, spin = true, loading = 0;
  main.innerHTML = phead('Farms', 'One egg, one whole farm. Hold it to see where the farm will stand, right click and it builds itself. Turn every farm around in 3D before you buy.', icon('melon_slice', true)) +
    layout(`
    <div class="farm-clock" id="fClock"></div>
    <div class="rtabs" id="ftabs">${kinds.map(k => `<button class="rtab" data-farm="${k}" style="--c:${F.list[k].color}"><span style="width:28px;height:28px">${icon(F.list[k].icon)}</span>${F.list[k].name}</button>`).join('')}</div>
    <div class="farm-view" id="fview">
      <div class="screen">
        <div class="scr-bar"><b id="fTitle"></b><span>Drag to turn · pinch or scroll to zoom</span></div>
        <div class="viewer farm-stage day" id="fbox"><div class="stars">${starsHtml(34)}</div><div class="stage" id="fstage"></div>
          <div class="vctl" id="fctl"><button data-sky="day" class="on">Day</button><button data-sky="night">Night</button><button data-turn class="on">Spin</button></div></div>
        <label class="farm-cut"><span>Look inside</span><input type="range" id="fcut" min="0" max="17" value="0" aria-label="Look inside"></label>
        <dl class="nums" id="fnums"></dl>
      </div>
      <div class="rank-card" id="fcard"></div>
    </div>
    <section class="sec rv" style="margin-top:46px"><div class="sec-t"><div><h2>How a farm works</h2><p>From the store to the first full chest.</p></div></div>
      <div class="steps">
        <div class="step"><i>1</i><b>Get the egg</b><small>It is given to your player after the payment. Inventory full? It waits for you.</small></div>
        <div class="step"><i>2</i><b>Hold it</b><small>You see the farm in the world. Green fits, red does not. Left click turns it.</small></div>
        <div class="step"><i>3</i><b>Right click</b><small>The farm builds itself, block by block, on free land or in your claim.</small></div>
        <div class="step"><i>4</i><b>Collect</b><small>It works while somebody is near. Everything lands in the chests in the hall.</small></div>
      </div></section>
    <section class="sec rv"><div class="sec-t"><div><h2>All farms</h2><p>Six farms, two sizes. Only for ${F.days} days.</p></div></div><div class="grid farm-grid" id="fall"></div></section>`);
  const pk = slug => X.PK[F.ids[slug]];
  const canBuy = slug => !farmsOver() && farmEnd() && pk(slug);
  const buyBtn = (slug, cls, label) => canBuy(slug) ? `<button class="btn btn-main ${cls}" data-add="${F.ids[slug]}">${label}</button>` : `<button class="btn btn-main ${cls}" disabled>${farmsOver() ? 'Sale is over' : 'Opens soon'}</button>`;
  const price = i => `<div class="price"><b>₹${F.tiers[i].inr}</b><em>${usd(F.tiers[i].usd)}</em></div>`;
  const clock = () => {
    const el = $('#fClock'); if (!el) return; const left = Math.max(0, farmEnd() - Date.now()), s = Math.floor(left / 1000);
    if (!farmEnd()) { el.innerHTML = `<div><b>Only for ${F.days} days</b><small>The farms open on the server soon. Then they are here for ${F.days} days and gone again.</small></div>`; return; }
    if (!s) { if (!el.dataset.over) { el.dataset.over = 1; el.innerHTML = '<div><b>The farm sale is over</b><small>Every farm that was bought keeps working.</small></div>'; card(); all(); } return; }
    const box = (v, t) => `<span><b>${String(v).padStart(2, '0')}</b><small>${t}</small></span>`;
    el.innerHTML = `<div><b>Only for ${F.days} days</b><small>After that the farms leave the store and the server. What you bought stays yours.</small></div><div class="digits">${box(Math.floor(s / 86400), 'days')}${box(Math.floor(s % 86400 / 3600), 'hours')}${box(Math.floor(s % 3600 / 60), 'min')}${box(s % 60, 'sec')}</div>`;
  };
  const card = () => {
    const f = F.list[kind], z = f.size[tier], t = F.tiers[tier], slug = kind + '-' + t.n;
    $('#fTitle').textContent = `${t.name} ${f.name} Farm`.toUpperCase();
    $('#fview').style.setProperty('--c', f.color);
    $('#fnums').innerHTML = [[num(z.rate), 'items per hour'], [z.w + ' x ' + z.d, 'blocks of land'], [z.h, 'blocks high'], [num(z.blocks), 'blocks built for you']].map(([a, b]) => `<div><dt>${b}</dt><dd>${a}</dd></div>`).join('');
    $('#fcard').innerHTML = `<div class="top"><div class="farm-ic">${icon(f.icon)}</div><h2>${t.name} ${f.name} Farm</h2><div class="sub">${esc(f.text)}</div></div>
      <div class="body">
        <div class="farm-size">${F.tiers.map((x, i) => `<button data-tier="${i}" class="${i === tier ? 'on' : ''}"><img src="img/farms/${kind}-${x.n}.webp" alt=""><b>${x.name}</b><small>₹${x.inr}</small></button>`).join('')}</div>
        <ul class="perks">
          <li><span>About ${num(z.rate)} ${f.item} per hour</span></li>
          <li><span>Worth about ${big(z.rate * f.sell)} per hour in /sell, before your rank and sell wand bonus</span></li>
          <li><span>${z.chests} chests, room for ${num(z.chests * 27 * 64)} items</span></li>
          <li><span>One egg builds the whole farm, nothing to craft</span></li>
          <li><span>Works on land that is free or claimed by you</span></li>
        </ul>
        ${price(tier)}
        <div style="margin-top:14px">${buyBtn(slug, 'btn-lg btn-block', 'Add to cart')}</div>
        <div class="upg">Given to your player in game. Be online on ${D.ip}.</div>
      </div>`;
  };
  const all = () => { $('#fall').innerHTML = F.tiers.map((t, i) => kinds.map(k => { const f = F.list[k], slug = k + '-' + t.n; return `<article class="card rv in" style="--c:${f.color}">
      <a class="vis" href="#${slug}"><span class="ribbon">${F.days} days only</span><img class="farm-pic" src="img/farms/${slug}.webp" alt="${t.name} ${f.name} Farm" loading="lazy"></a>
      <div class="bd"><h3>${t.name} ${f.name}</h3><div class="sh">About ${num(f.size[i].rate)} ${f.item} per hour</div>${price(i)}
      <div class="act"><a class="btn btn-ghost" href="#${slug}">3D view</a>${buyBtn(slug, '', 'Add to cart')}</div></div></article>`; }).join('')).join(''); };
  const still = () => { $('#fstage').innerHTML = `<img class="farm-still" src="img/farms/${kind}-${F.tiers[tier].n}${night ? '-night' : ''}.webp" alt="">`; };
  const model = async () => {
    const slug = kind + '-' + F.tiers[tier].n, me = ++loading;
    try {
      if (!view) { still(); const v = await window.FARM3D.mount($('#fstage'), slug, { cut, night, spin }); view = v; if (me !== loading) await v.show(kind + '-' + F.tiers[tier].n); }
      else { await view.cut(cut); await view.show(slug); }
    } catch (e) { console.warn('3D farm', e); if (!view) { still(); $('.farm-cut').hidden = true; $('#fctl [data-turn]').hidden = true; } }
  };
  const open = (hash, jump) => {
    const [k, n] = hash.split('-'); if (F.list[k]) { kind = k; const i = F.tiers.findIndex(t => t.n === +n); if (i >= 0) tier = i; }
    $$('#ftabs .rtab').forEach(b => b.classList.toggle('on', b.dataset.farm === kind));
    history.replaceState(null, '', '#' + kind + '-' + F.tiers[tier].n); card(); model();
    if (jump) $('#ftabs').scrollIntoView({ behavior: 'smooth' });
  };
  $('#ftabs').addEventListener('click', e => { const b = e.target.closest('[data-farm]'); if (b) open(b.dataset.farm + '-' + F.tiers[tier].n); });
  $('#fcard').addEventListener('click', e => { const b = e.target.closest('[data-tier]'); if (b) open(kind + '-' + F.tiers[+b.dataset.tier].n); });
  $('#fall').addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); open(a.getAttribute('href').slice(1), true); } });
  $('#fctl').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.sky) { night = b.dataset.sky === 'night'; $$('#fctl [data-sky]').forEach(x => x.classList.toggle('on', x === b)); $('#fbox').classList.toggle('day', !night); $('#fbox').classList.toggle('night', night); view ? view.night(night) : still(); }
    else { spin = !spin; b.classList.toggle('on', spin); view?.spin(spin); }
  });
  let ask; $('#fcut').addEventListener('input', e => { cut = +e.target.value; if (ask) return; ask = requestAnimationFrame(() => { ask = 0; view?.cut(cut); }); });
  window.addEventListener('hashchange', () => open(location.hash.slice(1), true));
  open(location.hash.slice(1)); all(); clock(); setInterval(clock, 1000);
  X.loadPackages().then(() => { card(); all(); });
  fillInfo();
}

/* ---------------- PACKAGE ---------------- */
const ITEM_INFO = {
  claim: { t: 'Claim more land for your base.', li: ['+1,000 claim blocks added to your account', 'Stacks with blocks you earn by playing', 'Protect a bigger base from griefers'] },
  elytra: { t: 'Skip the End and start flying today.', li: ['1 Elytra given to your inventory', 'Use it with firework rockets', 'Repair it with Mending books'] },
  mace: { t: 'The strongest Mace on the server.', li: ['Density VII: huge smash damage', 'Breach VII: ignores armor', 'Wind Burst VII: launches you back up after a hit'], item: D.items.mace },
  money: { t: 'Start rich.', li: ['$1,000,000 added to your balance', 'Use it to trade with players and buy from shops'] }
};
function pkgPage() {
  const id = +new URLSearchParams(location.search).get('id');
  const m = D.pkg[id];
  if (!m) { main.innerHTML = `<div class="wrap doc"><h1>Not found</h1><p>This package doesn't exist. <a href="index.html">Back to store</a></p></div>`; return; }
  if (m.kind === 'rank' || m.kind === 'crate' || m.kind === 'farm') { location.replace(linkFor(id)); return; }
  const render = () => {
    const p = X.PK[id]; if (!p) return;
    const info = m.kind === 'coins' ? { t: `${m.coins.toLocaleString()} coins for the DreamSMP coin shop.`, li: [`${m.coins.toLocaleString()} coins added to your account`, 'Given right after payment', 'Spend them in the coin shop'] } : ITEM_INFO[m.slug];
    document.title = X.cleanName(p.name) + ' · DreamSMP Store';
    main.innerHTML = `<div class="wrap page"><div class="prod" style="--c:${m.color}">
      <div class="prod-vis" ${info.item ? X.tipAttr({ name: info.item[2], item: info.item[0], ench: info.item[3], color: '#FF7A45' }) : ''}>${X.pct(p) ? `<span class="off">-${X.pct(p)}%</span>` : ''}${icon(m.icon, m.kind === 'item' && m.slug !== 'money' && m.slug !== 'claim')}</div>
      <div><div class="crumbs"><a href="index.html">Store</a> / <a href="${m.kind === 'coins' ? 'coins.html' : 'items.html'}">${m.kind === 'coins' ? 'Coins' : 'Items'}</a></div>
        <h1>${esc(X.cleanName(p.name))}</h1>
        <div class="desc"><p>${info.t}</p><ul>${info.li.map(l => `<li>${l}</li>`).join('')}</ul></div>
        <div class="price">${X.priceHtml(p)}</div>
        ${qtyRow(id, 'Add to cart')}
        <p class="hint" style="margin-top:14px">Secure checkout by Tebex · Given to your player after payment</p>
      </div></div></div>${infoBand()}`;
    bindQty(p, () => 'Add to cart');
    fillInfo();
  };
  X.loadPackages().then(render);
}

({ home, ranks, crates, coins, farms, items, package: pkgPage })[page]?.();
})();
