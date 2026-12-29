/* =========================================================
   PANEL ENGINE v3 · line puzzles on a grid of nodes
   Shared by the game (browser) and tools/design_v3.js (node).

   Board: w×h cells → (w+1)×(h+1) nodes, x right, y down.
   The line starts on a start node, moves node to node (WASD or drag)
   and never visits a node twice (bridges excepted).
   One key press = one move; forced moves (pads, portals, bridges)
   happen inside that press.

   Map
     holes   [[x,y]]            nodes that don't exist (irregular maps)
     broken  [[x1,y1,x2,y2]]    blocked link
     oneway  [[x1,y1,x2,y2]]    link usable only from (x1,y1) to (x2,y2)
     exit    [[x,y]]            on the border (stub) or anywhere inside (ring)
     moves   n                  the line must reach the exit in exactly n moves
   Special nodes
     portals [[x1,y1,x2,y2]]    stepping on one end carries the line to the other
                                (a slide keeps going out of the other end)
     pads    [[x,y,dx,dy]]      launch pad: the line keeps sliding that way
                                until something blocks it
     stops   [[x,y]]            a slide stops here
     bridges [[x,y]]            overpass: crossed twice, once across and once
                                along, always straight through
   Switches
     plates  [[x,y,ch]]                 a pressure plate on channel ch (0, 1)
     gates   [[x1,y1,x2,y2,ch,inv]]     a gate on a link: open while something stands
                                        on a plate of its channel (inv=1: the other way
                                        round, so the two kinds swap when a plate is pressed).
                                        The line counts as standing on every node it covers;
                                        boxes count while they are on the plate (and a rope
                                        lying on it). Box panels read the gates at the start
                                        of each key press.
   Rules
     sketch  edges that must be used           avoid  edges that must not be used
     dots    nodes that must be visited        visitAll
     squares [[cx,cy,'pink'|'ink']]  one ink per region the line cuts out
     nums    [[cx,cy,n]]  the line uses n of this cell's 4 sides
   Lines
     mirror  'x'|'y'|'rot'  a second line copies the first, rigidly
   Box panels (p.boxes): tokens instead of a line, see the box section below.
             Played and solved as key sequences.
   ========================================================= */
const PanelEngine = (() => {
  const key = (x, y) => x + ',' + y;
  const ekey = (a, b, c, d) => (a < c || (a === c && b < d)) ? `${a},${b}|${c},${d}` : `${c},${d}|${a},${b}`;
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const DK = { R: [1, 0], L: [-1, 0], D: [0, 1], U: [0, -1] };
  const dirKey = ([dx, dy]) => dx > 0 ? 'R' : dx < 0 ? 'L' : dy > 0 ? 'D' : 'U';
  function dims(p) {
    const wx = !!(p.wrap && p.wrap.includes('x')), wy = !!(p.wrap && p.wrap.includes('y'));
    return { wx, wy, cols: wx ? p.w : p.w + 1, rows: wy ? p.h : p.h + 1 };
  }
  const holeSet = p => new Set((p.holes || []).map(([x, y]) => key(x, y)));
  function nodeCount(p) { const d = dims(p); return d.cols * d.rows - (p.holes || []).length; }
  function norm(p, x, y) { const d = dims(p); if (d.wx) x = ((x % d.cols) + d.cols) % d.cols; if (d.wy) y = ((y % d.rows) + d.rows) % d.rows; return [x, y]; }
  function inside(p, x, y) { const d = dims(p); return x >= 0 && y >= 0 && x < d.cols && y < d.rows && !(p.holes || []).some(h => h[0] === x && h[1] === y); }
  const edgeSet = list => { const s = new Set(); (list || []).forEach(e => s.add(ekey(e[0], e[1], e[2], e[3]))); return s; };
  const brokenSet = p => edgeSet(p.broken);
  const cellSides = (cx, cy) => [ekey(cx, cy, cx + 1, cy), ekey(cx, cy + 1, cx + 1, cy + 1), ekey(cx, cy, cx, cy + 1), ekey(cx + 1, cy, cx + 1, cy + 1)];
  function twin(p, x, y) { for (const [a, b, c, d] of p.portals || []) { if (a === x && b === y) return [c, d]; if (c === x && d === y) return [a, b]; } return null; }
  const padAt = (p, x, y) => { const q = (p.pads || []).find(q => q[0] === x && q[1] === y); return q ? [q[2], q[3]] : null; };
  const isStop = (p, x, y) => (p.stops || []).some(q => q[0] === x && q[1] === y);
  const isBridge = (p, x, y) => (p.bridges || []).some(q => q[0] === x && q[1] === y);
  const isStart = (p, x, y) => (p.start || []).some(s => s[0] === x && s[1] === y);
  const isExit = (p, x, y) => (p.exit || []).some(s => s[0] === x && s[1] === y);
  function exitDir(p, x, y) {
    const d = dims(p);
    if (!d.wx && x === 0) return [-1, 0]; if (!d.wx && x === p.w) return [1, 0];
    if (!d.wy && y === 0) return [0, -1]; if (!d.wy && y === p.h) return [0, 1];
    return null;
  }
  function mirrorOf(p, [x, y]) { return p.mirror === 'x' ? [p.w - x, y] : p.mirror === 'y' ? [x, p.h - y] : [p.w - x, p.h - y]; }
  function neighbors(p, x, y, broken = brokenSet(p)) {
    const out = [];
    for (const [dx, dy] of DIRS) { const [nx, ny] = norm(p, x + dx, y + dy); if (inside(p, nx, ny) && !(nx === x && ny === y) && !broken.has(ekey(x, y, nx, ny))) out.push([nx, ny]); }
    return out;
  }
  // a link is usable in this direction?
  function linkOk(p, C, a, b) {
    const k = ekey(a[0], a[1], b[0], b[1]);
    if (C.broken.has(k) || C.avoidHard.has(k) || (C.closed && C.closed.has(k))) return false;
    const ow = C.oneway.get(k); if (ow && !(ow[0] === a[0] && ow[1] === a[1])) return false;
    return true;
  }
  // the gates that are closed when onKey('x,y') says what is standing on each plate
  function gateClosed(p, onKey) {
    const out = new Set(); if (!(p.gates || []).length) return out;
    const act = {}; (p.plates || []).forEach(([x, y, ch]) => { if (onKey(key(x, y))) act[ch] = true; });
    p.gates.forEach(([a, b, c, d, ch, inv]) => { if (!!act[ch] === !!inv) out.add(ekey(a, b, c, d)); });
    return out;
  }
  function ctx(p) {
    const ow = new Map(); (p.oneway || []).forEach(e => ow.set(ekey(e[0], e[1], e[2], e[3]), [e[0], e[1]]));
    return { broken: brokenSet(p), avoidHard: new Set(), oneway: ow };
  }

  /* ---------------- single line: a state machine over node paths ---------------- */
  // state: path, jump[] (step i was a portal jump), forced[] (step i happened by itself),
  //        cnt (visits per node), axis (first pass axis on bridges), slide, pend ('jump'|'straight'|null), lastDir, moves
  function start(p, s) {
    const st = { path: [s.slice()], jump: [false], forced: [false], cnt: new Map([[key(...s), 1]]), axis: new Map(), slide: null, pend: null, lastDir: null, moves: 0, hist: [] };
    if (p.mirror) st.cnt.set(key(...mirrorOf(p, s)), 1);
    return st;
  }
  function canEnter(p, C, st, from, to, dir, isJump) {
    if (!inside(p, to[0], to[1])) return false;
    if (!isJump && !linkOk(p, C, from, to)) return false;
    const k = key(...to), c = st.cnt.get(k) || 0;
    if (c) {
      if (!isBridge(p, ...to) || c > 1 || isJump) return false;
      const ax = st.axis.get(k); if (!dir || ax === (dir[0] ? 'h' : 'v')) return false;
    }
    if (p.mirror) { const m = mirrorOf(p, to); if ((m[0] === to[0] && m[1] === to[1]) || st.cnt.get(key(...m))) return false; }
    return true;
  }
  // the moves available now: [{to, dir, jump, forced}]
  function options(p, st, C = ctx(p)) {
    const at = st.path[st.path.length - 1];
    if ((p.gates || []).length) C.closed = gateClosed(p, k => st.cnt.has(k));
    if (st.pend === 'jump') { const t = twin(p, ...at); return t && canEnter(p, C, st, at, t, null, true) ? [{ to: t, dir: st.slide, jump: true, forced: true }] : []; }
    if (st.pend === 'straight') { const d = st.lastDir, to = norm(p, at[0] + d[0], at[1] + d[1]); return canEnter(p, C, st, at, to, d, false) ? [{ to, dir: d, jump: false, forced: true }] : []; }
    if (st.slide) { const d = st.slide, to = norm(p, at[0] + d[0], at[1] + d[1]); if (canEnter(p, C, st, at, to, d, false)) return [{ to, dir: d, jump: false, forced: true }]; }
    const out = [];
    for (const d of DIRS) { const to = norm(p, at[0] + d[0], at[1] + d[1]); if (!(to[0] === at[0] && to[1] === at[1]) && canEnter(p, C, st, at, to, d, false)) out.push({ to, dir: d, jump: false, forced: false }); }
    return out;
  }
  // apply a move (mutates; push undo info to st.hist)
  function apply(p, st, o) {
    const k = key(...o.to);
    st.hist.push({ slide: st.slide, pend: st.pend, lastDir: st.lastDir, moves: st.moves, axisSet: false });
    const h = st.hist[st.hist.length - 1];
    if (!o.forced) { st.moves++; st.slide = null; }
    st.path.push(o.to.slice()); st.jump.push(!!o.jump); st.forced.push(!!o.forced);
    st.cnt.set(k, (st.cnt.get(k) || 0) + 1);
    if (p.mirror) { const m = key(...mirrorOf(p, o.to)); st.cnt.set(m, (st.cnt.get(m) || 0) + 1); }
    if (!o.jump && o.dir && isBridge(p, ...o.to) && !st.axis.has(k)) { st.axis.set(k, o.dir[0] ? 'h' : 'v'); h.axisSet = true; }
    st.pend = null;
    if (!o.jump) st.lastDir = o.dir;
    if (!o.jump && twin(p, ...o.to)) st.pend = 'jump';
    else if (!o.jump && isBridge(p, ...o.to)) st.pend = 'straight';
    if (!st.pend) {
      const pd = padAt(p, ...o.to);
      if (pd) st.slide = pd; else if (isStop(p, ...o.to)) st.slide = null;
      else if (o.jump && h.slide) st.slide = h.slide;
    }
  }
  function undo(p, st) {
    const n = st.path.pop(), k = key(...n); st.jump.pop(); st.forced.pop();
    const c = st.cnt.get(k) - 1; if (c) st.cnt.set(k, c); else st.cnt.delete(k);
    if (p.mirror) { const m = key(...mirrorOf(p, n)); const cm = st.cnt.get(m) - 1; if (cm) st.cnt.set(m, cm); else st.cnt.delete(m); }
    const h = st.hist.pop(); if (h.axisSet) st.axis.delete(k);
    st.slide = h.slide; st.pend = h.pend; st.lastDir = h.lastDir; st.moves = h.moves;
  }
  // can the line finish here? (on an exit, nothing forcing it onward)
  function canStop(p, st, C) {
    const at = st.path[st.path.length - 1];
    if (!isExit(p, ...at) || st.path.length < 2 || st.pend) return false;
    if (st.slide && options(p, st, C).some(o => o.forced)) return false;
    if (p.mirror && !isExit(p, ...mirrorOf(p, at))) return false;
    return true;
  }
  // replay a node path; returns the state or null if some step isn't a legal move
  function replay(p, path, C = ctx(p)) {
    if (!path || !path.length || !isStart(p, ...path[0])) return null;
    const st = start(p, path[0]);
    for (let i = 1; i < path.length; i++) {
      const o = options(p, st, C).find(o => o.to[0] === path[i][0] && o.to[1] === path[i][1]);
      if (!o) return null;
      apply(p, st, o);
    }
    return st;
  }
  function lines(p, path) { return p.mirror ? [path, path.map(n => mirrorOf(p, n))] : [path]; }
  function regions(p, used) {
    const reg = {}, list = []; let r = 0;
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      if (reg[key(x, y)] !== undefined) continue;
      const st = [[x, y]], cells = [[x, y]]; reg[key(x, y)] = r;
      while (st.length) {
        const [cx, cy] = st.pop();
        for (const [nx, ny, wall] of [[cx + 1, cy, ekey(cx + 1, cy, cx + 1, cy + 1)], [cx - 1, cy, ekey(cx, cy, cx, cy + 1)], [cx, cy + 1, ekey(cx, cy + 1, cx + 1, cy + 1)], [cx, cy - 1, ekey(cx, cy, cx + 1, cy)]]) {
          if (nx < 0 || ny < 0 || nx >= p.w || ny >= p.h || used.has(wall) || reg[key(nx, ny)] !== undefined) continue;
          reg[key(nx, ny)] = r; st.push([nx, ny]); cells.push([nx, ny]);
        }
      }
      list.push(cells); r++;
    }
    return { reg, list };
  }
  function usedEdges(p, path, J) {
    const used = new Set();
    for (const ln of lines(p, path)) for (let i = 1; i < ln.length; i++) if (!J[i]) used.add(ekey(...ln[i - 1], ...ln[i]));
    return used;
  }
  function jumps(p, path) { const st = replay(p, path); if (st) return st.jump; const j = [false]; for (let i = 1; i < path.length; i++) j.push(Math.abs(path[i][0] - path[i - 1][0]) + Math.abs(path[i][1] - path[i - 1][1]) > 1 && !!twin(p, ...path[i - 1])); return j; }

  /* rules once the line is finished: { ok, bad: [{kind, i}] } */
  function rules(p, path, st) {
    const bad = [], used = usedEdges(p, path, st.jump), seen = new Set(lines(p, path).flat().map(n => key(...n)));
    (p.sketch || []).forEach((e, i) => { if (!used.has(ekey(e[0], e[1], e[2], e[3]))) bad.push({ kind: 'sketch', i }); });
    (p.avoid || []).forEach((e, i) => { if (used.has(ekey(e[0], e[1], e[2], e[3]))) bad.push({ kind: 'avoid', i }); });
    (p.dots || []).forEach((d, i) => { if (!seen.has(key(d[0], d[1]))) bad.push({ kind: 'dots', i }); });
    if (p.visitAll && seen.size !== nodeCount(p)) bad.push({ kind: 'visitAll' });
    if (p.moves && st.moves !== p.moves) bad.push({ kind: 'moves' });
    (p.nums || []).forEach(([cx, cy, n], i) => { if (cellSides(cx, cy).filter(k => used.has(k)).length !== n) bad.push({ kind: 'nums', i }); });
    if ((p.squares || []).length) {
      const { reg } = regions(p, used), colors = {}, R = (x, y) => reg[key(x, y)];
      p.squares.forEach(([cx, cy, col]) => { (colors[R(cx, cy)] = colors[R(cx, cy)] || new Set()).add(col); });
      p.squares.forEach(([cx, cy], i) => { if (colors[R(cx, cy)].size > 1) bad.push({ kind: 'squares', i }); });
    }
    return { ok: !bad.length, bad };
  }
  function validate(p, path) {
    if (p.boxes) return { ok: false, bad: [{ kind: 'path' }] };
    const C = ctx(p), st = replay(p, path, C);
    if (!st || !canStop(p, st, C)) return { ok: false, bad: [{ kind: 'path' }] };
    return rules(p, path, st);
  }
  /* every distinct solution (node paths), up to `limit` */
  // budget: give up after this many search steps (sols.capped is then true)
  function solve(p, limit = 50, budget = Infinity) {
    if (p.boxes) return [];
    const C = ctx(p), sols = [], N = nodeCount(p); let steps = 0; sols.capped = false;
    (p.avoid || []).forEach(e => C.avoidHard.add(ekey(e[0], e[1], e[2], e[3])));
    const starts = p.mirror ? (p.start || []).slice(0, 1) : (p.start || []);
    for (const s of starts) {
      const st = start(p, s);
      const dfs = () => {
        if (sols.length >= limit || sols.capped) return;
        if (++steps > budget) { sols.capped = true; return; }
        if (p.moves && st.moves > p.moves) return;
        if (canStop(p, st, C) && (!p.visitAll || st.cnt.size >= N) && rules(p, st.path, st).ok) sols.push(st.path.map(n => n.slice()));
        for (const o of options(p, st, C)) { apply(p, st, o); dfs(); undo(p, st); }
      };
      dfs();
    }
    return sols;
  }

  /* ---------------- boxes: every key moves every box (the whole game, v4) ----------------
     p.boxes [{x,y, m, dash, n, trail, c}]
       m      'opp': reverse twin, every key backwards (left↔right, up↔down). ('mx'/'my' still read: one axis)
       dash   rocket box: one press = slide until a wall, a box, a rope or a closed door stops it
       n      landmine (Prim's pink boxes): moves left. One off each time it actually moves (blocked = no change).
              At 0 it may still sit anywhere; if it has to move again it blows up (level lost)
       trail  rope box: leaves a rope behind; ropes block every box, its own too (no backing up: Z undoes)
       die    a die [top, south, east] (true = [1,2,3]): every roll turns it; arrow tiles slide it without turning.
              Each tile it lands on is stamped with the face underneath (7 - top)
       c      colour, one of the five girls' colours: 0 pink (Prim), 1 red (Trix), 2 purple (Paige), 3 yellow (Vel),
              4 blue (Myne). Without c the box wears the colour of the girl the panel belongs to
     p.exit     goals [[x,y,c?]]: with c it wants a box of that colour; without, it takes any box
     p.lights   [[x,y]] light tiles: switched on for good when any box steps onto them (a rope lying on one keeps it on too)
     p.nums     [[cx,cy,n]] (old) the ropes must use exactly n sides of this square (between four tiles)
     p.touch    [[x,y,n]] a sensor block standing on a tile (nothing can enter it): exactly n of the four tiles
                next to it must be covered by rope (or hold a rope box)
     p.switches [[x,y,c,c2?]] a box entering opens every door of colour c for good.
                Two-colour switch (c2): at the start the c walls are up and the c2 walls are down. Stepping on it
                lowers the colour it shows and raises the other one, and the switch now shows that other colour
     p.doors    [[x1,y1,x2,y2,c]] a door between two tiles: shut until a switch of its colour opens it
     p.cracks   [[x,y]] a cracked tile falls away once the box on it leaves (then it's a hole)
     p.fragile  [[x,y]] (Vel) a glass tile: the first box to leave it cracks it; leaving it a second time it falls away
     p.paints   [[x,y,c]] a box entering takes colour c
     p.dice     [[x,y,v]] dice targets: the last stamp on this tile must be v (1..6)
     (lab, test chamber only) BLACKJACK, Paige: b.bj = the box's starting count (a number; true = 0).
     p.cards    [[x,y,v]] a card on a tile (1 = ace … 10). A blackjack box entering it (sliding across counts) adds v and
                turns the card face down: each card is drawn once. Over 21 (p.bjT) = BUST (lost). Win: every
                blackjack box shows exactly 21, as well as the usual goals.
     (lab) THE GUN, Vel: b.gun = [dx,dy], a barrel fixed that way. After every press in which the box moved it fires
                once: the shot flies tile by tile until a wall, a closed door, a box or the board's edge stops it;
                it lights every light it crosses, presses every one-colour switch it crosses, goes through portals,
                and breaks the first target it reaches. Hitting a hostage = lost.
     p.targets  [[x,y]] standing targets: nothing can enter them until shot. Win: every target shot.
     p.hostages [[x,y]] standing figures: nothing can enter them; shooting one loses the level.
     (lab v178) GUN TILES, Vel: p.guns [[x,y]]. A box entering one (sliding over counts) fires once, the way it was
                moving, from that tile. The shot flies as above, and also blows up the first cracked wall it meets.
                On a panel with gun tiles every wall (p.broken) can be shot like this.
     p.bwalls   [[x1,y1,x2,y2]] cracked walls: block boxes like walls until a shot blows them up (then gone).
     Map tiles as before: pads (arrow tiles: slide on to the end), stops, portals, holes, broken (walls), oneway.
     Boxes never lock: the panel is won the moment every goal holds a box of its colour, every light is lit
     and every number is right. */
  function boxDir(b, d) { const m = b.m || 'same'; return m === 'mx' ? [-d[0], d[1]] : m === 'my' ? [d[0], -d[1]] : m === 'opp' ? [-d[0], -d[1]] : d; }
  function boxCtx(p) {
    const X = { cards: new Map((p.cards || []).map(q => [key(q[0], q[1]), q[2]])), tgt: new Set((p.targets || []).map(q => key(q[0], q[1]))), host: new Set((p.hostages || []).map(q => key(q[0], q[1]))), guns: new Set((p.guns || []).map(q => key(q[0], q[1]))), bw: new Set((p.bwalls || []).concat((p.guns || []).length ? p.broken || [] : []).map(e => ekey(e[0], e[1], e[2], e[3]))), bjT: p.bjT || 21, C: ctx(p), sw: new Map(), paint: new Map(), crack: new Set(), door: new Map(), diceT: new Set((p.dice || []).map(q => key(q[0], q[1]))), diceAll: !!p.diceAll, touch: new Set((p.touch || []).map(q => key(q[0], q[1]))), lights: new Set((p.lights || []).map(q => key(q[0], q[1]))), litAll: !!p.litAll };
    if (X.bw.size) { X.C = Object.assign({}, X.C, { broken: new Set([...X.C.broken].filter(k => !X.bw.has(k))) }); }
    (p.switches || []).forEach((q, i) => X.sw.set(key(q[0], q[1]), i));
    (p.paints || []).forEach(q => X.paint.set(key(q[0], q[1]), q[2]));
    (p.cracks || []).forEach(q => X.crack.add(key(q[0], q[1])));
    X.frag = new Set((p.fragile || []).map(q => key(q[0], q[1])));
    (p.doors || []).forEach(q => X.door.set(ekey(q[0], q[1], q[2], q[3]), q[4]));
    return X;
  }
  const GIRL_HUE_I = { prim: 0, trix: 1, paige: 2, vel: 3, myne: 4 };
  const girlHue = p => GIRL_HUE_I[p.girl] ?? 0;
  function boxStart(p) {
    return { pos: p.boxes.map(b => [b.x, b.y]), left: p.boxes.map(b => b.n == null ? null : b.n), col: p.boxes.map(b => b.c != null ? b.c : girlHue(p)),
      open: (p.switches || []).reduce((o, q) => q[3] != null ? o | (1 << q[3]) : o, 0), sw: [], crk: new Set(), frg: new Set(), trail: new Set(), rope: new Set(), ropes: p.boxes.map(() => []), dice: p.boxes.map(b => b.die ? (b.die === true ? [1, 2, 3] : b.die.slice()) : null), stamp: new Map(), lit: new Set(), dead: -1, why: '', inputs: '', sum: p.boxes.map(b => b.bj == null || b.bj === false ? null : b.bj === true ? 0 : b.bj), drawn: new Set(), shot: new Set(), blown: new Set(), fire: [],
      tracks: p.boxes.map(b => [[b.x, b.y]]), jumps: p.boxes.map(() => [false]) };
  }
  // a two-colour switch shows the colour whose walls are up now; stepping on it lowers those and raises the other colour
  const swUp = (q, open) => !(open & (1 << q[2])) ? q[2] : !(open & (1 << q[3])) ? q[3] : q[2];
  const doorShut = (X, open, k) => { const c = X.door.get(k); return c !== undefined && !(open & (1 << c)); };
  // a box arrives on tile k: switches and paint
  function enterTile(p, X, s, i, k) {
    const si = X.sw.get(k);
    if (si !== undefined) {
      const q = p.switches[si];
      if (q[3] == null) s.open |= 1 << q[2];
      else { const up = swUp(q, s.open), oth = up === q[2] ? q[3] : q[2]; s.open = (s.open | (1 << up)) & ~(1 << oth); }
    }
    const pc = X.paint.get(k); if (pc !== undefined) s.col[i] = pc;
    // lights toggle: a box entering a dark light turns it on, entering a lit one turns it off (ropes never re-enter)
    if (X.litAll) s.lit.add(k);
    else if (X.lights.has(k)) { if (s.lit.has(k)) s.lit.delete(k); else s.lit.add(k); }
  }
  // a shot from box i along its barrel (see THE GUN above)
  function shoot(p, X, s, i, from, dd) {
    const [dx, dy] = dd || p.boxes[i].gun, d = dims(p), br = X.C.broken, path = [(from || s.pos[i]).slice()];
    let [x, y] = from || s.pos[i], hit = null;
    const box = k => s.pos.some(q => key(...q) === k);
    for (let n = 0; n < 200; n++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= d.cols || ny >= d.rows) break;
      const ek = ekey(x, y, nx, ny); if (br.has(ek) || doorShut(X, s.open, ek)) break;
      if (X.bw.has(ek) && !s.blown.has(ek)) { s.blown.add(ek); path.push([(x + nx) / 2, (y + ny) / 2]); hit = 'w' + ek; break; }
      x = nx; y = ny; let k = key(x, y); path.push([x, y]);
      if (box(k)) break;
      if (X.host.has(k)) { hit = k; s.dead = i; s.why = 'hostage'; break; }
      if (X.tgt.has(k) && !s.shot.has(k)) { hit = k; s.shot.add(k); break; }
      if (X.lights.has(k)) s.lit.add(k);
      const si = X.sw.get(k); if (si !== undefined && p.switches[si][3] == null) s.open |= 1 << p.switches[si][2];
      const t = (p.portals || []).length && inside(p, x, y) ? twin(p, x, y) : null;
      if (t) { x = t[0]; y = t[1]; k = key(x, y); path.push(null, [x, y]); if (box(k)) break; }
    }
    s.fire.push({ i, path, hit });
  }
  // one key press; returns { state, moved: [bool…], dead } (a new state; rec=false skips the drawing tracks)
  function boxStep(p, s0, d, rec = true, X = boxCtx(p)) {
    const n = p.boxes.length, C = X.C;
    const s = { pos: s0.pos.map(q => q.slice()), left: s0.left.slice(), col: s0.col.slice(), open: s0.open, sw: s0.sw.slice(), crk: new Set(s0.crk), frg: new Set(s0.frg || []),
      trail: new Set(s0.trail), rope: new Set(s0.rope), ropes: s0.ropes.map(r => r.slice()), dice: s0.dice.map(q => q && q.slice()), stamp: new Map(s0.stamp), lit: new Set(s0.lit), dead: s0.dead, why: s0.why || '', inputs: s0.inputs + dirKey(d), sum: (s0.sum || []).slice(), drawn: new Set(s0.drawn || []), shot: new Set(s0.shot || []), blown: new Set(s0.blown || []), fire: [],
      tracks: rec && s0.tracks ? s0.tracks.map(t => t.map(q => q.slice())) : null, jumps: rec && s0.jumps ? s0.jumps.map(j => j.slice()) : null };
    const moved = Array(n).fill(false);
    if (s0.dead >= 0) return { state: s, moved, dead: s0.dead };
    const act = Array(n).fill(true);
    const dir = p.boxes.map(b => boxDir(b, d)), dash = p.boxes.map(b => !!b.dash);
    const fireQ = [];   // gun tiles entered this press: fired once every box has stopped
    const push = (i, q, j) => { if (s.tracks) { s.tracks[i].push(q.slice()); s.jumps[i].push(j); } };
    for (let tick = 0; tick < 200 && act.some(Boolean); tick++) {
      const occ = new Map(s.pos.map((q, i) => [key(...q), i]));
      const want = s.pos.map((q, i) => {
        if (!act[i]) return null;
        const to = [q[0] + dir[i][0], q[1] + dir[i][1]], tk = key(...to), ek = ekey(q[0], q[1], to[0], to[1]);
        return inside(p, ...to) && linkOk(p, C, q, to) && !doorShut(X, s.open, ek) && !(X.bw.has(ek) && !s.blown.has(ek)) && !s.trail.has(tk) && !s.crk.has(tk) && !X.touch.has(tk) && !X.host.has(tk) && !(X.tgt.has(tk) && !s.shot.has(tk)) ? to : null;
      });
      const ok = want.map(Boolean);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (ok[i] && ok[j] && want[i][0] === want[j][0] && want[i][1] === want[j][1]) ok[i] = ok[j] = false;
      for (let changed = true; changed;) {
        changed = false;
        for (let i = 0; i < n; i++) {
          if (!ok[i]) continue;
          const j = occ.get(key(...want[i])); if (j === undefined) continue;
          if (!ok[j] || (want[j][0] === s.pos[i][0] && want[j][1] === s.pos[i][1])) { ok[i] = false; changed = true; }
        }
      }
      const left = [];
      for (let i = 0; i < n; i++) {
        if (!ok[i]) { act[i] = false; continue; }
        const from = s.pos[i];
        if (p.boxes[i].trail) { s.ropes[i].push(key(...from)); s.trail.add(key(...from)); s.rope.add(ekey(from[0], from[1], want[i][0], want[i][1])); }
        // a die rolls on the first step of a press; carried on by an arrow tile it slides without turning
        if (s.dice[i] && !dash[i]) s.dice[i] = roll(s.dice[i], want[i][0] - from[0], want[i][1] - from[1]);
        left.push(key(...from));
        s.pos[i] = want[i]; moved[i] = true; push(i, want[i], false);
      }
      for (let i = 0; i < n; i++) {
        if (!ok[i]) continue;
        let at = s.pos[i];
        const t = twin(p, ...at);
        if (t) {
          const busy = s.pos.some((q, j) => j !== i && q[0] === t[0] && q[1] === t[1]) || s.trail.has(key(...t)) || s.crk.has(key(...t));
          if (busy) { act[i] = false; continue; }
          if (p.boxes[i].trail) { s.trail.add(key(...at)); s.ropes[i].push(key(...at)); }
          s.pos[i] = t.slice(); at = t; push(i, t, true);
        }
        enterTile(p, X, s, i, key(...at));
        if (s.sum[i] != null) { const k = key(...at), v = X.cards.get(k); if (v !== undefined && !s.drawn.has(k)) { s.sum[i] += v; s.drawn.add(k); } }
        if (s.dice[i]) { const k = key(...at); if (X.diceAll || X.diceT.has(k)) s.stamp.set(k, 7 - s.dice[i][0]); }
        if (X.guns.has(key(...at))) fireQ.push([i, at.slice(), dir[i].slice()]);
        const pd = padAt(p, ...at);
        if (pd) { dir[i] = pd; dash[i] = true; } else if (isStop(p, ...at)) dash[i] = false;
        if (!dash[i]) act[i] = false;
      }
      // cracked tiles fall once nobody stands on them
      if (X.crack.size) for (const k of left) if (X.crack.has(k) && !s.pos.some(q => key(...q) === k)) s.crk.add(k);
      // glass tiles: the first time a box leaves one it cracks, the second time it falls
      if (X.frag.size) for (const k of left) if (X.frag.has(k) && !s.pos.some(q => key(...q) === k)) { if (s.frg.has(k)) s.crk.add(k); else s.frg.add(k); }
    }
    // landmines: one off for each mine that really moved; moving with nothing left sets it off
    for (let i = 0; i < n && s.dead < 0; i++) {
      if (!moved[i] || s.left[i] === null) continue;
      if (s.left[i] === 0) { s.dead = i; s.why = 'boom'; break; }
      s.left[i]--;
    }
    // blackjack: over the limit = bust
    for (let i = 0; i < n && s.dead < 0; i++) if (s.sum[i] != null && s.sum[i] > X.bjT) { s.dead = i; s.why = 'bust'; }
    // guns: every box with a barrel that moved fires once
    for (let i = 0; i < n && s.dead < 0; i++) if (p.boxes[i].gun && moved[i]) shoot(p, X, s, i);
    for (const [i, at, dd] of fireQ) if (s.dead < 0) shoot(p, X, s, i, at, dd);
    return { state: s, moved, dead: s.dead };
  }
  const onGoal = (p, s, i) => (p.exit || []).some(g => g[0] === s.pos[i][0] && g[1] === s.pos[i][1] && (g[2] == null || g[2] === s.col[i]));
  // a die rolled one tile by (dx,dy): [top, south, east]
  function roll([t, so, e], dx, dy) { return dx > 0 ? [7 - e, so, t] : dx < 0 ? [e, so, 7 - t] : dy > 0 ? [7 - so, t, e] : [so, 7 - t, e]; }
  // what's still missing: { goals, lights, nums, dice: [i…], mines: [i…] }
  function boxNeed(p, s) {
    const at = new Map(s.pos.map((q, i) => [key(...q), i]));
    const goals = [], lights = [], nums = [], dice = [], mines = [], touch = [], bj = [], targets = [];
    (s.sum || []).forEach((v, i) => { if (v != null && v !== (p.bjT || 21)) bj.push(i); });
    (p.targets || []).forEach(([x, y], i) => { if (!(s.shot && s.shot.has(key(x, y)))) targets.push(i); });
    const roped = k => { const b = at.get(k); return s.trail.has(k) || (b !== undefined && p.boxes[b].trail); };
    (p.touch || []).forEach(([x, y, n], i) => { const c = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => roped(key(x + dx, y + dy))).length; if (c !== n) touch.push({ i, c }); });
    (p.dice || []).forEach(([x, y, v], i) => { if (s.stamp.get(key(x, y)) !== v) dice.push(i); });
    (p.exit || []).forEach((g, i) => { const b = at.get(key(g[0], g[1])); if (b === undefined || (g[2] != null && s.col[b] !== g[2])) goals.push(i); });
    (p.lights || []).forEach(([x, y], i) => { const k = key(x, y), b = at.get(k); if (!s.lit.has(k) && !s.trail.has(k) && !(b !== undefined && p.boxes[b].trail)) lights.push(i); });
    (p.nums || []).forEach(([cx, cy, n], i) => { const c = cellSides(cx, cy).filter(k => s.rope.has(k)).length; if (c !== n) nums.push({ i, c }); });
    return { goals, lights, nums, dice, mines, touch, bj, targets };
  }
  function boxWon(p, s) {
    if (s.dead >= 0) return false;
    const N = boxNeed(p, s); return !N.goals.length && !N.lights.length && !N.nums.length && !N.dice.length && !N.mines.length && !N.touch.length && !N.bj.length && !N.targets.length;
  }
  // the rope pieces to draw for box i: [[a,b]…] (a portal jump leaves a gap), ending at the box
  function ropeSegs(s, i) {
    const r = s.ropes[i].map(k => k.split(',').map(Number)).concat([s.pos[i]]), out = [];
    for (let k = 1; k < r.length; k++) if (s.rope.has(ekey(r[k - 1][0], r[k - 1][1], r[k][0], r[k][1]))) out.push([r[k - 1], r[k]]);
    return out;
  }
  function boxReplay(p, inputs) { let s = boxStart(p); const X = boxCtx(p); for (const c of inputs) s = boxStep(p, s, DK[c], true, X).state; return s; }
  const boxKey = s => s.pos.map(q => key(...q)).join('/') + '|' + s.left.join(',') + '|' + s.col.join('') + '|' + s.open + s.sw.join('')
    + (s.crk.size ? '~' + [...s.crk].sort().join(';') : '') + (s.frg && s.frg.size ? '^' + [...s.frg].sort().join(';') : '') + (s.trail.size ? '#' + s.ropes.map(r => r.join(';')).join('#') : '')
    + (s.lit.size ? '*' + [...s.lit].sort().join(';') : '')
    + (s.dice.some(Boolean) ? '@' + s.dice.map(q => q ? q.join('') : '').join('/') + '@' + [...s.stamp].sort().join(';') : '')
    + (s.drawn && s.drawn.size ? '$' + s.sum.join(',') + '$' + [...s.drawn].sort().join(';') : '') + (s.shot && s.shot.size ? '!' + [...s.shot].sort().join(';') : '') + (s.blown && s.blown.size ? '#' + [...s.blown].sort().join(';') : '');
  // breadth-first: the shortest key sequences that win (up to `limit`)
  function boxSolve(p, maxDepth = 40, limit = 20, maxStates = 400000) {
    const X = boxCtx(p);
    let s0 = boxStart(p); s0.tracks = s0.jumps = null;
    if (boxWon(p, s0)) return { wins: [''], explored: 0, capped: false };
    let frontier = [s0], wins = [], explored = 0;
    const seen = new Set([boxKey(s0)]);
    for (let depth = 0; depth < maxDepth && frontier.length && !wins.length; depth++) {
      const next = [];
      for (const s of frontier) for (const c of 'RLDU') {
        const r = boxStep(p, s, DK[c], false, X); if (!r.moved.some(Boolean) || r.dead >= 0) continue;
        if (boxWon(p, r.state)) { if (wins.length < limit) wins.push(r.state.inputs); continue; }
        const k = boxKey(r.state); if (seen.has(k)) continue;
        seen.add(k); next.push(r.state); explored++;
        if (explored > maxStates) return { wins, explored, capped: true };
      }
      frontier = next;
    }
    return { wins, explored, capped: false };
  }
  return { gateClosed, validate, solve, replay, options, apply, undo, start, canStop, rules, ctx, neighbors, brokenSet, isStart, isExit, exitDir, key, ekey, nodeCount, dims, norm, inside, twin, jumps, mirrorOf, lines, regions, cellSides, edgeSet, padAt, isStop, isBridge, holeSet, usedEdges,
    boxStart, boxStep, boxWon, boxNeed, boxReplay, boxSolve, boxDir, boxCtx, boxKey, swUp, girlHue, roll, ropeSegs, DK, dirKey };
})();
if (typeof module !== 'undefined') module.exports = PanelEngine;
