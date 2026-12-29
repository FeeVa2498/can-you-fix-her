// v178: Vel's gun, second try. Gun tiles fire the way the box entered them; cracked walls block until shot.
// Every level is built round a barrier the player must shoot through. Replaces the lab_gun levels in src/lab_panels.js.
//   node tools/lab_gun2.js [seed]
const E = require('../src/panel_engine.js'), fs = require('fs');
let SEED = +(process.argv[2] || 178);
const rnd = () => { SEED = (SEED * 1103515245 + 12345) & 0x7fffffff; return SEED / 0x7fffffff; };
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[Math.floor(rnd() * a.length)];
const K = (x, y) => x + ',' + y, DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const solve = (p, depth) => { const r = E.boxSolve(p, depth, 12, 200000); return r.wins.length ? { m: r.wins[0].length, n: r.wins.length, sol: r.wins[0], capped: r.capped } : { m: 0, n: 0, capped: r.capped }; };

function board(L) {
  const W = L === 1 ? ri(4, 5) : ri(5, 6), H = L === 1 ? ri(4, 5) : ri(4, 6);
  const p = { girl: 'vel', lab: 'gun', w: W - 1, h: H - 1, boxes: [], exit: [], guns: [], bwalls: [], broken: [] };
  const used = new Set(), take = (xa = 0, xb = W - 1) => { for (let t = 0; t < 300; t++) { const q = [ri(xa, xb), ri(0, H - 1)]; if (!used.has(K(...q))) { used.add(K(...q)); return q; } } return null; };
  // barriers: full walls across the board (vertical between column c and c+1, or horizontal), with 1-2 cracked pieces
  const nbar = L === 3 ? pick([1, 2, 2]) : 1, cols = [];
  const vert = rnd() < .6;
  const span = vert ? W : H, len = vert ? H : W;
  for (let b = 0; b < nbar; b++) {
    const c = nbar === 1 ? ri(Math.floor(span / 2) - 1, Math.floor(span / 2)) : b === 0 ? ri(0, 1) : span - 2;
    if (cols.includes(c) || c < 0 || c >= span - 1) continue; cols.push(c);
    const cracks = new Set(); const nc = L === 1 ? 1 : ri(1, 2); for (let k = 0; k < nc; k++) cracks.add(ri(0, len - 1));
    for (let r = 0; r < len; r++) { const e = vert ? [c, r, c + 1, r] : [r, c, r, c + 1]; (cracks.has(r) ? p.bwalls : p.broken).push(e); }
  }
  // the box starts before the first barrier, the goal after the last one
  const first = Math.min(...cols), last = Math.max(...cols);
  const side = (a, b) => { for (let t = 0; t < 300; t++) { const v = ri(a, b), r = ri(0, len - 1), q = vert ? [v, r] : [r, v]; if (!used.has(K(...q))) { used.add(K(...q)); return q; } } return null; };
  const bx = side(0, first), ex = side(last + 1, span - 1); if (!bx || !ex) return null;
  p.boxes.push({ x: bx[0], y: bx[1] }); p.exit.push(ex);
  const ng = L === 1 ? ri(1, 2) : ri(2, 3); for (let k = 0; k < ng; k++) { const q = take(); if (q) p.guns.push(q); }
  // a few loose walls, some of them cracked
  for (let k = 0; k < ri(0, L); k++) { const x = ri(0, W - 2), y = ri(0, H - 1); (rnd() < .5 ? p.bwalls : p.broken).push(rnd() < .5 ? [x, y, x + 1, y] : [Math.min(x, W - 1), Math.min(y, H - 2), Math.min(x, W - 1), Math.min(y, H - 2) + 1]); }
  if (L >= 2) {
    if (rnd() < .5) { p.targets = [take()]; }
    if (rnd() < .5) { p.lights = [take()]; }
    if (rnd() < .5) { const q = take(); p.pads = [[q[0], q[1], ...pick(DIRS)]]; if (rnd() < .5) p.stops = [take()]; }
    if (rnd() < .35) { p.cracks = [take()]; }
    if (rnd() < .3) { const x = ri(0, W - 2), y = ri(0, H - 1); p.oneway = [[x, y, x + 1, y]]; }
  }
  if (L === 3) {
    if (rnd() < .6) p.hostages = [take()];
    if (rnd() < .4) { const a = take(), b = take(); p.portals = [[...a, ...b]]; }
    if (rnd() < .4) { const q = take(); p.boxes.push({ x: q[0], y: q[1] }); p.exit.push(take()); }
    if (rnd() < .3) p.fragile = [take()];
  }
  ['targets', 'lights', 'stops', 'cracks', 'hostages', 'fragile'].forEach(k => { if (p[k] && p[k].some(q => !q)) delete p[k]; });
  if (p.exit.some(e => !e) || p.boxes.some(b => !b || b.x == null)) return null;
  // drop duplicate edges
  const seen = new Set(); ['bwalls', 'broken'].forEach(k => p[k] = p[k].filter(e => { const s = E.ekey(...e); if (seen.has(s)) return false; seen.add(s); return true; }));
  if (!p.broken.length) delete p.broken;
  return p;
}
// shooting must matter: with the guns gone (cracked walls solid, no targets) the level cannot be solved
function needsGun(p, m) { const q = JSON.parse(JSON.stringify(p)); delete q.guns; delete q.targets; delete q.hostages; return !solve(q, m + 4).m; }
const RANGE = { 1: [5, 9], 2: [8, 13], 3: [10, 16] };
function build(L, want = 4, tries = 12000) {
  const got = [];
  for (let t = 0; t < tries && got.length < 80; t++) {
    const p = board(L); if (!p) continue;
    const r = solve(p, RANGE[L][1]); if (!r.m || r.capped || r.m < RANGE[L][0] || r.n > (L === 1 ? 6 : 4)) continue;
    if (!needsGun(p, r.m)) continue;
    const s = E.boxReplay(p, r.sol); if (!s.blown.size) continue;   // the answer really blows a wall up
    const feats = ['pads', 'stops', 'lights', 'cracks', 'oneway', 'portals', 'targets', 'hostages', 'fragile'].filter(k => (p[k] || []).length).length + (p.boxes.length > 1 ? 1 : 0);
    got.push({ p, r, score: L === 1 ? -Math.abs(r.m - 7) * 2 - r.n - feats : r.m + feats * 2 - r.n + s.blown.size * 2 });
  }
  got.sort((a, b) => b.score - a.score);
  const out = [], sigs = new Set();
  if (L === 1) for (const m of [5, 6, 7, 8]) { const g = got.find(x => x.r.m === m && !out.includes(x)); if (g) out.push(g); }
  for (const g of got) { if (out.length >= want) break; if (out.includes(g)) continue; const sg = g.p.w + 'x' + g.p.h + ':' + g.r.m; if (sigs.has(sg)) continue; sigs.add(sg); out.push(g); if (out.length >= want) break; }
  out.sort((a, b) => a.r.m - b.r.m);
  return out.map((g, i) => Object.assign(g.p, { id: `lab_gun_${L}_${i + 1}`, layer: L, n: i + 1, minMoves: g.r.m, solutions: g.r.n, solIn: g.r.sol, feature: 'gun',
    why: 'Ô súng: hộp đi vào ô súng thì bắn một phát theo hướng nó vừa đi. Đạn phá bức tường nứt đầu tiên nó gặp (và mục tiêu), bật đèn, nhấn công tắc, đi xuyên cổng. Bắn trúng con tin là thua.' }));
}
const src = fs.readFileSync(__dirname + '/../src/lab_panels.js', 'utf8'), old = JSON.parse(src.slice(src.indexOf('['), src.lastIndexOf(']') + 1));
const gun = [];
for (const L of [1, 2, 3]) { const ps = build(L); console.log(L, ps.map(p => `${p.w + 1}x${p.h + 1} m${p.minMoves} s${p.solutions} bw${p.bwalls.length}`).join(' | ')); gun.push(...ps); }
const all = old.filter(p => p.lab !== 'gun').concat(gun);
fs.writeFileSync(__dirname + '/../src/lab_panels.js', `// generated by tools/lab_gen.js (blackjack) and tools/lab_gun2.js (gun tiles): test-chamber levels, not in the story\nconst PANELS_LAB = ${JSON.stringify(all)};\nif (typeof module !== 'undefined') module.exports = PANELS_LAB;\n`);
console.log('wrote', all.length);
