/* =========================================================
   FIX-IT · the story map. Her mind as a big map: you are a box in her colour.
   Every glowing tile is a memory (one panel); clear it and you keep its key.
   Each layer of her is a big locked gate that wants a number of keys (you have more
   memories than it needs, so you choose which to do). Every input costs her stamina.
   ========================================================= */
const KEY_SHARE = .6;            // a gate wants this share of the memories behind it
const OW_RW = 13, OW_STRIDE = 14, OW_H = 11, OW_CORE = 6;
const OW_THEME = {   // per girl: floor, wall, accent (her colour)
  prim: { floor: ['#6a4a80', '#75538c'], wall: '#160b1d', wallTop: '#2a1636', acc: '#ff7eb6', hue: 0 },
  trix: { floor: ['#5e3a52', '#68425b'], wall: '#14080f', wallTop: '#2a1220', acc: '#ff4d5e', hue: 1 },
  paige: { floor: ['#4a3a6e', '#53427a'], wall: '#0f0a1a', wallTop: '#211832', acc: '#a46bff', hue: 2 },
  ray: { floor: ['#8a8494', '#938d9c'], wall: '#100d14', wallTop: '#2a2530', acc: '#e8e4ee', hue: 0 },
  vel: { floor: ['#6e5a33', '#78633a'], wall: '#160f06', wallTop: '#2e2310', acc: '#ffd23f', hue: 3 },
};
const OW_REGION = ['memory', 'feeling', 'self'];
const keysNeed = n => Math.max(1, Math.ceil(n * KEY_SHARE));
function owRand(seed) { let s = seed >>> 0 || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
function owSeed(t) { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function owLayers(g) { return [1, 2, 3].map(L => panelsOf(g).filter(p => p.layer === L).sort((a, b) => a.n - b.n)); }

/* ---------------- the map: three maze regions joined by gates, and a small core room ---------------- */
const OWMAP = {};
/* A layer is laid out left → right like a level:
   1. a straight corridor with her tutorials ON the road: each one is sealed behind (you must clear it to pass);
      if the layer has no tutorial, its first memory is the forced one;
   2. then the road branches: short side paths, each ending in a normal memory (choose which ones);
   3. further on, longer side paths to the hard memories;
   4. the gate (a/b keys) closes the layer. After the third gate: her core. */
const OW_MID = 5;
const OW_MORSE = { prim: ['.--', '.'], trix: ['.-', '.-.'], paige: ['.', '---'], vel: ['-.', '.'] };   // W E · A R · E O · N E
const OW_WORDGAP = { paige: 0 };   // "E | O": the word gap falls inside Paige's map (after her first letter)
function owBuild(g) {
  if (OWMAP[g]) return OWMAP[g];
  if (g === 'ray') return (OWMAP.ray = rayMap());
  const ov = typeof mapOverride === 'function' && mapOverride(g); if (ov) return (OWMAP[g] = demoCutMap(ov));   // a layout from the map editor
  const lay = owLayers(g), H = 11, mid = OW_MID;
  const cells = [];   // [x, y, v] v: 1 floor · 2 gate · 3 seal
  const nodes = [], gates = [], seals = [];
  const floor = (x, y) => cells.push([x, y, 1]);
  let x = 1;
  floor(x, mid); floor(x + 1, mid); x += 2;
  for (let r = 0; r < 3; r++) {
    const ps = lay[r]; if (!ps.length) continue;
    let tuts = ps.filter(p => p.tut), rest = ps.filter(p => !p.tut);
    if (!tuts.length) { tuts = rest.slice(0, 1); rest = rest.slice(1); }
    let i = 0;
    const node = (p, nx, ny) => { nodes.push({ x: nx, y: ny, layer: r + 1, pid: p.id, i: i++, tut: !!p.tut }); floor(nx, ny); };
    // 1. the forced corridor
    tuts.forEach(p => { floor(x, mid); node(p, x + 1, mid); cells.push([x + 2, mid, 3]); seals.push({ x: x + 2, y: mid, pid: p.id }); x += 3; });
    floor(x, mid); x++;
    let up = true;
    // 1b. layer 3 hides two letters of Morse code in the paths that go UP: short = dot, long = dash.
    //     Put the four maps side by side in the order you met them (Prim, Trix, Paige, Vel): WE ARE ONE.
    if (r === 2 && OW_MORSE[g] && rest.length >= OW_MORSE[g].join('').length) {
      for (let k = 0; k < 3; k++) floor(x++, mid);
      OW_MORSE[g].forEach((letter, li) => {
        [...letter].forEach((sym, si) => {   // a ledge two rows up: dot = 1 tile, dash = 3 tiles, joined to the road by one stem
          const w = sym === '.' ? 1 : 3, c = x + (w >> 1);
          for (let k = 0; k < w; k++) { floor(x + k, mid); floor(x + k, mid - 2); }
          floor(c, mid - 1); node(rest.shift(), c, mid - 2);
          x += w; if (si < letter.length - 1) floor(x++, mid);
        });
        const gap = li < OW_MORSE[g].length - 1 ? (OW_WORDGAP[g] === li ? 7 : 3) : 4;   // between letters 3, between words 7
        for (let k = 0; k < gap; k++) floor(x++, mid);
      });
      up = false;   // the next ordinary path goes down, so the letters stand alone
    }
    // 2. side paths: normals first, hard ones (the last ~40%) on longer paths further along
    const nHard = rest.length >= 4 ? Math.round(rest.length * .4) : 0, easy = rest.slice(0, rest.length - nHard), hard = rest.slice(rest.length - nHard);
    easy.forEach(p => { floor(x, mid); floor(x + 1, mid); const d = up ? -1 : 1; floor(x + 1, mid + d); floor(x + 1, mid + 2 * d); node(p, x + 1, mid + 3 * d); up = !up; x += 2; });
    if (hard.length) { floor(x, mid); floor(x + 1, mid); x += 2; }
    hard.forEach(p => {   // a path with a bend: three up/down, one sideways
      floor(x, mid); floor(x + 1, mid); floor(x + 2, mid); const d = up ? -1 : 1;
      floor(x + 1, mid + d); floor(x + 1, mid + 2 * d); floor(x + 1, mid + 3 * d); floor(x + 2, mid + 3 * d); floor(x + 3, mid + 3 * d); node(p, x + 3, mid + 4 * d);
      up = !up; x += 3;
    });
    // 4. the gate, with a little plaza in front
    floor(x, mid); floor(x + 1, mid); floor(x + 1, mid - 1); floor(x + 1, mid + 1); x += 2;
    cells.push([x, mid, 2]); gates.push({ x, y: mid, layer: r + 1, total: ps.length, need: keysNeed(ps.length) }); x++;
    floor(x, mid); x++;
  }
  // the core room
  for (let yy = mid - 2; yy <= mid + 2; yy++) for (let xx = x; xx < x + 5; xx++) floor(xx, yy);
  const core = [x + 2, mid]; x += 6;
  const W = x + 1, t = new Uint8Array(W * H);
  cells.forEach(([cx, cy, v]) => { if (cx >= 0 && cy >= 0 && cx < W && cy < H && (t[cy * W + cx] === 0 || v > 1)) t[cy * W + cx] = v; });
  const M = { g, W, H, t, nodes, gates, seals, start: [1, mid], core, nodeAt: new Map(nodes.map((n, k) => [n.y * W + n.x, k])) };
  OWMAP[g] = demoCutMap(M); return OWMAP[g];   // the demo stops after layer 1
}
function owBfs(t, W, H, [sx, sy]) {
  const d = new Int16Array(W * H).fill(-1), q = [[sx, sy]]; d[sy * W + sx] = 0;
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= W || b >= H) continue;
      const k = b * W + a; if (t[k] !== 1 || d[k] >= 0) continue; d[k] = d[y * W + x] + 1; q.push([a, b]);
    }
  }
  return d;
}

/* ---------------- her progress on the map (saved in S.g[g].ow) ---------------- */
function owState(g) {
  const st = S.g[g], M = owBuild(g);
  if (!st.ow) st.ow = { x: M.start[0], y: M.start[1], solved: {}, seen: '' };
  else if (!M.t[st.ow.y * M.W + st.ow.x] || st.ow.x >= M.W || st.ow.y >= M.H) { st.ow.x = M.start[0]; st.ow.y = M.start[1]; }   // the map changed under an old save
  if (st.ow.seen.length !== M.W * M.H || st.ow.seen.includes('0')) st.ow.seen = '1'.repeat(M.W * M.H);   // no fog of war
  return st.ow;
}
// keys per layer: { have, need, total }
function owKeys(g) {
  if (g === 'ray') return rayKeys();
  const M = owBuild(g), o = owState(g);
  const bonus = (S.g[g] && S.g[g].bonusKeys) || {};   // keys won at night (timed questions) count like solved memories
  return M.gates.map(G => ({ have: M.nodes.filter(n => n.layer === G.layer && o.solved[n.pid]).length + (bonus[G.layer] || 0), need: G.need, total: G.total }));
}
function owFirstOpen(g) {
  const M = owBuild(g), o = owState(g), L = S.g[g].layer + 1;
  const n = M.nodes.find(n => n.layer === Math.min(3, L) && !o.solved[n.pid]) || M.nodes[0];
  return n && PANELS.find(p => p.id === n.pid);
}
const owGateOpen = (g, G) => g === 'ray' ? rayGateOpen(G) : S.g[g].layer >= G.layer;
function owPassable(g, x, y) {
  const M = owBuild(g); if (x < 0 || y < 0 || x >= M.W || y >= M.H) return false;
  if (M.demoWall && x === M.demoWall.x && y === M.demoWall.y) return false;   // demo: the rest of her isn't here
  const v = M.t[y * M.W + x]; if (v === 1) return true;
  if (v === 2) { const G = M.gates.find(G => G.x === x && G.y === y); return owGateOpen(g, G); }
  if (v === 3) { const sl = M.seals.find(q => q.x === x && q.y === y); return !!owState(g).solved[sl.pid]; }
  return false;
}
function owReveal() { }   // no fog of war: the whole map is always visible

/* ---------------- the Fix-it window ---------------- */
const OW = { g: null, mode: 'map', anim: null, raf: 0, frozen: false, msg: '', msgT: 0, shake: 0, keyFx: null, ro: null };
function openWorld(g) {
  if (g === 'ray') finaleMusic(true);
  OW.g = g; OW.mode = 'map'; owState(g); owReveal(g);
  const dk = $('#desktop'), W = dk.clientWidth, H = dk.clientHeight;
  const fw = W >= 1240 ? 380 : 340, cw = W >= 1240 ? 360 : 330;
  const ww = Math.max(480, W - fw - cw - 32), x = fw + 16;
  openWin('fixit', { title: `Fix-it · ${GIRLS[g].name}`, icon: 'brain', w: ww, h: Math.min(H - 16, 720), x, y: 8, noClose: () => !!S.session,
    onClose: () => { owStop(); }, render: b => owRenderShell(b) });
  placeWin('fixit', x, 8, ww, Math.min(H - 16, 720));
  // during a session the temp chat is docked to the right of the gameplay window: same top and height, they move together
  if (S.session && g !== 'ray' && WINS.yap) { placeWin('yap', x + ww + 8, 8, cw, Math.min(H - 16, 720)); dockWins('fixit', 'yap'); }
  focusWin('fixit');
}
function owRenderShell(b) {
  const g = OW.g;
  b.innerHTML = `<div class="ow g-${g}" style="--acc:${OW_THEME[g].acc}">
    <div class="ow-top"><span class="ow-keys" id="ow-keys"></span><span class="ow-reg" id="ow-reg"></span><span class="sp"></span>
      <span class="ow-stam" id="ow-stam" title="Her stamina for today. Every input costs a little."><i></i><b></b></span>
      <button class="btn" id="ow-end">End session</button></div>
    <div class="ow-main" id="ow-main"><div class="ow-view" id="ow-view"><canvas id="ow-cv"></canvas><canvas class="ow-mini" id="ow-mini"></canvas><div class="ow-card" id="ow-card" hidden></div><div class="ow-sub" id="ow-sub" aria-live="polite"></div><div class="ow-msg" id="ow-msg" aria-live="polite"></div></div></div>
    <div class="ow-help">W A S D / arrows: move · Enter: dive into an anomaly · Esc (in an anomaly): back to the map</div></div>`;
  $('#ow-end', b).onclick = () => { SFX.click(); endSessionEarly(); };
  const cv = $('#ow-cv', b), view = $('#ow-view', b);
  if (OW.ro) OW.ro.disconnect();
  OW.ro = new ResizeObserver(() => { const r = view.getBoundingClientRect(); cv.width = Math.max(10, r.width | 0); cv.height = Math.max(10, r.height | 0); owDraw(); });
  OW.ro.observe(view);
  document.removeEventListener('keydown', owKey); document.addEventListener('keydown', owKey);
  owDispose3();
  if (typeof P3 !== 'undefined' && P3.has()) { try { OW.v3 = OW3.create(view, g); cv.hidden = true; } catch (e) { console.warn('3D map unavailable', e); OW.v3 = null; } }
  if (OW.keyFx && performance.now() - OW.keyFx < 4000) { OW.keyFx = null; setTimeout(() => owSay('+1 key'), 60); }
  owHud(); owLoop();
}
function owDispose3() { if (OW.v3) { OW.v3.dispose(); OW.v3 = null; } }
function owStop() { owDispose3(); cancelAnimationFrame(OW.raf); OW.raf = 0; if (OW.ro) OW.ro.disconnect(); OW.ro = null; document.removeEventListener('keydown', owKey); }
function owClose() { if (OW.g === 'ray' && !reckoning()) finaleMusic(false);   // a test from the Designer kit
  if (PJ_STORY) { PJ_STORY = null; pjDispose(); document.removeEventListener('keydown', pjKey); } owStop(); OW.g = null; }
function owFocus() { const w = WINS.fixit; if (w) focusWin('fixit'); }
function owHud() {
  if (OW.g && S.flags['mapmorse_' + OW.g] && !$('.ow-morse') && typeof mapMorseShow === 'function') setTimeout(() => mapMorseShow(OW.g), 50);   // Pixie read this map's Morse
  const g = OW.g; if (!g || !$('#ow-keys')) return;
  const M = owBuild(g), ks = owKeys(g), L = Math.min(M.gates.length, S.g[g].layer + 1), k = ks[L - 1], o = owState(g);
  const done = S.g[g].layer >= M.gates.length, demoDone = M.demoWall && done;
  if (g === 'ray') {
    $('#ow-keys').innerHTML = `${keyIcon(g)} <b>${RAY_GATES.filter(k => S.flags['del_' + k]).length}</b>/4 <small>keys</small> · <b>${raySolved()}</b>/${RAY_ALL} <small>memories</small>`;
    const gi = M.gates.findIndex(G => !G.fin && Math.abs(o.x - G.x) <= 2 && (G.y < 7 ? o.y < 7 : o.y > 7));
    $('#ow-reg').textContent = gi >= 0 ? 'a room' : o.x > 22 ? 'the last room' : 'the hall';
  } else {
  $('#ow-keys').innerHTML = demoDone ? `${keyIcon(g)} <b>${TL('layer 1 faced', 'đã vượt tầng 1')}</b>` : done ? `${keyIcon(g)} <b>every gate open</b>` : `${keyIcon(g)} <b>${k.have}</b>/${k.need} <small>keys · gate ${L}</small>`;
  const region = M.gates.findIndex(G => o.x < G.x); const rg = region < 0 ? 'core' : OW_REGION[region];
  $('#ow-reg').textContent = M.demoWall && region < 0 ? `Layer 2 · ${TL('not in the demo', 'không có trong demo')}` : `Layer ${region < 0 ? 3 : region + 1} · ${rg}`;
  }
  const pct = staminaPct(), st = $('#ow-stam');
  st.querySelector('i').style.width = pct + '%'; st.querySelector('b').textContent = `stamina ${pct}%`; st.classList.toggle('low', pct <= 15);
  // the card for the memory you're standing on
  const card = $('#ow-card'); if (!card) return;
  const ni = M.nodeAt.get(o.y * M.W + o.x);
  if (OW.mode === 'map' && ni != null) {
    const n = M.nodes[ni], p = PANELS.find(q => q.id === n.pid);
    card.hidden = false;
    card.innerHTML = `<b>${OW.g === 'ray' ? 'Memory' : 'Anomaly'} ${n.layer}·${n.i + 1}</b>${o.solved[n.pid] ? ' <span class="got">key taken ✓</span>' : ''}<span class="go">Enter ▸ dive in</span>`;
  } else card.hidden = true;
}
function keyIcon(g) { return `<svg class="kic" viewBox="0 0 16 16" aria-hidden="true"><circle cx="5" cy="8" r="3.4" fill="none" stroke="${OW_THEME[g].acc}" stroke-width="2"/><path d="M8 8h7M12 8v3M14.5 8v2" stroke="${OW_THEME[g].acc}" stroke-width="2" fill="none"/></svg>`; }
// Ray's map: what goes through her head when a door won't open (a subtitle at the bottom)
const RAY_DOUBTS = ['Why am I still resisting?', 'Aren\'t I ready to disappear?', 'I have to save Ori, but why...', 'I... I still want to travel...',
  'Just one more day. Just one.', 'If I open this, who will remember them?', 'I made them. Why does letting go hurt?', 'She\'ll be fine without me. Won\'t she?',
  'My hands won\'t move.', 'I\'m scared.', 'Is this what they felt?', 'Not yet. Please, not yet.', 'I promised to protect her. I never promised to leave.', 'The door is cold. Like the hospital floor.'];
function owSub(t) { const m = $('#ow-sub'); if (!m) return; m.textContent = t; m.classList.remove('on'); void m.offsetWidth; m.classList.add('on'); }
function owSay(t) { OW.msg = t; OW.msgT = performance.now(); const m = $('#ow-msg'); if (m) { m.textContent = t; m.classList.remove('on'); void m.offsetWidth; m.classList.add('on'); } }

/* ---------------------------------------------------------
   BOSS IN YOUR EAR · the tutorial that isn't one.
   The first time a mechanic shows up, Boss says a line or two: italic, in quotes, under the gameplay.
   No keys, no buttons, no "press X": just a colleague talking. Story: remembered in S.flags.tip_<id>;
   Test chamber: in CH.tips. Not on Ray's map (by then Boss is Ray).
   --------------------------------------------------------- */
const BOSS_TIPS = [   // order = priority when one memory brings several at once (the plain map things last)
  { id: 'start', has: () => true, say: ['Navigate your way to reach the gate.', 'Every move costs her energy. No pressure.'] },
  { id: 'mine', has: p => p.boxes.some(b => b.n != null), say: ['That number? Moves left in it.', 'Zero is fine. Zero minus one is a bad day.'] },
  { id: 'portals', has: p => (p.portals || []).length, say: ['Don\'t tell me you don\'t know what portals do.'] },
  { id: 'pads', has: p => (p.pads || []).length, say: ['Arrows. They point. You go.'] },
  { id: 'stops', has: p => (p.stops || []).length, say: ['Orange bar: brake. Slides end there.'] },
  { id: 'lights', has: p => (p.lights || []).length, say: ['See those lights? All on, or no gate.', 'Roll over a lit one and it switches off. Rude, I know.'] },
  { id: 'oneway', has: p => (p.oneway || []).length, say: ['One-way. Like most of my texts.'] },
  { id: 'switches', has: p => (p.switches || []).length || (p.doors || []).length, say: ['Coloured switch, coloured door. You\'re the professional.'] },
  { id: 'rope', has: p => p.boxes.some(b => b.trail), say: ['That one leaves a rope. Nothing crosses rope. Not even itself.', 'No backing up. Measure twice.'] },
  { id: 'touch', has: p => (p.touch || []).length, say: ['Numbered blocks want exactly that many ropes hugging them. No more, no less.'] },
  { id: 'twin', has: p => p.boxes.some(b => b.m), say: ['The X one does the opposite. Relatable.'] },
  { id: 'dash', has: p => p.boxes.some(b => b.dash), say: ['Rocket box. No brakes. Good luck.'] },
  { id: 'dice', has: p => p.boxes.some(b => b.die) || (p.dice || []).length, say: ['It\'s a die. Wherever it lands, it stamps the bottom face.', 'The brief says what goes where. Paige would know the odds.'] },
  { id: 'paints', has: p => (p.paints || []).length, say: ['Paint tile. New colour, new identity. Very healthy.'] },
  { id: 'cracks', has: p => (p.cracks || []).length, say: ['Cracked tile. Leave it and it\'s gone.'] },
  { id: 'fragile', has: p => (p.fragile || []).length, say: ['Glass floor. Cracks once. The second time... let\'s not.'] },
  { id: 'many', has: p => p.boxes.length > 1, say: ['Two boxes. Both obey you. Every move. Have fun.'] },
  { id: 'holes', has: p => (p.holes || []).length, say: ['Holes. Bits she forgot. Don\'t stand on nothing.'] },
  { id: 'walls', has: p => (p.broken || []).length, say: ['Glass walls. See-through, not walk-through.'] },
  { id: 'colors', has: p => (p.exit || []).some(e => e[2] != null), say: ['Coloured goals want matching boxes. She\'d notice.'] },
];
const BOSS_SAY = {   // not tied to a memory
  // the glowing tiles are "anomalies" in her brain: Boss's word (they're really her will to live; see the reckoning)
  map: ['Okay, it looks like you\'re in.', 'Come on, this is not a game. You expect someone to tell you to move with W A S D and press E to enter or something?', 'Glowing tiles are anomalies. Go in. They mostly don\'t bite.'],
  gate: ['Gate wants keys. Anomalies give keys.', 'Not all of them. I\'m not a monster.'],
};
const tipSeen = id => S.flags.chamber ? !!(CH.tips && CH.tips[id]) : !!S.flags['tip_' + id];
function tipMark(id) { if (S.flags.chamber) { CH.tips = CH.tips || {}; CH.tips[id] = 1; chSave(); } else { S.flags['tip_' + id] = true; save(); } }
function bossTipsFor(p) {
  if (!p || !p.boxes || (PJ_STORY && PJ_STORY.g === 'ray')) return;
  const lines = [];
  BOSS_TIPS.forEach(t => { if (lines.length < 4 && !tipSeen(t.id) && t.has(p)) { tipMark(t.id); lines.push(...t.say); } });
  if (lines.length) bossVoice(lines);
}
function bossTip(id) { if (tipSeen(id) || !BOSS_SAY[id]) return; tipMark(id); bossVoice(BOSS_SAY[id]); }
// one line at a time, at the bottom of whatever you're playing (a memory, else the map); a new batch waits its turn
const BV = { q: [], on: false, el: null, tm: 0 };
function bossVoice(lines) {
  if (BV.on && !(BV.el && BV.el.isConnected)) bvStop();   // the window under the last line went away (map → memory): start fresh
  BV.q.push(...lines); if (!BV.on) bvNext();
}
function bvStop() { clearTimeout(BV.tm); if (BV.el) BV.el.remove(); BV.el = null; BV.q = []; BV.on = false; }
function bvNext() {
  const t = BV.q.shift(); if (t == null) { BV.on = false; BV.el = null; return; }
  const host = $('#pj-vp') || $('#ow-view'); if (!host) { bvStop(); return; }
  BV.on = true;
  const el = BV.el = document.createElement('div'); el.className = 'boss-sub'; el.textContent = `“${t}”`; host.appendChild(el);
  requestAnimationFrame(() => el.classList.add('on'));
  if (!S.flags.chamber && S.logs && S.logs.boss) S.logs.boss.push({ who: 'boss', text: trUI(t), t: clockStr() });   // logged in the current language
  BV.tm = setTimeout(() => { el.classList.remove('on'); BV.tm = setTimeout(() => { el.remove(); bvNext(); }, 450); }, 2200 + 50 * t.length);
}

/* every gameplay input costs a minute of her day */
function owSpend(kind = 'move') {
  if (S.phase !== 'day' || S.dayOver || reckoning()) return;
  // mementos (layer 2 → layer 3 upgrade): hourglass 10 free resets per memory → chess clock, every reset free;
  // dog tag every other map step free → field compass, every map step free; d20 one in five free → loaded d20, one in three
  let free = false;
  if (kind === 'reset') {
    if (hasMem('chess_clock.mem')) free = true;
    else if (hasMem('hourglass.mem') && resetsLeft() > 0) { const id = PJ_STORY.node.pid; S.resetFree[id] = (S.resetFree[id] || 0) + 1; free = true; owSay(`⌛ free reset · ${resetsLeft()} left in this memory`); }
  }
  if (!free && kind === 'map' && hasMem('field_compass.mem')) free = true;
  if (!free && kind === 'map' && hasMem('dog_tag.mem')) { OW.dog = (OW.dog || 0) + 1; free = OW.dog % 2 === 0; }
  if (!free && S.session && S.session.lucky) { OW.hot = (OW.hot || 0) + 1; free = OW.hot % 2 === 0; }   // Paige's coin: every 2 inputs cost 1 minute
  if (!free && hasMem('lucky_d20.mem') && Math.random() < (hasMem('loaded_d20.mem') ? 1 / 3 : .2)) { free = true; owSay('🎲 lucky · free move'); }
  if (!free) S.mins += 1;
  if (S.mins >= DAY_END) overload();
  owHud(); renderTray();
  if (WINS.brain) renderBrain();
  return free ? 0 : 1;
}
/* undo in her memories: unlocked by Prim's tracing paper, 20 a day, and it gives the minute back */
const UNDO_PER_DAY = 20, UNDO_PER_DAY_UP = 50, RESET_FREE_PER_LEVEL = 10;
const undoMax = () => hasMem('repeat_sign.mem') ? UNDO_PER_DAY_UP : UNDO_PER_DAY;
function undoLeft() {
  if (S.undoDay !== S.day) { S.undoDay = S.day; S.undoLeft = undoMax(); S.undoUp = hasMem('repeat_sign.mem'); }
  else if (hasMem('repeat_sign.mem') && !S.undoUp) { S.undoUp = true; S.undoLeft += UNDO_PER_DAY_UP - UNDO_PER_DAY; }   // upgraded mid-day: top up
  return S.undoLeft;
}
// Trix's hourglass: 10 free resets per memory (counted per memory for the day, so stepping out and back in doesn't refill them)
function resetsLeft() { if (!PJ_STORY) return 0; if (S.resetDay !== S.day || !S.resetFree) { S.resetDay = S.day; S.resetFree = {}; } return Math.max(0, RESET_FREE_PER_LEVEL - (S.resetFree[PJ_STORY.node.pid] || 0)); }
const pjHist = () => PJ.p.boxes ? PJ.bsHist.length : (PJ.st ? PJ.st.path.length - 1 : 0);
function owStorySpend(kind) {
  const c = owSpend(kind);
  if (kind === 'move' && PJ) { const L = pjHist(); OW.costs = OW.costs || []; if (L > OW.costs.length) OW.costs.push(c || 0); else OW.costs.length = L; }
  if (kind === 'reset') OW.costs = [];
  return c;
}
function owStoryUndo() {   // unlocked by Prim's tracing paper (20 a day, no minutes back); her repeat sign: 50 a day, minutes back
  if (owLocked()) { SFX.buzz(); return; }
  if (!pjCanUndo()) { SFX.buzz(); $('#pj-msg').textContent = 'Undo is locked. Someone here might lend you a way to take a move back.'; return; }
  if (undoLeft() <= 0) { SFX.buzz(); $('#pj-msg').textContent = 'No undos left today.'; return; }
  const before = pjHist(); pjUndo(); drawPJ();
  if (pjHist() >= before) return;
  S.undoLeft--;
  // Prim's repeat sign: the undone step gives its minute back
  let back = 0; if (hasMem('repeat_sign.mem') && OW.costs && OW.costs.length > pjHist()) { back = OW.costs.slice(pjHist()).reduce((t, c) => t + c, 0); S.mins = Math.max(DAY_START, S.mins - back); }
  if (OW.costs && OW.costs.length > pjHist()) OW.costs.length = pjHist();
  $('#pj-msg').textContent = `Undo · ${S.undoLeft} left today${back ? ` · +${back} min back` : ''}`;
  save(); owHud();
}
const owLocked = () => S.dayOver || OW.frozen || !!S.flags.ended;
function owOverloaded() {
  OW.shake = performance.now();
  if (PJ_STORY) { const vp = $('#pj-vp'); if (vp) vp.classList.add('dead'); }
  const v = $('#ow-view'); if (v) v.classList.add('dead');
}

function owKey(e) {
  if (!OW.g || OW.mode !== 'map' || !WINS.fixit || document.getElementById('memory')) return;
  if (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  const top = Object.values(WINS).reduce((a, w) => (+w.el.style.zIndex || 0) > (+a.el.style.zIndex || 0) ? w : a, WINS.fixit);
  if (top !== WINS.fixit && !(top.el.contains(document.activeElement))) { /* still allow: the map is the main thing in a session */ }
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  const D = KEYDIR[k];
  if (D) { e.preventDefault(); if (owLocked()) { SFX.buzz(); return; } owMove(D[0], D[1]); }
  else if (k === 'Enter' || k === ' ' || k === 'e') { e.preventDefault(); if (owLocked()) { SFX.buzz(); return; } owEnter(); }
}
function owMove(dx, dy) {
  const g = OW.g, o = owState(g), M = owBuild(g), nx = o.x + dx, ny = o.y + dy;
  owSpend('map'); if (S.dayOver) return;
  const v = nx >= 0 && ny >= 0 && nx < M.W && ny < M.H ? M.t[ny * M.W + nx] : 0;
  if (v === 2 && !owPassable(g, nx, ny)) { owGate(M.gates.find(G => G.x === nx && G.y === ny)); return; }
  if (M.demoWall && nx === M.demoWall.x && ny === M.demoWall.y) { SFX.bump(); OW.shake = performance.now(); OW.anim = { from: [o.x, o.y], to: [o.x + dx * .18, o.y + dy * .18], t0: performance.now(), bump: true }; owSay(DEMO_WALL_TEXT().toLowerCase()); return; }
  if (v === 3 && !owPassable(g, nx, ny)) { SFX.bump(); OW.shake = performance.now(); owSay('clear this anomaly first'); return; }
  if (!owPassable(g, nx, ny)) { SFX.bump(); OW.anim = { from: [o.x, o.y], to: [o.x + dx * .18, o.y + dy * .18], t0: performance.now(), bump: true }; return; }
  OW.anim = { from: [o.x, o.y], to: [nx, ny], t0: performance.now() };
  o.x = nx; o.y = ny; SFX.step(o.x + o.y); owReveal(g); owHud();
  if (o.x === M.core[0] && o.y === M.core[1] && S.g[g].layer >= 3 && !o.coreSeen) { o.coreSeen = true; owSay('her core. quiet in here.'); }
}
async function owGate(G) {
  const g = OW.g, ks = owKeys(g)[G.layer - 1];
  if (g === 'ray') {
    if (ks.have < ks.need) { SFX.bump(); OW.shake = performance.now();
      if (G.fin) owSay(`locked · ${ks.have}/${ks.need} memories`);
      else { let t; do t = pickRnd(RAY_DOUBTS); while (RAY_DOUBTS.length > 1 && t === OW.lastDoubt); OW.lastDoubt = t; owSub(t); }   // bounced back, and a thought
      return; }
    OW.frozen = true; SFX.shatter(); glitch('soft'); OW.gateFx = { G, t0: performance.now() }; await wait(REDUCED ? 100 : 1300);   // Ray's gates shatter
    S.flags['rgate_' + (G.fin ? 'wall' : G.k)] = true; OW.frozen = false; OW.gateFx = null;
    owHud(); save(); owSay(G.fin ? 'the wall is open. one more.' : 'the gate is open.'); return;
  }
  if (G.layer > S.g[g].layer + 1) { SFX.bump(); owSay('this gate is behind another one.'); return; }
  if (ks.have < G.need) { SFX.bump(); OW.shake = performance.now(); owSay(`locked · ${ks.have}/${G.need} keys`); bossTip('gate'); return; }
  // open it: a layer of her comes off
  OW.frozen = true; SFX.gate(); OW.gateFx = { G, t0: performance.now() };
  await wait(REDUCED ? 100 : 1300);
  S.g[g].layer = Math.max(S.g[g].layer, G.layer); OW.frozen = false; OW.gateFx = null;
  owSay(G.layer >= 3 ? 'the last gate is open.' : `gate ${G.layer} open · layer ${G.layer} faced`);
  owHud(); renderFeed(); save();
  sessionLayerOpened(g, G.layer);
}

/* ---------------- diving into a memory: the projector, inside the Fix-it window ---------------- */
function owEnter() {
  const g = OW.g, o = owState(g), M = owBuild(g), ni = M.nodeAt.get(o.y * M.W + o.x);
  if (ni == null) { owSay('nothing here. find a glowing tile.'); SFX.tick(); return; }
  const n = M.nodes[ni], p = PANELS.find(q => q.id === n.pid); if (!p) return;
  if (g === 'ray' && rayLocked(n)) { SFX.bump(); OW.shake = performance.now(); owSay(`locked · held by ${n.src}`); runDialogue(seq('boss', 'boss', endSteps('ray_level_locked'), 'NONE')); return; }
  bvStop();
  OW.mode = 'level'; cancelAnimationFrame(OW.raf); OW.raf = 0; owDispose3();
  SFX.link(); glitch('soft');
  const host = $('#ow-main'); if (!host) return;
  const inL = M.nodes.filter(m => m.layer === n.layer);
  PJ_STORY = { g, node: n, spend: owStorySpend, undo: owStoryUndo, locked: owLocked, win: owLevelWon, back: owBack }; OW.costs = [];
  pjNew(p);
  renderProjector(host, p, n.i + 1, inL.length);
  owHud();
  document.removeEventListener('keydown', pjKey); document.addEventListener('keydown', pjKey);
}
// the projector's bar in story mode: back to the map instead of the panel list; no answer button, no editor
function storyProjectorChrome(b, p) {
  const back = $('#pj-back', b); back.textContent = '◂ Map'; back.onclick = () => { SFX.click(); owBack(); };
  const nx = $('#pj-next', b); if (nx) nx.remove();
  // a SOLUTION (a rare buff from the session chat): spend one to see this memory's answer; once opened here, it stays free
  const sb = $('#pj-sol', b), used = () => !!(S.solUsed && S.solUsed[p.id]);
  const label = () => { if (!PJ || !PJ.solOn) sb.textContent = used() ? '✦ Solution' : `✦ Solution ×${S.solutions || 0}`; };
  if (S.flags.chamber || PJ_STORY.g === 'ray' || !(used() || (S.solutions || 0) > 0)) { sb.remove(); const bx = $('#pj-solbox', b); if (bx) bx.remove(); }
  else {
    label(); sb.title = 'Spend a solution to watch this anomaly solved';
    sb.onclick = () => {
      if (!used()) {   // first click asks, second click spends
        if (!sb.dataset.arm) { sb.dataset.arm = '1'; SFX.click(); sb.textContent = `Use 1 of ${S.solutions}? Click again`; setTimeout(() => { delete sb.dataset.arm; label(); }, 3000); return; }
        delete sb.dataset.arm; S.solutions--; (S.solUsed = S.solUsed || {})[p.id] = true; save(); owSay('✦ solution used');
      }
      SFX.click(); solMode(!PJ.solOn); label();
    };
  }
  const ed = $('[data-m="edit"]', b); if (ed) ed.remove();
  const bk = $('[data-m="back"] span', b); if (bk) bk.textContent = 'Back to the map';
  const dbg = $('.pj-debug', b); if (dbg) dbg.remove();
  const rs = $('#pj-reset', b); rs.onclick = () => { if (owLocked()) { SFX.buzz(); return; } pjReset(); owStorySpend('reset'); };
  const um = $('[data-m="undo"]', b); if (um) um.onclick = () => owStoryUndo();
  const rm = $('[data-m="reset"]', b); if (rm) rm.onclick = () => { if (owLocked()) { SFX.buzz(); return; } pjReset(); owStorySpend('reset'); };
  const bm = $('[data-m="back"]', b); if (bm) bm.onclick = () => { SFX.click(); owBack(); };
}
function owBack() {
  if (!PJ_STORY) return;
  PJ_STORY = null; pjDispose(); document.removeEventListener('keydown', pjKey);
  OW.mode = 'map';
  const b = WINS.fixit && WINS.fixit.body; if (b) owRenderShell(b);
}
function owLevelWon(p) {
  const g = OW.g, o = owState(g), first = !o.solved[p.id];
  o.solved[p.id] = true; save();
  if (first) { SFX.key(); OW.keyFx = performance.now(); }
  renderFeed();
  if (g === 'ray') { if (first) rayLevelWon(p.id); }
  else sessionLevelWon(g, p, first);
  setTimeout(() => { if (PJ_STORY && PJ && PJ.p === p) { owBack(); } }, REDUCED ? 600 : 2600);
}

/* ---------------- drawing: a tilted top-down board with raised walls ---------------- */
function owLoop() { cancelAnimationFrame(OW.raf); const f = () => { owDraw(); OW.raf = requestAnimationFrame(f); }; OW.raf = requestAnimationFrame(f); }
function owDraw() {
  const cv = $('#ow-cv'); if (!cv || !OW.g || OW.mode !== 'map') return;
  if (OW.v3) { OW.v3.frame(); owDrawMini(); return; }
  const g = OW.g, M = owBuild(g), o = owState(g), T = OW_THEME[g], x = cv.getContext('2d'), now = performance.now();
  const Wp = cv.width, Hp = cv.height, ts = Math.max(48, Math.min(84, Math.floor(Math.min(Wp / 10, Hp / 7.2)))), lift = Math.round(ts * .22);
  // box position (tweened)
  let bx = o.x, by = o.y;
  if (OW.anim) { const k = Math.min(1, (now - OW.anim.t0) / 140), e = OW.anim.bump ? Math.sin(k * Math.PI) : 1 - Math.pow(1 - k, 3); const [fx, fy] = OW.anim.from, [tx, ty] = OW.anim.to; if (OW.anim.bump) { bx = fx + (tx - fx) * e; by = fy + (ty - fy) * e; } else { bx = fx + (tx - fx) * e; by = fy + (ty - fy) * e; } if (k >= 1) OW.anim = null; }
  let camX = bx * ts + ts / 2 - Wp / 2, camY = by * ts + ts / 2 - Hp / 2;
  camX = clamp(camX, -ts, M.W * ts - Wp + ts); camY = clamp(camY, -ts * 1.2, M.H * ts - Hp + ts);
  if (M.W * ts < Wp) camX = (M.W * ts - Wp) / 2; if (M.H * ts < Hp) camY = (M.H * ts - Hp) / 2 - lift / 2;
  const sh = OW.shake && now - OW.shake < 350 ? Math.sin((now - OW.shake) / 18) * 5 * (1 - (now - OW.shake) / 350) : 0;
  x.setTransform(1, 0, 0, 1, Math.round(-camX + sh), Math.round(-camY));
  const bg = x.createLinearGradient(0, camY, 0, camY + Hp); bg.addColorStop(0, '#0d0714'); bg.addColorStop(1, '#1f1030');
  x.fillStyle = bg; x.fillRect(camX - 10, camY - 10, Wp + 20, Hp + 20);
  const seen = o.seen, I = (a, b) => b * M.W + a;
  const x0 = Math.max(0, Math.floor(camX / ts) - 1), x1 = Math.min(M.W - 1, Math.ceil((camX + Wp) / ts) + 1), y0 = Math.max(0, Math.floor(camY / ts) - 1), y1 = Math.min(M.H - 1, Math.ceil((camY + Hp) / ts) + 1);
  // floor
  for (let y = y0; y <= y1; y++) for (let xx = x0; xx <= x1; xx++) {
    const k = I(xx, y), v = M.t[k], px = xx * ts, py = y * ts;
    if (seen[k] !== '1') continue;
    if (v >= 1) { x.fillStyle = T.floor[(xx + y) & 1]; x.fillRect(px, py, ts, ts); }
    if (v === 3 && !owPassable(g, xx, y)) {   // a seal: bars of light until the memory before it is cleared
      x.save(); x.shadowColor = T.acc; x.shadowBlur = 12; x.fillStyle = T.acc; x.globalAlpha = .55 + .25 * Math.sin(now / 250 + xx);
      for (let k = 0; k < 3; k++) x.fillRect(px + ts * (.2 + k * .25), py + ts * .08, ts * .1, ts * .84);
      x.restore();
    }
  }
  // memories
  M.nodes.forEach(n => {
    const k = I(n.x, n.y); if (seen[k] !== '1') return;
    const px = n.x * ts, py = n.y * ts, got = !!o.solved[n.pid], p = PANELS.find(q => q.id === n.pid), pulse = .55 + .45 * Math.sin(now / 420 + n.i);
    x.save(); x.shadowColor = T.acc; x.shadowBlur = got ? 0 : 10 * pulse;
    x.fillStyle = got ? 'rgba(255,255,255,.08)' : T.acc; x.globalAlpha = got ? 1 : .25 + .25 * pulse; x.fillRect(px + 3, py + 3, ts - 6, ts - 6);
    x.globalAlpha = 1; x.strokeStyle = got ? 'rgba(255,255,255,.35)' : T.acc; x.lineWidth = 2; x.strokeRect(px + 4, py + 4, ts - 8, ts - 8); x.restore();
    x.fillStyle = got ? 'rgba(255,255,255,.55)' : '#fff'; x.font = `bold ${Math.round(ts * .34)}px "Courier New", monospace`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(got ? '✓' : g === 'ray' && rayLocked(n) ? '🔒' : String(n.i + 1), px + ts / 2, py + ts / 2 + 1);
  });
  // core
  if (seen[I(...M.core)] === '1') { const [cx, cy] = M.core, px = cx * ts + ts / 2, py = cy * ts + ts / 2, r = ts * (.32 + .04 * Math.sin(now / 300)); x.save(); x.shadowColor = T.acc; x.shadowBlur = 18; x.fillStyle = S.g[g].layer >= 3 ? T.acc : '#fff'; x.beginPath(); x.moveTo(px, py - r); x.lineTo(px + r, py); x.lineTo(px, py + r); x.lineTo(px - r, py); x.closePath(); x.fill(); x.restore(); }
  // walls (back to front, so fronts overlap), gates, then the box in its row
  const boxRow = Math.round(by);
  for (let y = y0; y <= y1; y++) {
    for (let xx = x0; xx <= x1; xx++) {
      const k = I(xx, y), v = M.t[k]; if (seen[k] !== '1') { x.fillStyle = '#0a0510'; x.fillRect(xx * ts, y * ts - lift, ts, ts + lift); continue; }
      if (v !== 0) continue;
      const px = xx * ts, py = y * ts;
      x.fillStyle = T.wall; x.fillRect(px, py, ts, ts);          // front face
      x.fillStyle = T.wallTop; x.fillRect(px, py - lift, ts, ts);  // top face
      x.fillStyle = T.acc; x.globalAlpha = .18; x.fillRect(px, py - lift, ts, 2); x.globalAlpha = 1;
    }
    M.gates.forEach(G => { if (G.y - 1 <= y && y === G.y + 1 && seen[I(G.x, G.y)] === '1') owDrawGate(x, G, ts, lift, now); });
    if (y === boxRow) owDrawBox(x, bx, by, ts, lift, T, now);
  }
  // a soft vignette at the edges
  x.setTransform(1, 0, 0, 1, 0, 0);
  const vg = x.createRadialGradient(Wp / 2, Hp / 2, Math.min(Wp, Hp) * .35, Wp / 2, Hp / 2, Math.max(Wp, Hp) * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = vg; x.fillRect(0, 0, Wp, Hp);
  if (OW.keyFx && now - OW.keyFx < 1400) { const k = (now - OW.keyFx) / 1400; x.globalAlpha = 1 - k; x.fillStyle = T.acc; x.font = `bold ${Math.round(28 + k * 10)}px "Courier New", monospace`; x.textAlign = 'center'; x.fillText('+1 KEY', Wp / 2, Hp * .35 - k * 30); x.globalAlpha = 1; }
  owDrawMini();
}
function owDrawGate(x, G, ts, lift, now) {
  const g = OW.g, T = OW_THEME[g], open = owGateOpen(g, G), px = G.x * ts, top = (G.y - 1) * ts - lift, h = ts * 3 + lift;
  const fx = OW.gateFx && OW.gateFx.G === G ? Math.min(1, (now - OW.gateFx.t0) / 1200) : open ? 1 : 0;
  x.save();
  x.fillStyle = '#120818'; x.fillRect(px - ts * .2, top, ts * 1.4, h);
  x.strokeStyle = T.acc; x.lineWidth = 3; x.shadowColor = T.acc; x.shadowBlur = open ? 4 : 12; x.strokeRect(px - ts * .2 + 2, top + 2, ts * 1.4 - 4, h - 4);
  x.shadowBlur = 0;
  // two doors sliding apart
  const dw = ts * .7 * (1 - fx);
  x.fillStyle = '#2a1636'; x.fillRect(px - ts * .2 + 4, top + 4, dw, h - 8); x.fillRect(px + ts * 1.2 - 4 - dw, top + 4, dw, h - 8);
  if (fx < 1) {
    const ks = owKeys(g)[G.layer - 1], cx = px + ts / 2, cy = top + h * .45;
    x.fillStyle = T.acc; x.beginPath(); x.arc(cx, cy - ts * .12, ts * .16, Math.PI, 0); x.lineWidth = 3; x.strokeStyle = T.acc; x.stroke(); x.fillRect(cx - ts * .22, cy - ts * .1, ts * .44, ts * .34);
    x.fillStyle = '#fff'; x.font = `bold ${Math.round(ts * .3)}px "Courier New", monospace`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(`${ks.have}/${G.need}`, cx, top + h * .78);
  }
  x.fillStyle = 'rgba(255,255,255,.7)'; x.font = `bold ${Math.round(ts * .2)}px monospace`; x.textAlign = 'center'; x.fillText(g === 'ray' ? (G.fin ? 'WALL' : '') : `LAYER ${G.layer}`, px + ts / 2, top + ts * .3);
  x.restore();
}
function owDrawBox(x, bx, by, ts, lift, T, now) {
  const s = ts * .7, px = bx * ts + (ts - s) / 2, py = by * ts + (ts - s) / 2 - lift * .3, bob = Math.sin(now / 380) * 1.5;
  x.save();
  x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(bx * ts + ts / 2, by * ts + ts * .78, s * .5, s * .18, 0, 0, 7); x.fill();
  x.fillStyle = shade(T.acc); x.fillRect(px, py + s * .45 + bob, s, s * .45);           // front
  x.fillStyle = T.acc; x.shadowColor = T.acc; x.shadowBlur = 12; x.fillRect(px, py - s * .1 + bob, s, s * .58); // top
  x.shadowBlur = 0; x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(px + 3, py - s * .1 + 3 + bob, s - 6, 3);
  x.restore();
}
function owDrawMini() {
  const mc = $('#ow-mini'); if (!mc || !OW.g) return;
  const g = OW.g, M = owBuild(g), o = owState(g), T = OW_THEME[g], s = 4;
  if (mc.width !== M.W * s + 8) { mc.width = M.W * s + 8; mc.height = M.H * s + 8; }
  const x = mc.getContext('2d'); x.clearRect(0, 0, mc.width, mc.height);
  x.fillStyle = 'rgba(10,5,16,.85)'; x.fillRect(0, 0, mc.width, mc.height);
  for (let y = 0; y < M.H; y++) for (let xx = 0; xx < M.W; xx++) {
    const k = y * M.W + xx; if (o.seen[k] !== '1') continue;
    const v = M.t[k]; x.fillStyle = v === 1 ? 'rgba(255,255,255,.28)' : v === 2 ? (owGateOpen(g, M.gates.find(G => G.x === xx && G.y === y)) ? 'rgba(255,255,255,.5)' : T.acc) : 'rgba(255,255,255,.05)';
    x.fillRect(4 + xx * s, 4 + y * s, s, s);
  }
  M.nodes.forEach(n => { if (o.seen[n.y * M.W + n.x] !== '1') return; x.fillStyle = o.solved[n.pid] ? '#7be3a4' : T.acc; x.fillRect(4 + n.x * s, 4 + n.y * s, s, s); });
  if ((performance.now() / 300 | 0) % 2) { x.fillStyle = '#fff'; x.fillRect(3 + o.x * s, 3 + o.y * s, s + 2, s + 2); }
}
