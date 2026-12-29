// Test-chamber levels for the two lab mechanics: Paige's BLACKJACK and Vel's GUN (v177).
// Random boards are generated, solved with the engine (breadth-first) and kept only when:
//   - the shortest answer is in the layer's move range, with few shortest answers,
//   - the mechanic matters (without it the level is clearly shorter or different),
// then the best 4 per layer are written to src/lab_panels.js.   node tools/lab_gen.js [seed]
const E = require('../src/panel_engine.js');
const fs = require('fs');
let SEED = +(process.argv[2] || 177);
const rnd = () => { SEED = (SEED * 1103515245 + 12345) & 0x7fffffff; return SEED / 0x7fffffff; };
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = a => a[Math.floor(rnd() * a.length)];
const K = (x, y) => x + ',' + y;
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function blank(W, H) {
  const free = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) free.push([x, y]);
  const used = new Set();
  const take = () => { for (let t = 0; t < 200; t++) { const q = pick(free); if (!used.has(K(...q))) { used.add(K(...q)); return q.slice(); } } return null; };
  return { W, H, used, take };
}
function addWalls(p, n) {
  p.broken = p.broken || []; const seen = new Set();
  for (let i = 0; i < n; i++) {
    const x = ri(0, p.w), y = ri(0, p.h), [dx, dy] = pick([[1, 0], [0, 1]]);
    if (x + dx > p.w || y + dy > p.h) continue;
    const k = [x, y, x + dx, y + dy].join(); if (seen.has(k)) continue; seen.add(k); p.broken.push([x, y, x + dx, y + dy]);
  }
}
function solve(p, depth) { const r = E.boxSolve(p, depth, 12, 250000); return r.wins.length ? { m: r.wins[0].length, n: r.wins.length, sol: r.wins[0], capped: r.capped } : { m: 0, n: 0, capped: r.capped }; }

/* ---------------- Paige: blackjack ---------------- */
function bjBoard(L) {
  const W = ri(5, L === 3 ? 7 : 6), H = ri(4, L === 1 ? 5 : 6), B = blank(W, H);
  const p = { girl: 'paige', lab: 'bj', w: W - 1, h: H - 1, boxes: [], exit: [], cards: [] };
  const nb = L === 3 ? 2 : 1;
  for (let i = 0; i < nb; i++) { const q = B.take(); p.boxes.push({ x: q[0], y: q[1], bj: ri(L === 1 ? 6 : 3, 12) }); }
  for (let i = 0; i < nb; i++) p.exit.push(B.take());
  const nc = L === 1 ? ri(3, 5) : L === 2 ? ri(4, 6) : ri(5, 8);
  for (let i = 0; i < nc; i++) { const q = B.take(); p.cards.push([q[0], q[1], ri(1, 10)]); }
  addWalls(p, ri(1, L + 2));
  if (rnd() < .6) { const q = B.take(); p.pads = [[q[0], q[1], ...pick(DIRS)]]; if (rnd() < .5) { const s = B.take(); p.stops = [s]; } }
  if (L >= 2) {
    if (rnd() < .7) { p.lights = []; for (let i = 0; i < ri(1, 2); i++) p.lights.push(B.take()); }
    if (rnd() < .6) { p.cracks = []; for (let i = 0; i < ri(1, 2); i++) p.cracks.push(B.take()); }
    if (rnd() < .5) { const x = ri(0, p.w - 1), y = ri(0, p.h); p.oneway = [[x, y, x + 1, y]]; }
  }
  if (L === 3 && rnd() < .7) { const a = B.take(), b = B.take(); p.portals = [[...a, ...b]]; }
  if (rnd() < .3) { const q = B.take(); p.holes = [q]; }
  return p;
}
function bjMatters(p, m) {
  const q = JSON.parse(JSON.stringify(p)); q.boxes.forEach(b => delete b.bj); delete q.cards;
  const r = solve(q, m); return !r.m || r.m <= m - 3;
}
/* ---------------- Vel: the gun ---------------- */
function gunBoard(L) {
  const W = ri(5, L === 3 ? 7 : 6), H = ri(4, L === 1 ? 5 : 6), B = blank(W, H);
  const p = { girl: 'vel', lab: 'gun', w: W - 1, h: H - 1, boxes: [], exit: [], targets: [] };
  const g = B.take(); p.boxes.push({ x: g[0], y: g[1], gun: pick(DIRS) });
  p.exit.push(B.take());
  for (let i = 0; i < (L === 1 ? ri(2, 3) : ri(2, 4)); i++) p.targets.push(B.take());
  addWalls(p, ri(1, L + 2));
  if (L >= 2) {
    if (rnd() < .6) { const q = B.take(); p.boxes.push({ x: q[0], y: q[1] }); p.exit.push(B.take()); }   // a plain box: a shield that also needs a goal
    if (rnd() < .6) { p.lights = []; for (let i = 0; i < ri(1, 2); i++) p.lights.push(B.take()); }
    if (rnd() < .5) {   // a switch you can shoot, opening a door
      const s = B.take(); p.switches = [[s[0], s[1], 0]];
      const x = ri(0, p.w - 1), y = ri(0, p.h); p.doors = [[x, y, x + 1, y, 0]];
    }
  }
  if (L === 3) {
    p.hostages = []; for (let i = 0; i < ri(1, 2); i++) p.hostages.push(B.take());
    if (rnd() < .5) { const a = B.take(), b = B.take(); p.portals = [[...a, ...b]]; }
    if (rnd() < .5) { const q = B.take(); p.pads = [[q[0], q[1], ...pick(DIRS)]]; }
    if (rnd() < .4) { p.fragile = [B.take()]; }
  }
  if (rnd() < .3) { const q = B.take(); p.holes = [q]; }
  return p;
}
function gunMatters(p, m) {
  const q = JSON.parse(JSON.stringify(p)); q.boxes.forEach(b => delete b.gun); delete q.targets; delete q.hostages;
  (q.lights || []).length && delete q.lights;
  const r = solve(q, m); return !r.m || r.m <= m - 3;
}

const RANGE = { 1: [7, 13], 2: [10, 18], 3: [12, 22] };
function build(kind, L, want = 4, tries = 2500) {
  const got = [];
  for (let t = 0; t < tries && got.length < 40; t++) {
    const p = kind === 'bj' ? bjBoard(L) : gunBoard(L);
    if (p.boxes.some(b => !b) || p.exit.some(e => !e)) continue;
    const r = solve(p, RANGE[L][1]); if (!r.m || r.capped || r.m < RANGE[L][0] || r.n > 4) continue;
    if (!(kind === 'bj' ? bjMatters(p, r.m) : gunMatters(p, r.m))) continue;
    const feats = ['pads', 'stops', 'lights', 'cracks', 'oneway', 'portals', 'switches', 'hostages', 'fragile', 'holes'].filter(k => (p[k] || []).length) .length + (p.boxes.length > 1 ? 1 : 0);
    got.push({ p, r, score: r.m + feats * 2 - r.n * 2 + (L >= 2 && feats >= 2 ? 4 : 0) });
  }
  got.sort((a, b) => b.score - a.score);
  const out = [], sigs = new Set();
  for (const g of got) { const sg = g.p.w + 'x' + g.p.h + ':' + g.r.m; if (sigs.has(sg)) continue; sigs.add(sg); out.push(g); if (out.length >= want) break; }
  out.sort((a, b) => a.r.m - b.r.m);
  return out.map((g, i) => {
    const p = g.p; p.id = `lab_${kind}_${L}_${i + 1}`; p.layer = L; p.n = i + 1; p.minMoves = g.r.m; p.solutions = g.r.n; p.solIn = g.r.sol;
    p.feature = kind === 'bj' ? 'blackjack' : 'gun';
    p.why = kind === 'bj' ? 'Blackjack: hộp cộng điểm lá bài nó đi vào (trượt qua cũng tính), mỗi lá rút một lần. Về đích với đúng 21; quá 21 là BUST.'
      : 'Súng: nòng cố định một hướng. Mỗi lần hộp di chuyển là bắn một phát thẳng: phá mục tiêu đầu tiên, bật đèn và công tắc trên đường đạn, đi xuyên cổng. Bắn trúng con tin là thua.';
    return p;
  });
}
const all = [];
for (const kind of ['bj', 'gun']) for (const L of [1, 2, 3]) { const ps = build(kind, L); console.log(kind, L, ps.map(p => `${p.w + 1}x${p.h + 1} m${p.minMoves} s${p.solutions}`).join(' | ')); all.push(...ps); }
fs.writeFileSync(__dirname + '/../src/lab_panels.js', `// generated by tools/lab_gen.js: test-chamber levels for Paige's blackjack and Vel's gun (not in the story)\nconst PANELS_LAB = ${JSON.stringify(all)};\n`);
console.log('wrote', all.length);
