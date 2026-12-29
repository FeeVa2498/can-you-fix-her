// v179: Vel's gun levels, third pass. Same rules as v178.1 (gun tiles; any wall can be shot down), but:
//  - every layer mixes several other tiles, and the answer must blow up at least 2 walls;
//  - EVERY special tile has to matter: a tile that helps (gun, arrow, stop, portal, switch) must be needed (without it
//    there is no answer), and any other piece (light, target, crack, glass, one-way, hole, hostage, extra box) must
//    change the answer when taken away. Pieces that don't matter are pruned, then the level is checked again.
//   node tools/lab_gun3.js [seed]
const E = require('../src/panel_engine.js'), fs = require('fs');
let SEED = +(process.argv[2] || 179);
const rnd = () => { SEED = (SEED + 0x6D2B79F5) | 0; let t = Math.imul(SEED ^ (SEED >>> 15), 1 | SEED); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };   // mulberry32 (the old LCG lost precision and looped)
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[Math.floor(rnd() * a.length)];
const K = (x, y) => x + ',' + y, DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const CAP = 150000;
const solve = (p, depth) => { const r = E.boxSolve(p, depth, 12, CAP); return r.wins.length ? { m: r.wins[0].length, n: r.wins.length, sol: r.wins[0], capped: r.capped } : { m: 0, n: 0, capped: r.capped }; };
const clone = o => JSON.parse(JSON.stringify(o));
const EXTRA = ['pads', 'stops', 'oneway', 'lights', 'targets', 'cracks', 'switches', 'portals', 'fragile', 'hostages', 'holes'];
const NEED = { 1: 2, 2: 3, 3: 4 };   // how many different extra kinds a layer asks for (before pruning)
const ALLOW = { 1: ['pads', 'stops', 'oneway', 'lights', 'targets', 'cracks'], 2: ['pads', 'stops', 'oneway', 'lights', 'targets', 'cracks', 'switches', 'holes'], 3: EXTRA.concat(['box2']) };

function board(L) {
  const W = ri(5, 6), H = ri(4, L === 1 ? 5 : 6);
  const p = { girl: 'vel', lab: 'gun', w: W - 1, h: H - 1, boxes: [], exit: [], guns: [], broken: [] };
  const used = new Set(), take = () => { for (let t = 0; t < 300; t++) { const q = [ri(0, W - 1), ri(0, H - 1)]; if (!used.has(K(...q))) { used.add(K(...q)); return q; } } return null; };
  const vert = rnd() < .6, span = vert ? W : H, len = vert ? H : W;
  // two full walls across the board (three on big layer-3 boards): the box has to shoot its way through each
  const nbar = L === 3 && span >= 6 ? pick([2, 3]) : 2, cols = [];
  const cand = nbar === 3 ? [0, 2, 4] : pick([[0, 2], [1, 3], [0, 3], [1, span - 2]]).filter(c => c < span - 1);
  for (const c of cand.slice(0, nbar)) { if (cols.includes(c)) continue; cols.push(c); for (let r = 0; r < len; r++) p.broken.push(vert ? [c, r, c + 1, r] : [r, c, r, c + 1]); }
  // knock a gap in a barrier now and then (a way round that costs moves)
  if (rnd() < .3 && p.broken.length) p.broken.splice(ri(0, p.broken.length - 1), 1);
  const first = Math.min(...cols), last = Math.max(...cols);
  const side = (a, b) => { for (let t = 0; t < 300; t++) { const v = ri(a, b), r = ri(0, len - 1), q = vert ? [v, r] : [r, v]; if (!used.has(K(...q))) { used.add(K(...q)); return q; } } return null; };
  const bx = side(0, first), ex = side(last + 1, span - 1); if (!bx || !ex) return null;
  p.boxes.push({ x: bx[0], y: bx[1] }); p.exit.push(ex);
  for (let k = 0; k < ri(2, 4); k++) { const q = take(); if (q) p.guns.push(q); }
  const kinds = []; const pool = ALLOW[L].slice();
  while (kinds.length < NEED[L] + (rnd() < .5 ? 1 : 0) && pool.length) kinds.push(pool.splice(ri(0, pool.length - 1), 1)[0]);
  for (const k of kinds) {
    if (k === 'pads') p.pads = [[...take(), ...pick(DIRS)]];
    if (k === 'stops') p.stops = [take()];
    if (k === 'oneway') { const x = ri(0, W - 2), y = ri(0, H - 1); p.oneway = [rnd() < .5 ? [x, y, x + 1, y] : [x + 1, y, x, y]]; }
    if (k === 'lights') p.lights = [take()];
    if (k === 'targets') p.targets = [take()];
    if (k === 'cracks') p.cracks = [take()];
    if (k === 'fragile') p.fragile = [take()];
    if (k === 'hostages') p.hostages = [take()];
    if (k === 'holes') p.holes = [take()];
    if (k === 'portals') { const a = take(), b = take(); if (a && b) p.portals = [[...a, ...b]]; }
    if (k === 'switches') { const s = take(); const x = ri(0, W - 2), y = ri(0, H - 1); p.switches = [[s[0], s[1], 0]]; p.doors = [rnd() < .5 ? [x, y, x + 1, y, 0] : [Math.min(x, W - 1), Math.min(y, H - 2), Math.min(x, W - 1), Math.min(y, H - 2) + 1, 0]]; }
    if (k === 'box2') { const q = take(), e = take(); if (q && e) { p.boxes.push({ x: q[0], y: q[1] }); p.exit.push(e); } }
  }
  if (p.pads && !p.pads[0][0] && p.pads[0][0] !== 0) return null;
  for (const k of EXTRA) if (p[k] && p[k].some(q => !q || q.some(v => v == null))) return null;
  if (p.exit.some(e => !e)) return null;
  const seen = new Set(); p.broken = p.broken.filter(e => { const s = E.ekey(...e); if (seen.has(s)) return false; seen.add(s); return true; });
  // a door edge that is also a wall: drop the wall
  (p.doors || []).forEach(d => { const k = E.ekey(d[0], d[1], d[2], d[3]); p.broken = p.broken.filter(e => E.ekey(...e) !== k); });
  return p;
}
// the special pieces of a panel, each with a way to take it away
function pieces(p) {
  const out = [];
  (p.guns || []).forEach((_, i) => out.push({ kind: 'gun', help: true, rm: q => q.guns.splice(i, 1) }));
  ['pads', 'stops', 'portals'].forEach(k => (p[k] || []).forEach((_, i) => out.push({ kind: k, help: true, rm: q => q[k].splice(i, 1) })));
  if ((p.switches || []).length) out.push({ kind: 'switches', help: true, rm: q => { delete q.switches; delete q.doors; } });
  ['oneway', 'lights', 'targets', 'cracks', 'fragile', 'hostages', 'holes'].forEach(k => (p[k] || []).forEach((_, i) => out.push({ kind: k, help: false, rm: q => q[k].splice(i, 1) })));
  if (p.boxes.length > 1) out.push({ kind: 'box2', help: false, rm: q => { q.boxes.splice(1); q.exit.splice(1); } });
  return out;
}
function tidy(q) { for (const k of EXTRA.concat(['guns', 'doors'])) if (Array.isArray(q[k]) && !q[k].length) delete q[k]; return q; }
// does each piece matter? returns the first one that doesn't (or null)
function idle(p, r, depth) {
  for (const pc of pieces(p)) {
    const q = clone(p); pc.rm(q); tidy(q);
    if (!(q.guns || []).length) { if (pc.help) continue; }
    const lim = r.m + Math.max(3, Math.ceil(r.m * .4));   // the move limit the chamber gives Vel
    const s = solve(q, pc.help ? lim : Math.max(depth, r.m + 4));
    if (pc.help ? !s.m : (!s.m || s.m !== r.m)) continue;
    return pc;
  }
  return null;
}
const RANGE = { 1: [8, 12], 2: [11, 15], 3: [13, 18] }, BLOWN = { 1: 2, 2: 2, 3: 3 };
function accept(p, L) {
  // prune pieces that don't matter, one at a time, solving again after each
  for (let g = 0; g < 8; g++) {
    const r = solve(p, RANGE[L][1]); if (!r.m || r.capped) return null;
    const pc = idle(p, r, RANGE[L][1]); if (!pc) {
      if (r.m < RANGE[L][0] || r.n > 4) return null;
      const s = E.boxReplay(p, r.sol); if (s.blown.size < BLOWN[L]) return null;
      const kinds = new Set(pieces(p).map(x => x.kind)); kinds.delete('gun');
      if (kinds.size < (L === 1 ? 1 : L === 2 ? 2 : 3)) return null;
      return { r, blown: s.blown.size, kinds: kinds.size };
    }
    pc.rm(p); tidy(p);
  }
  return null;
}
function build(L, want = 4, tries = 6000, t0 = Date.now()) {
  const got = [];
  for (let t = 0; t < tries && got.length < 150 && Date.now() - t0 < 330000; t++) {
    const p = board(L); if (!p) continue;
    const a = accept(p, L); if (!a) continue;
    const ks = new Set(pieces(p).map(x => x.kind)), rare = ['pads', 'stops', 'portals', 'switches', 'cracks', 'oneway', 'fragile'].filter(k => ks.has(k)).length;
    got.push({ p, r: a.r, ks, score: a.r.m * (L === 1 ? -1 : 1) + a.kinds * 3 + rare * 5 + a.blown * 2 - a.r.n * 2 });
  }
  got.sort((a, b) => b.score - a.score);
  const out = [], sigs = new Set();
  for (const g of got) { const sg = [...g.ks].sort().join(); if (sigs.has(sg)) continue; sigs.add(sg); out.push(g); if (out.length >= want) break; }
  for (const g of got) { if (out.length >= want) break; if (out.includes(g) || out.some(o => o.p.w === g.p.w && o.p.h === g.p.h && o.r.m === g.r.m)) continue; out.push(g); }
  out.sort((a, b) => a.r.m - b.r.m);
  console.log('layer', L, 'candidates', got.length);
  return out.map((g, i) => Object.assign(g.p, { id: `lab_gun_${L}_${i + 1}`, layer: L, n: i + 1, minMoves: g.r.m, solutions: g.r.n, solIn: g.r.sol, feature: 'gun',
    why: 'Ô súng: hộp đi vào ô súng thì bắn một phát theo hướng nó vừa đi. Đạn phá bức tường đầu tiên nó gặp (và mục tiêu), bật đèn, nhấn công tắc, đi xuyên cổng. Bắn trúng con tin là thua. Mọi ô đặc biệt trên bảng đều cần cho lời giải.' }));
}
if (process.env.POOL) {
  const L = +process.env.POOL, got = [], t0 = Date.now();
  for (let t = 0; Date.now() - t0 < +(process.env.SECS || 500) * 1000; t++) { const p = board(L); if (!p) continue; const a = accept(p, L); if (a) got.push({ p, r: a.r }); }
  fs.writeFileSync(`/tmp/pool_${L}_${process.argv[2]}.json`, JSON.stringify(got)); console.log('pool', L, got.length); process.exit(0);
}
if (process.env.PICK) {
  const src = fs.readFileSync(__dirname + '/../src/lab_panels.js', 'utf8'), old = JSON.parse(src.slice(src.indexOf('['), src.lastIndexOf(']') + 1)), gun = [];
  for (const L of [1, 2, 3]) {
    const got = fs.readdirSync('/tmp').filter(f => f.startsWith(`pool_${L}_`)).flatMap(f => JSON.parse(fs.readFileSync('/tmp/' + f)));
    got.forEach(g => { const ks = new Set(pieces(g.p).map(x => x.kind)), rare = ['pads', 'stops', 'portals', 'switches', 'cracks', 'oneway', 'fragile'].filter(k => ks.has(k)).length, bl = E.boxReplay(g.p, g.r.sol).blown.size; g.ks = ks; g.score = g.r.m * (L === 1 ? -1 : 1) + ks.size * 3 + rare * 5 + bl * 2 - g.r.n * 2; });
    got.sort((a, b) => b.score - a.score);
    const out = [], sigs = new Set();
    for (const g of got) { const sg = [...g.ks].sort().join(); if (sigs.has(sg)) continue; sigs.add(sg); out.push(g); if (out.length >= 4) break; }
    for (const g of got) { if (out.length >= 4) break; if (out.includes(g) || out.some(o => o.p.w === g.p.w && o.p.h === g.p.h && o.r.m === g.r.m)) continue; out.push(g); }
    out.sort((a, b) => a.r.m - b.r.m);
    console.log(L, got.length, out.map(g => `${g.p.w + 1}x${g.p.h + 1} m${g.r.m} s${g.r.n} [${[...g.ks].join(',')}]`).join(' | '));
    out.forEach((g, i) => gun.push(Object.assign(g.p, { id: `lab_gun_${L}_${i + 1}`, layer: L, n: i + 1, minMoves: g.r.m, solutions: g.r.n, solIn: g.r.sol, feature: 'gun',
      why: 'Ô súng: hộp đi vào ô súng thì bắn một phát theo hướng nó vừa đi. Đạn phá bức tường đầu tiên nó gặp (và mục tiêu), bật đèn, nhấn công tắc, đi xuyên cổng. Bắn trúng con tin là thua. Mọi ô đặc biệt trên bảng đều cần cho lời giải.' })));
  }
  if (gun.length === 12) { fs.writeFileSync(__dirname + '/../src/lab_panels.js', `// generated by tools/lab_gen.js (blackjack) and tools/lab_gun3.js (gun tiles): test-chamber levels, not in the story\nconst PANELS_LAB = ${JSON.stringify(old.filter(p => p.lab !== 'gun').concat(gun))};\nif (typeof module !== 'undefined') module.exports = PANELS_LAB;\n`); console.log('wrote'); } else console.log('short', gun.length);
  process.exit(0);
}
const src = fs.readFileSync(__dirname + '/../src/lab_panels.js', 'utf8'), old = JSON.parse(src.slice(src.indexOf('['), src.lastIndexOf(']') + 1));
const gun = [];
for (const L of [1, 2, 3]) { const ps = build(L); console.log(L, ps.map(p => `${p.w + 1}x${p.h + 1} m${p.minMoves} s${p.solutions} [${[...new Set(pieces(p).map(x => x.kind))].join(',')}]`).join(' | ')); gun.push(...ps); }
if (gun.length === 12) {
  const all = old.filter(p => p.lab !== 'gun').concat(gun);
  fs.writeFileSync(__dirname + '/../src/lab_panels.js', `// generated by tools/lab_gen.js (blackjack) and tools/lab_gun3.js (gun tiles): test-chamber levels, not in the story\nconst PANELS_LAB = ${JSON.stringify(all)};\nif (typeof module !== 'undefined') module.exports = PANELS_LAB;\n`);
  console.log('wrote', all.length);
} else console.log('not enough levels, nothing written');
