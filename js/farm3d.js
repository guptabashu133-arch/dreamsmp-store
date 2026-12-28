/* DreamSMP farms in 3D: a small WebGL2 viewer that draws the same blocks the farm egg builds on the server.
   data/farms/<id>.json = the plan (size, block names, runs of blocks), img/farms/blocks.png = the block pictures. */
(() => {
/* one line of the picture strip per name, "name*8" = 8 frames that move */
const TILES = ('black_concrete blackstone blue_ice brown_concrete cactus_side cactus_top carved_pumpkin pumpkin_side pumpkin_top chiseled_polished_blackstone chiseled_red_sandstone red_sandstone_top coal_block cut_red_sandstone dark_prismarine dirt farmland_moist glass '
  + 'grass_block_top grass_block_side green_concrete green_terracotta hopper_outside hopper_top kelp*5 kelp_plant*5 lava*10 light_blue_concrete lime_concrete lime_terracotta lime_wool magma*3 melon_stem melon_side melon_top mud_bricks observer_front observer_back observer_side observer_top '
  + 'ochre_froglight_side ochre_froglight_top orange_concrete packed_ice packed_mud pink_concrete piston_top piston_bottom piston_side polished_basalt_side polished_basalt_top polished_blackstone_bricks prismarine*4 prismarine_bricks red_concrete redstone sand sea_lantern*5 shroomlight smooth_basalt '
  + 'quartz_block_bottom sandstone_top smooth_stone snow soul_soil stripped_spruce_log stripped_spruce_log_top sugar_cane verdant_froglight_side verdant_froglight_top water*8 white_concrete basalt_side basalt_top gray_stained_glass green_stained_glass light_blue_stained_glass lime_stained_glass '
  + 'orange_stained_glass white_stained_glass yellow_stained_glass acacia_planks bamboo_planks birch_planks crimson_planks mangrove_planks warped_planks chest_front chest_side chest_top short_grass poppy dandelion oxeye_daisy dead_bush '
  + 'p_face p_head p_hair p_back p_body p_bodyback p_arm p_leg').split(' ');
const AT = {}; let LAYERS = 0;
for (const t of TILES) { const [n, f] = t.split('*'); AT[n] = [LAYERS, +(f || 1)]; LAYERS += +(f || 1); }

/* what a block looks like: t = [top, side, bottom], em = light it gives */
const SAME = n => [n, n, n];
const LOOK = {
  smooth_sandstone: SAME('sandstone_top'), chiseled_red_sandstone: ['red_sandstone_top', 'chiseled_red_sandstone', 'red_sandstone_top'], cut_red_sandstone: ['red_sandstone_top', 'cut_red_sandstone', 'red_sandstone_top'],
  smooth_quartz: SAME('quartz_block_bottom'), snow_block: SAME('snow'), magma_block: SAME('magma'), polished_basalt: ['polished_basalt_top', 'polished_basalt_side', 'polished_basalt_top'], basalt: ['basalt_top', 'basalt_side', 'basalt_top'],
  ochre_froglight: ['ochre_froglight_top', 'ochre_froglight_side', 'ochre_froglight_top'], verdant_froglight: ['verdant_froglight_top', 'verdant_froglight_side', 'verdant_froglight_top'],
  grass_block: ['grass_block_top', 'grass_block_side', 'dirt'], melon: ['melon_top', 'melon_side', 'melon_top'], carved_pumpkin: ['pumpkin_top', 'pumpkin_side', 'pumpkin_top'], stripped_spruce_log: SAME('stripped_spruce_log')
};
const LIGHT = { sea_lantern: 15, ochre_froglight: 15, verdant_froglight: 15, shroomlight: 15, lava: 15, magma_block: 3 };
const GLOW = { sea_lantern: 1, ochre_froglight: 1, verdant_froglight: 1, shroomlight: 1, lava: 1, magma_block: .45 };
const GROUND = { cactus: 'sand', snow: 'snow_block', basalt: 'blackstone' };
function block(s) {
  const [, n, p] = /^([a-z_]+)(?:\[(.*)])?$/.exec(s), prop = {};
  (p || '').split(',').forEach(x => { const [a, b] = x.split('='); prop[a] = b; });
  const b = { n, prop, t: LOOK[n] || (AT[n] ? SAME(n) : null), em: LIGHT[n] || 0, glow: GLOW[n] || 0, kind: 'cube', solid: true };
  if (n === 'light') return { ...b, kind: 'none', solid: false, em: +prop.level || 0 };
  if (n === 'glass' || n === 'glass_pane') return { ...b, t: SAME('glass'), kind: 'glass', solid: false };
  if (n.endsWith('_stained_glass')) return { ...b, kind: 'glass', solid: false, clear: true };
  if (n === 'water') return { ...b, kind: 'fluid', solid: false, clear: true, top: 14 / 16 };
  if (n === 'lava') return { ...b, kind: 'fluid', solid: false, top: 14 / 16 };
  if (/^(sugar_cane|melon_stem|kelp|kelp_plant|short_grass|poppy|dandelion|oxeye_daisy|dead_bush)$/.test(n)) return { ...b, kind: 'cross', solid: false, wet: n.startsWith('kelp') };
  if (/^(chest|hopper|cactus|redstone_wire|piston|observer|farmland)$/.test(n) || n.endsWith('_wall_sign')) return { ...b, kind: n.endsWith('_sign') ? 'sign' : n, solid: n === 'piston' || n === 'observer' };
  return b;
}

/* ---------------- plan -> triangles ---------------- */
/* six sides: normal, and the corner + the two directions that make u (to the right) and v (up) seen from outside */
const SIDES = [
  { n: [0, 1, 0], o: [0, 1, 1], u: [1, 0, 0], v: [0, 0, -1], s: 1, f: 'up' }, { n: [0, -1, 0], o: [0, 0, 0], u: [1, 0, 0], v: [0, 0, 1], s: .52, f: 'down' },
  { n: [0, 0, 1], o: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], s: .84, f: 'south' }, { n: [0, 0, -1], o: [1, 0, 0], u: [-1, 0, 0], v: [0, 1, 0], s: .78, f: 'north' },
  { n: [1, 0, 0], o: [1, 0, 1], u: [0, 0, -1], v: [0, 1, 0], s: .66, f: 'east' }, { n: [-1, 0, 0], o: [0, 0, 0], u: [0, 0, 1], v: [0, 1, 0], s: .7, f: 'west' }
];
const M = 13; // land around the farm
function build(plan, cut, id) {
  const { w, h, d } = plan, W = w + 2 * M, D = d + 2 * M, H = h + 2, at = (x, y, z) => ((y * D) + z + M) * W + x + M;
  const ids = [null], known = {}; const num = s => known[s] || (known[s] = ids.push(block(s)) - 1);
  const cells = new Uint8Array(W * D * H), land = num(GROUND[id.split('-')[0]] || 'grass_block');
  const names = plan.n.map(num); let i = 0;
  for (let k = 0; k < plan.b.length; k += 2) { const v = plan.b[k]; for (let c = plan.b[k + 1]; c--; i++) if (v >= 0) { const x = i % w, z = (i / w | 0) % d, y = i / w / d | 0; if (z < d - cut || !y) cells[at(x, y, z)] = names[v]; } }
  // land, a little higher and lower plants on it
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, R = Math.max(w, d) / 2 + M;
  const plants = { sand: ['dead_bush'], grass_block: ['short_grass', 'short_grass', 'short_grass', 'short_grass', 'poppy', 'dandelion', 'oxeye_daisy'] }[ids[land].n];
  for (let z = -M; z < d + M; z++) for (let x = -M; x < w + M; x++) {
    const inside = x >= 0 && x < w && z >= 0 && z < d;
    if (inside && z < d - cut) continue;
    cells[at(x, 0, z)] = land; const r = rnd();
    if (!inside && plants && r < (plants.length > 1 ? .13 : .02) && !(z >= d && x > w / 2 - 7 && x < w / 2 + 7)) cells[at(x, 1, z)] = num(plants[rnd() * plants.length | 0]);
  }
  // light: from the sky and from lamps, like in the game
  const solid = new Uint8Array(ids.length); ids.forEach((b, k) => solid[k] = b && b.solid ? 1 : 0);
  const sky = new Uint8Array(cells.length), lamp = new Uint8Array(cells.length), step = [1, -1, W, -W, W * D, -W * D];
  const flow = (l, q) => { for (let a = 0; a < q.length; a++) { const c = q[a], v = l[c] - 1; if (v < 1) continue; for (const s of step) { const n = c + s; if (n >= 0 && n < cells.length && !solid[cells[n]] && l[n] < v) { l[n] = v; q.push(n); } } } };
  let q = [];
  for (let c = 0; c < W * D; c++) for (let y = H - 1; y >= 0; y--) { const n = y * W * D + c; if (solid[cells[n]]) break; sky[n] = 15; q.push(n); }
  flow(sky, q); q = [];
  for (let c = 0; c < cells.length; c++) { const e = cells[c] && ids[cells[c]].em; if (e) { lamp[c] = e; q.push(c); } }
  flow(lamp, q);

  const out = { land: [], full: [], clear: [] };
  const get = (x, y, z) => y < 0 ? land : x < -M || z < -M || x >= w + M || z >= d + M || y >= H ? 0 : cells[at(x, y, z)];
  const isSolid = (x, y, z) => solid[get(x, y, z)] === 1;
  const lightAt = (l, x, y, z) => x < -M || z < -M || x >= w + M || z >= d + M || y >= H || y < 0 ? (l === sky ? 15 : 0) : l[at(x, y, z)];
  /* p = 4 corners (left bottom, right bottom, right top, left top), uv the same way, l = [shade, sky, lamp] for each corner */
  const quad = (to, p, uv, tile, l, glow) => { const [a, f] = AT[tile]; for (const k of [0, 1, 2, 0, 2, 3]) to.push(p[k][0], p[k][1], p[k][2], uv[k][0], uv[k][1], a, f, l[k][0], l[k][1], l[k][2], glow); };
  const UV = [[0, 1], [1, 1], [1, 0], [0, 0]], turnUV = n => UV.map((_, i) => UV[(i + n) % 4]);
  const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const AO = [.42, .62, .82, 1];
  const corners = (x, y, z, s) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([du, dv]) => {
    const c = [x + s.n[0], y + s.n[1], z + s.n[2]], A = add(c, s.u, du), B = add(c, s.v, dv), C = add(A, s.v, dv);
    const a = isSolid(...A), b = isSolid(...B), e = isSolid(...C) || a && b;
    const all = [c, a ? c : A, b ? c : B, e ? c : C]; let sl = 0, ll = 0; for (const t of all) { sl += lightAt(sky, ...t); ll += lightAt(lamp, ...t); }
    return [s.s * AO[3 - a - b - e], sl / 4, ll / 4];
  });
  const flat = (x, y, z, shade) => { const l = [shade, lightAt(sky, x, y, z), lightAt(lamp, x, y, z)]; return [l, l, l, l]; };
  /* a box inside of one block, in 16ths. tiles: [top, side, bottom] or a function of the side */
  const box = (to, x, y, z, b, tiles, glow, skip) => {
    for (const s of SIDES) {
      if (skip && skip(s)) continue;
      const lo = [b[0] / 16, b[1] / 16, b[2] / 16], hi = [b[3] / 16, b[4] / 16, b[5] / 16], size = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]];
      const o = [0, 1, 2].map(i => [x, y, z][i] + lo[i] + s.o[i] * size[i]), U = s.u.map((v, i) => v * size[i]), V = s.v.map((v, i) => v * size[i]);
      const p = [o, o.map((v, i) => v + U[i]), o.map((v, i) => v + U[i] + V[i]), o.map((v, i) => v + V[i])];
      const side = s.n[1] === 0, un = side ? [s.u[0] ? (s.u[0] > 0 ? lo[0] : 1 - hi[0]) : (s.u[2] > 0 ? lo[2] : 1 - hi[2]), Math.abs(U[0] + U[2])] : [lo[0], size[0]], vn = side ? [1 - hi[1], size[1]] : [lo[2], size[2]];
      const uv = [[un[0], vn[0] + vn[1]], [un[0] + un[1], vn[0] + vn[1]], [un[0] + un[1], vn[0]], [un[0], vn[0]]];
      const t = typeof tiles === 'function' ? tiles(s) : tiles[s.f === 'up' ? 0 : s.f === 'down' ? 2 : 1];
      quad(to, p, uv, t, flat(x, y, z, s.s), glow || 0);
    }
  };
  const cross = (to, x, y, z, tile, sway) => { const l = flat(x, y, z, .95), a = .146, b = .854; for (const [p, r] of [[[a, a], [b, b]], [[a, b], [b, a]]]) quad(to, [[x + p[0], y, z + p[1]], [x + r[0], y, z + r[1]], [x + r[0], y + 1, z + r[1]], [x + p[0], y + 1, z + p[1]]], UV, tile, l, 0); };
  const OPP = { up: 'down', down: 'up', north: 'south', south: 'north', east: 'west', west: 'east' };
  /* how often the side picture of a piston or observer has to be turned so its head points to "f" */
  const TURN = { south: { east: 1, west: 3 }, north: { east: 3, west: 1 }, up: { east: 1, west: 3 }, down: { east: 1, west: 3 } };
  let made = 0;
  for (let y = 0; y < H; y++) for (let z = -M; z < d + M; z++) for (let x = -M; x < w + M; x++) {
    const me = cells[at(x, y, z)]; if (!me) continue;
    const b = ids[me], away = x < 0 || z < 0 || x >= w || z >= d || y === 0 && z >= d - cut, to = away ? out.land : b.clear ? out.clear : out.full; made++;
    if (b.kind === 'none') continue;
    if (b.kind === 'cube' || b.kind === 'glass' || b.kind === 'piston' || b.kind === 'observer') {
      for (const s of SIDES) {
        const nb = get(x + s.n[0], y + s.n[1], z + s.n[2]);
        if (solid[nb] || b.kind === 'glass' && nb === me || away && s.f !== 'up' && y === 0) continue;
        const o = [x + s.o[0], y + s.o[1], z + s.o[2]], p = [o, add(o, s.u, 1), add(add(o, s.u, 1), s.v, 1), add(o, s.v, 1)];
        let tile, uv = UV; const f = b.prop.facing;
        if (b.kind === 'piston') { tile = s.f === f ? 'piston_top' : s.f === OPP[f] ? 'piston_bottom' : 'piston_side'; if (tile === 'piston_side' && TURN[s.f]) uv = turnUV(TURN[s.f][f] || 0); }
        else if (b.kind === 'observer') { tile = s.f === f ? 'observer_front' : s.f === OPP[f] ? 'observer_back' : s.f === 'up' ? 'observer_top' : 'observer_side'; }
        else if (b.n === 'carved_pumpkin' && s.f === 'south') tile = 'carved_pumpkin';
        else tile = b.t[s.f === 'up' ? 0 : s.f === 'down' ? 2 : 1];
        const l = corners(x, y, z, s);
        // cut the square the other way when the shadow asks for it, so corners look round
        const turn = l[0][0] + l[2][0] < l[1][0] + l[3][0] ? 1 : 0, r = a => turn ? [a[1], a[2], a[3], a[0]] : a;
        quad(to, r(p), r(uv), tile, r(l), b.glow);
      }
    } else if (b.kind === 'fluid') {
      const over = ids[get(x, y + 1, z)], top = over && over.n === b.n ? 1 : b.top;
      box(to, x, y, z, [0, 0, 0, 16, top * 16, 16], b.t, b.glow, s => { const nb = get(x + s.n[0], y + s.n[1], z + s.n[2]); return solid[nb] || nb && (ids[nb].n === b.n || ids[nb].wet || b.n === 'water' && ids[nb].kind === 'glass' && s.f !== 'up'); });
    } else if (b.kind === 'cross') {
      cross(to, x, y, z, b.n);
      if (b.wet) box(out.clear, x, y, z, [0, 0, 0, 16, 16, 16], SAME('water'), 0, s => { const nb = get(x + s.n[0], y + s.n[1], z + s.n[2]); return solid[nb] || nb && (ids[nb].n === 'water' || ids[nb].wet || ids[nb].kind === 'glass' && s.f !== 'up'); });
    } else if (b.kind === 'cactus') { box(to, x, y, z, [1, 0, 1, 15, 16, 15], ['cactus_top', 'cactus_side', 'cactus_top'], 0); }
    else if (b.kind === 'farmland') box(to, x, y, z, [0, 0, 0, 16, 15, 16], ['farmland_moist', 'dirt', 'dirt'], 0, s => s.f !== 'up' && isSolid(x + s.n[0], y + s.n[1], z + s.n[2]));
    else if (b.kind === 'redstone_wire') quad(to, [[x, y + .03, z + 1], [x + 1, y + .03, z + 1], [x + 1, y + .03, z], [x, y + .03, z]], UV, 'redstone', flat(x, y, z, 1), .5);
    else if (b.kind === 'hopper') { box(to, x, y, z, [0, 10, 0, 16, 16, 16], ['hopper_top', 'hopper_outside', 'hopper_outside'], 0); box(to, x, y, z, [4, 4, 4, 12, 10, 12], SAME('hopper_outside'), 0, s => s.f === 'up'); box(to, x, y, z, [6, 0, 6, 10, 4, 10], SAME('hopper_outside'), 0, s => s.f === 'up'); }
    else if (b.kind === 'chest') box(to, x, y, z, [b.prop.type === 'right' ? 0 : 1, 0, 1, b.prop.type === 'left' ? 16 : 15, 14, 15].map((v, i) => i === 0 ? (b.prop.type === 'left' ? 1 : 0) : i === 3 ? (b.prop.type === 'right' ? 15 : 16) : v), s => s.f === 'up' ? 'chest_top' : s.f === 'south' ? 'chest_front' : 'chest_side', 0);
    else if (b.kind === 'sign') box(to, x, y, z, [0, 4.5, 0, 16, 12.5, 2], SAME(b.n.replace('_wall_sign', '_planks')), 0);
  }
  // a player next to the door, to show how big it all is
  const px = Math.floor(w / 2) - 5.2, pz = d + 2.2, L = flat(Math.floor(px), 1, Math.floor(pz), 1);
  const part = (x0, y0, z0, x1, y1, z1, t) => { for (const s of SIDES) { const lo = [x0, y0, z0], sz = [x1 - x0, y1 - y0, z1 - z0], o = lo.map((v, i) => v + s.o[i] * sz[i]), U = s.u.map((v, i) => v * sz[i]), V = s.v.map((v, i) => v * sz[i]); const g = L.map(l => [s.s, l[1], l[2]]); quad(out.full, [o, o.map((v, i) => v + U[i]), o.map((v, i) => v + U[i] + V[i]), o.map((v, i) => v + V[i])], UV, t(s.f), g, 0); } };
  const u = .0585; // 32 pixels = 1.87 blocks
  part(px - 4 * u, 1 + 24 * u, pz - 4 * u, px + 4 * u, 1 + 32 * u, pz + 4 * u, f => f === 'south' ? 'p_face' : f === 'up' ? 'p_hair' : f === 'north' ? 'p_back' : 'p_head');
  part(px - 4 * u, 1 + 12 * u, pz - 2 * u, px + 4 * u, 1 + 24 * u, pz + 2 * u, f => f === 'north' ? 'p_bodyback' : 'p_body');
  for (const a of [-8, 4]) part(px + a * u, 1 + 12 * u, pz - 2 * u, px + (a + 4) * u, 1 + 24 * u, pz + 2 * u, () => 'p_arm');
  for (const a of [-4, 0]) part(px + a * u, 1, pz - 2 * u, px + (a + 4) * u, 1 + 12 * u, pz + 2 * u, () => 'p_leg');
  return { out, w, h, d, R, blocks: plan.b.reduce((s, v, k) => s + (k % 2 && plan.b[k - 1] >= 0 ? v : 0), 0) };
}

/* ---------------- drawing ---------------- */
const VS = `#version 300 es
in vec3 p; in vec2 uv; in vec2 tile; in vec3 l; in float glow; uniform mat4 m; uniform float time; uniform vec4 foot; uniform vec2 fade;
out vec2 vuv; flat out float layer; out vec3 vl; out float vg; out float va;
void main(){ gl_Position = m * vec4(p,1.); vuv = uv; layer = tile.x + mod(floor(time * 5.), tile.y); vl = l; vg = glow; va = fade.y > 0. ? 1. - smoothstep(fade.x, fade.y, length(max(abs(p.xz - foot.xy) - foot.zw, 0.))) : 1.; }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DArray; uniform sampler2DArray tex; uniform float night; in vec2 vuv; flat in float layer; in vec3 vl; in float vg; in float va; out vec4 o;
float curve(float v){ float f = clamp(v / 15., 0., 1.); return f / (4. - 3. * f); }
void main(){ vec4 c = texture(tex, vec3(vuv, layer)); if (c.a < .12) discard;
  if (c.a > .72) c /= c.a;
  vec3 day = mix(vec3(1.02,1.,.97), vec3(.13,.17,.30), night), lampc = mix(vec3(.92,.84,.70), vec3(1.12,.93,.66), night);
  vec3 s = curve(vl.y) * day, b = curve(vl.z) * lampc, li = (s + b * (1. - .75 * min(1., max(s.r, s.b))) + .05) * vl.x;
  li = mix(li, vec3(mix(1.03, 1.12, night)), vg);
  o = vec4(min(c.rgb * li, vec3(c.a)), c.a) * va; }`;
const files = {};
const plan = id => files[id] || (files[id] = fetch(`data/farms/${id}.json?v=1`).then(r => { if (!r.ok) throw new Error('plan ' + r.status); return r.json(); }).catch(e => { delete files[id]; throw e; }));
let strip; const picture = () => strip || (strip = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'img/farms/blocks.png?v=1'; }));
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };

/** Puts a farm into an element. Gives back { show(id), cut(n), night(on), spin(on), stop(), picture(w,h) }. */
async function mount(el, id, opt = {}) {
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { antialias: true, alpha: true, preserveDrawingBuffer: !!opt.keep });
  if (!gl) throw new Error('no webgl2');
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const img = await picture(), un = n => gl.getUniformLocation(pr, n), U = { m: un('m'), time: un('time'), night: un('night'), foot: un('foot'), fade: un('fade') };
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, 16, 16, LAYERS, 0, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); let off = 0;
  for (const [n, c] of [['p', 3], ['uv', 2], ['tile', 2], ['l', 3], ['glow', 1]]) { const a = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, c, gl.FLOAT, false, 44, off); off += c * 4; }
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const st = { yaw: opt.yaw ?? .62, pitch: opt.pitch ?? .36, zoom: opt.zoom || 1, spin: opt.spin !== false, night: opt.night ? 1 : 0, nightTo: opt.night ? 1 : 0, cut: opt.cut || 0, id, scene: null, parts: null, seen: true, dead: false };
  const load = async () => {
    const want = st.id + ':' + st.cut, pl = await plan(st.id); if (st.dead || want !== st.id + ':' + st.cut) return;
    const s = build(pl, st.cut, st.id), all = [s.out.land, s.out.full, s.out.clear], data = new Float32Array(all.reduce((a, x) => a + x.length, 0)); let o = 0;
    st.parts = all.map(x => { data.set(x, o); const r = [o / 11, x.length / 11]; o += x.length; return r; });
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); delete s.out; st.scene = s;
  };
  const draw = (w, h, t) => {
    const s = st.scene; if (!s) return;
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const f = 1 / Math.tan(.27), asp = w / h, half = Math.hypot(s.w, s.d) / 2, tall = s.h / 2 + 1.5;
    // far enough back for the height and for the widest turn
    const need = Math.max(tall * Math.cos(st.pitch) + half * Math.sin(st.pitch), half / asp) * f + half * .72, dist = need * (opt.space || 1.08) / st.zoom;
    const cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), cp = Math.cos(st.pitch), sp = Math.sin(st.pitch), T = [s.w / 2, s.h * .47, s.d / 2];
    const back = [sy * cp, sp, cy * cp], E = T.map((v, i) => v + back[i] * dist), right = [cy, 0, -sy], up = [back[1] * right[2] - back[2] * right[1], back[2] * right[0] - back[0] * right[2], back[0] * right[1] - back[1] * right[0]], dot = a => -(a[0] * E[0] + a[1] * E[1] + a[2] * E[2]);
    const view = [right[0], up[0], back[0], 0, right[1], up[1], back[1], 0, right[2], up[2], back[2], 0, dot(right), dot(up), dot(back), 1], n = Math.max(.5, dist - 90), fa = dist + 120;
    gl.uniformMatrix4fv(U.m, false, mul([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0], view));
    gl.uniform1f(U.time, t); gl.uniform1f(U.night, st.night); gl.uniform4f(U.foot, s.w / 2, s.d / 2, s.w / 2, s.d / 2);
    const [land, full, clear] = st.parts;
    gl.enable(gl.BLEND); gl.uniform2f(U.fade, M * .35, M - .6); gl.drawArrays(gl.TRIANGLES, ...land);
    gl.uniform2f(U.fade, 0, 0); gl.disable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES, ...full); gl.enable(gl.CULL_FACE);
    gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, ...clear); gl.depthMask(true);
  };
  await load();
  const api = {
    get info() { return st.scene; }, get state() { return st; },
    show(id) { st.id = id; return load(); }, cut(n) { st.cut = Math.max(0, n | 0); return load(); }, night(on) { st.nightTo = on ? 1 : 0; }, spin(on) { st.spin = on; },
    stop() { st.dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); gl.getExtension('WEBGL_lose_context')?.loseContext(); canvas.remove(); },
    picture(w, h, t = 0) { canvas.width = w; canvas.height = h; st.night = st.nightTo; draw(w, h, t); return canvas; }
  };
  let raf, last = 0; const ro = new ResizeObserver(() => fit()), io = new IntersectionObserver(e => { st.seen = e[0].isIntersecting; });
  const fit = () => { const r = Math.min(opt.sharp || 1.75, devicePixelRatio || 1); canvas.width = Math.max(1, el.clientWidth * r | 0); canvas.height = Math.max(1, el.clientHeight * r | 0); };
  el.innerHTML = ''; canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab;outline:none'; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', '3D view of the farm'); el.appendChild(canvas);
  if (opt.keep) return api;
  fit(); ro.observe(el); io.observe(el);
  // drag to turn, two fingers or the wheel (after a click) to zoom
  const fingers = new Map(); let gap = 0, mine = false;
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); mine = true; canvas.style.cursor = 'grabbing'; st.hold = performance.now(); });
  canvas.addEventListener('pointermove', e => {
    const a = fingers.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; fingers.set(e.pointerId, [e.clientX, e.clientY]); st.hold = performance.now();
    if (fingers.size > 1) { const [p, q] = [...fingers.values()], g = Math.hypot(p[0] - q[0], p[1] - q[1]); if (gap) st.zoom = Math.min(4, Math.max(.7, st.zoom * g / gap)); gap = g; return; }
    st.yaw -= dx * .008; st.pitch = Math.min(1.35, Math.max(.03, st.pitch + dy * .006));
  });
  const up = e => { fingers.delete(e.pointerId); gap = 0; canvas.style.cursor = 'grab'; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { if (!mine) return; e.preventDefault(); st.zoom = Math.min(4, Math.max(.7, st.zoom * Math.exp(-e.deltaY * .0012))); st.hold = performance.now(); }, { passive: false });
  el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') mine = false; });
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loop = now => {
    if (st.dead) return; raf = requestAnimationFrame(loop); if (!el.isConnected) return api.stop(); if (!st.seen) { last = now; return; }
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (st.spin && !calm && now - (st.hold || -1e9) > 2500) st.yaw += dt * .28;
    st.night += (st.nightTo - st.night) * Math.min(1, dt * 5);
    draw(canvas.width, canvas.height, now / 1000);
  };
  raf = requestAnimationFrame(loop);
  return api;
}
window.FARM3D = { mount, plan, TILES, AT, LAYERS };
})();
