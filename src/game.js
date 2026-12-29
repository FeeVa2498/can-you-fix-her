
'use strict';
/* =========================================================
   CAN YOU FIX HER — DIVE OS v2.4 prototype (v4)
   ========================================================= */
const SAVE_KEY = DEMO ? 'cyfh_demo_save' : SURGERY ? 'cyfh_surgery_save' : 'cyfh_v9_save';   // v9: overworld + day stamina (older saves don't carry over)
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// "Reduce motion" is the game's own setting (Start ▸ Settings ▸ Display), off by default. The OS preference is NOT used:
// Windows with animations turned off (common for performance) made every cutscene skip ahead.
const REDUCED = (() => { try { return localStorage.getItem('cyfh_rm') === '1'; } catch (e) { return false; } })();
if (REDUCED) document.documentElement.classList.add('rm');
const narrow = () => innerWidth <= 720;
const pad2 = n => String(n).padStart(2, '0');

/* ---------------- art (yours, pixelized) ---------------- */
const ART = {
  prim: { body: '__PRIM_BODY__', face: '__PRIM_FACE__', w: 82, h: 170 },
  trix: { body: '__TRIX_BODY__', face: '__TRIX_FACE__', w: 124, h: 170 },
};
// two cascaded windows over the face: front (layer 1) and back (layer 2), same size, back offset down-right

/* ---------------- cast ---------------- */
const GIRLS = {
  prim: { id: 'PRIM_01', name: 'Prim', tag: 'Jirai Kei', from: 1, built: true, fill: false, hp: [600, 4800, 7000],
    layers: ['ROLE · "the illustrator"', 'INSECURITY · "fake artist"', 'CORE · ▒▒▒▒▒▒▒▒'], core: 'WILL_TO_LIVE',
    rule: 'Connect every pair of matching dots. Lines cannot cross. Drawing over another line cuts it.',
    fail: "{sad}it's okay. i'm slow too." },
  trix: { id: 'TRIX_02', name: 'Trix', tag: 'E-Girl', from: 2, built: true, fill: true, hp: [900, 5600, 7800],
    layers: ['ROLE · "the streamer"', 'INSECURITY · "attention seeker"', 'CORE · ▒▒▒▒▒▒▒▒'], core: 'WILL_TO_LIVE',
    rule: 'OCD / Perfectionism: connect every pair AND fill 100% of the tiles. A board with gaps does not count.',
    fail: "{angry}time is a constraint. i hate constraints. next." },
  paige: { id: 'PAIGE_03', name: 'Paige', tag: 'Goth', from: 4, built: true, layers: ['ROLE · "the mystic"', 'INSECURITY · "too much"', 'CORE · ▒▒▒▒▒▒▒▒'], fail: "{neutral}the dice said no today." },
  vel: { id: 'VEL_04', name: 'Vel', tag: 'Gyaru', from: 5, built: true, layers: ['ROLE · "the fashion queen"', 'INSECURITY · "trigger happy"', 'CORE · ▒▒▒▒▒▒▒▒'], fail: "{sad}ugh. jammed. srry." },
  // Myne (Tomboy) is out of the game until further notice
  ray: { id: 'RAY_00', name: 'Ray', tag: 'Boss', from: 99, layers: ['CORE'] },
};
const ORDER = ['prim', 'trix', 'paige', 'vel'];
const PLAYABLE = ['prim', 'trix', 'paige', 'vel'];
const LAST_DAY = 14, NIGHT_CHATS = 2;
const DAY_START = 9 * 60, DAY_END = (DEMO ? 13 : 17) * 60;   // her stamina for the day: every gameplay input costs a minute (the demo has half: 240 inputs)
const staminaPct = () => Math.max(0, Math.round((DAY_END - S.mins) / (DAY_END - DAY_START) * 100));
const SPECIAL = { 7: 'postcard', 10: 'inspection', 12: 'showcase' };
const SHOWCASE_DAY = 12;
const SPECIAL_NAME = { showcase: 'HOBBY SHOWCASE', postcard: 'POSTCARD DAY', inspection: 'INSPECTION DAY' };
const QUAKE_DAYS = [5, 8, 11, 13];

/* ---------------- state ---------------- */
function fresh() {
  const g = {}; ORDER.forEach(k => g[k] = { layer: 0, dmg: 0, lvl: 0, ex: 0, sessions: 0, doneDay: 0, gone: false, nt: 0 });
  return {
    player: null, day: 1, phase: 'day', mins: 9 * 60, g, dayOver: false,
    inv: [], apps: [], appDay: {}, /* Newsie comes with HR's mail on night 1 (the demo's day 1, now in every build) */ mementos: [], know: [], flags: {}, seen: {},
    jt: { warm: 0, cold: 0, missed: 0 }, desk: { hide: [], bin: false }, wall: 0, binPass: String(1000 + Math.floor(Math.random() * 9000)),
    logs: { boss: [], session: [], prim: [], trix: [], paige: [], vel: [], news: [] }, unread: { boss: 0, prim: 0, trix: 0, paige: 0, vel: 0, news: 0 },
    active: null, queue: [], dyn: {}, session: null, route: [],
    todayLayers: 0, todayFixed: [], todayWorked: [], best: 0,
    mail: [], journal: [], show: {}, quakes: 0, asked: {}, used: {}, fixes: 0, met: {}, half: 1, at: 'd1',
    night: { chats: 0, with: [], bossPending: false, bossDone: false },
  };
}
let S = fresh();
let saveTimer = null;
function save() { /* progress is written at checkpoints only (start of morning, afternoon, night) */ }
function loadSave() { try { const t = localStorage.getItem(SAVE_KEY); return t ? JSON.parse(t) : null; } catch (e) { return null; } }
function wipeSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { } }
const UPD = new Set();
// unread chat messages and unread mail make their app buzz (sound) and shake (icon) until you look
const yapUnread = () => S && S.unread ? ['boss', ...PLAYABLE].reduce((a, k) => a + (S.unread[k] || 0), 0) : 0;
setInterval(() => { if (S.flags && (S.flags.ping || yapUnread() > 0) && !document.getElementById('setup') && !document.getElementById('blackout') && !document.getElementById('lock')) SFX.vibrate(); }, 2600);
function refresh() { UPD.forEach(f => { try { f(); } catch (e) { console.error(e); } }); try { if (typeof profCheck === 'function' && S.player && !S.flags.chamber) profCheck(); } catch (e) { } renderIcons(); renderTray(); applyAtmos(); if (typeof applyWall === 'function') applyWall(); }
const layersTotal = () => ORDER.reduce((a, k) => a + S.g[k].layer, 0);
const clockStr = () => { const m = S.mins % (24 * 60); return pad2(Math.floor(m / 60)) + ':' + pad2(m % 60); };
const tick = (n = 1) => { S.mins += n; };
const knows = k => S.know.includes(k);
const hasMem = m => S.mementos.includes(m);

/* ---------------- audio ---------------- */
const AU = { ctx: null, on: true, degrade: 0 };
function auInit() {
  if (AU.ctx) return;
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  const ctx = new C(); AU.ctx = ctx;
  AU.master = ctx.createGain(); AU.master.gain.value = AU.on ? .5 : 0; AU.master.connect(ctx.destination);
  AU.lp = ctx.createBiquadFilter(); AU.lp.type = 'lowpass'; AU.lp.frequency.value = 1700;
  AU.music = ctx.createGain(); AU.music.gain.value = .15; AU.lp.connect(AU.music); AU.music.connect(AU.master);
  // v123: the looping static crackle (the "rẹt rẹt" under everything) is gone; AU.crackle stays as a silent node
  AU.crackle = ctx.createGain(); AU.crackle.gain.value = 0;
  pcAmbience(); setDegrade();
}
function setDegrade() {
  if (!AU.ctx) return;
  const d = clamp(layersTotal() / 10 + S.quakes * .08, 0, 1); AU.degrade = d;
  const t = AU.ctx.currentTime;
  AU.lp.frequency.setTargetAtTime((S.phase === 'night' ? 1100 : 1700) - d * 700, t, .5);
}
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function tone(f, t, dur, vol, type = 'sine', dest) {
  const ctx = AU.ctx; if (!ctx) return; t = t || ctx.currentTime;
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(dest || AU.master); o.start(t); o.stop(t + dur + .05);
}
/* startup chime (log in): a soft pad swell, a glassy arpeggio rising through Cmaj9, and a crystal chord that rings out.
   ~3 s, all synthesized, through a small hall reverb. Plays straight to the master (not through the music filter). */
function auVerb() {
  const ctx = AU.ctx; if (AU.verb) return AU.verb;
  const len = Math.floor(ctx.sampleRate * 2.6), ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  const cv = ctx.createConvolver(); cv.buffer = ir; const wet = ctx.createGain(); wet.gain.value = .55; cv.connect(wet); wet.connect(AU.master);
  return AU.verb = cv;
}
function sfxStartup() {
  const ctx = AU.ctx; if (!ctx || !AU.on) return;
  const t0 = ctx.currentTime + .03, out = ctx.createGain(); out.gain.value = 1.6; out.connect(AU.master); out.connect(auVerb());
  const pan = p => { const n = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(); if (n.pan) n.pan.value = p; n.connect(out); return n; };
  // 1. pad: C3 G3 E4 B4 D5, slow swell, lowpass opening
  const lpf = ctx.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.setValueAtTime(500, t0); lpf.frequency.exponentialRampToValueAtTime(3200, t0 + 1.2); lpf.frequency.exponentialRampToValueAtTime(1200, t0 + 3.2); lpf.connect(out);
  [48, 55, 64, 71, 74].forEach((m, i) => [-6, 6].forEach(det => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = i < 2 ? 'sine' : 'triangle'; o.frequency.value = mtof(m); o.detune.value = det;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.022, t0 + .45); g.gain.exponentialRampToValueAtTime(.0001, t0 + 3.3);
    o.connect(g); g.connect(lpf); o.start(t0); o.stop(t0 + 3.4); }));
  // a soft low bloom
  tone(mtof(36), t0, 1.6, .06, 'sine', out);
  // 2. glass bells (FM): E5 G5 B5 D6 E6 G6 rising, panned left↔right
  const bell = (m, t, vol, dur, p) => {
    const f = mtof(m), c = ctx.createOscillator(), md = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
    c.frequency.value = f; md.frequency.value = f * 3.5; mg.gain.setValueAtTime(f * 2.2, t); mg.gain.exponentialRampToValueAtTime(f * .05, t + dur * .6);
    md.connect(mg); mg.connect(c.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    c.connect(g); g.connect(pan(p)); c.start(t); md.start(t); c.stop(t + dur + .05); md.stop(t + dur + .05);
  };
  [76, 79, 83, 86, 88, 91].forEach((m, i) => bell(m, t0 + .12 + i * .085, .05, 1.3, i % 2 ? .35 : -.35));
  // 3. the crystal chord rings out: C6 E6 B6 (+ a high D7 sparkle)
  [[84, 0], [88, .25], [95, -.25]].forEach(([m, p]) => bell(m, t0 + .7, .045, 2.6, p));
  bell(98, t0 + .95, .025, 1.6, .5); bell(103, t0 + 1.15, .015, 1.2, -.5);
  // a breath of air under the chord
  const n = Math.floor(ctx.sampleRate * 1.6), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
  const ns = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain(); ns.buffer = buf; bp.type = 'bandpass'; bp.Q.value = 1.2;
  bp.frequency.setValueAtTime(1800, t0 + .3); bp.frequency.exponentialRampToValueAtTime(7000, t0 + 1.9); ng.gain.value = .02;
  ns.connect(bp); bp.connect(ng); ng.connect(out); ns.start(t0 + .3);
}
/* shutdown chime: the startup chime turned around: crystal bells falling C7 → G5 over a pad that closes and sinks.
   ~2.6 s; the screen fades to black while it plays (powerDown). */
function sfxShutdown() {
  const ctx = AU.ctx; if (!ctx || !AU.on) return;
  const t0 = ctx.currentTime + .03, out = ctx.createGain(); out.gain.value = 1.5; out.connect(AU.master); out.connect(auVerb());
  const pan = p => { const n = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(); if (n.pan) n.pan.value = p; n.connect(out); return n; };
  const lpf = ctx.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.setValueAtTime(2600, t0); lpf.frequency.exponentialRampToValueAtTime(300, t0 + 2.6); lpf.connect(out);
  [[48, 'sine'], [55, 'sine'], [64, 'triangle'], [71, 'triangle'], [74, 'triangle']].forEach(([m, w]) => [-6, 6].forEach(det => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = w; o.frequency.setValueAtTime(mtof(m), t0); o.frequency.exponentialRampToValueAtTime(mtof(m - 2), t0 + 2.6); o.detune.value = det;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.02, t0 + .15); g.gain.exponentialRampToValueAtTime(.0001, t0 + 2.7);
    o.connect(g); g.connect(lpf); o.start(t0); o.stop(t0 + 2.8); }));
  const bell = (m, t, vol, dur, p) => {
    const f = mtof(m), c = ctx.createOscillator(), md = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
    c.frequency.value = f; md.frequency.value = f * 3.5; mg.gain.setValueAtTime(f * 2, t); mg.gain.exponentialRampToValueAtTime(f * .05, t + dur * .6);
    md.connect(mg); mg.connect(c.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    c.connect(g); g.connect(pan(p)); c.start(t); md.start(t); c.stop(t + dur + .05); md.stop(t + dur + .05);
  };
  [96, 91, 88, 84, 83, 79].forEach((m, i) => bell(m, t0 + i * .11, .045 - i * .003, 1.2, i % 2 ? -.35 : .35));
  [[72, 0], [76, .25], [79, -.25]].forEach(([m, p]) => bell(m, t0 + .75, .04, 2, p));
  tone(mtof(36), t0 + .75, 1.8, .05, 'sine', out);
}
// Shut down: the chime plays and the screen fades to black; resolves with the black overlay still up
function dropTmpChat() {
  if (!S.tmpChat && !(S.logs.session || []).length) return;
  S.tmpChat = null; S.logs.session = [];
  if (typeof yapCh !== 'undefined' && yapCh === 'session') { yapCh = 'boss'; if (VIEWS.yap) setViewCh('yap', 'boss'); }
  renderBuddies(); renderIcons();
}
function powerDown() {
  if (!S.session) dropTmpChat();
  sfxShutdown();
  const bo = document.createElement('div'); bo.id = 'blackout'; bo.className = 'fadein'; document.body.appendChild(bo);
  return wait(REDUCED ? 250 : 2100).then(() => bo);
}
/* notification bell: one soft two-note glass "ding" (G5 → C6), shared by every app's popup.
   Throttled, so a toast that comes with a chime (or several toasts at once) rings once. */
let notifyAt = 0;
function sfxNotify() {
  const ctx = AU.ctx; if (!ctx || !AU.on) return;
  const now = ctx.currentTime; if (now - notifyAt < .25) return; notifyAt = now;
  const out = ctx.createGain(); out.gain.value = 1; out.connect(AU.master); const send = ctx.createGain(); send.gain.value = .35; out.connect(send); send.connect(auVerb());
  [[79, 0, .07], [84, .11, .06]].forEach(([m, dt, vol]) => {
    const t = now + .01 + dt, f = mtof(m), c = ctx.createOscillator(), md = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
    c.frequency.value = f; md.frequency.value = f * 2; mg.gain.setValueAtTime(f * .9, t); mg.gain.exponentialRampToValueAtTime(f * .02, t + .4);
    md.connect(mg); mg.connect(c.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + .9);
    c.connect(g); g.connect(out); c.start(t); md.start(t); c.stop(t + 1); md.stop(t + 1);
    tone(f * 2, t, .35, vol * .12, 'sine', out);   // a faint octave shimmer
  });
}
function noiseHit(t, dur, hp, vol, dest, lowpass) {
  const ctx = AU.ctx; if (!ctx) return; t = t || ctx.currentTime;
  const len = Math.ceil(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = ctx.createBufferSource(); s.buffer = buf; const f = ctx.createBiquadFilter(); f.type = lowpass ? 'lowpass' : 'highpass'; f.frequency.value = hp;
  const g = ctx.createGain(); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(dest || AU.master); s.start(t);
}
const SFX = {
  click() { noiseHit(0, .016, 2500, .22); },
  tick() { noiseHit(0, .007, 4500, .07); },
  pop() { if (!AU.ctx) return; const t = AU.ctx.currentTime; tone(880, t, .09, .08, 'square'); tone(1320, t + .04, .1, .06, 'square'); },
  chime() { sfxNotify(); },   // v156: every notification uses the same soft bell
  mail() { if (!AU.ctx) return; const t = AU.ctx.currentTime;[1318, 1046, 1568].forEach((f, i) => tone(f, t + i * .1, .4, .08, 'triangle')); },
  item() { if (!AU.ctx) return; const t = AU.ctx.currentTime;[784, 988, 1175, 1568].forEach((f, i) => tone(f, t + i * .07, .35, .09, 'square')); },
  buzz() { if (!AU.ctx) return; tone(130, 0, .22, .14, 'sawtooth'); },
  error() { if (!AU.ctx) return; const t = AU.ctx.currentTime; tone(660, t, .11, .11, 'square'); tone(440, t + .12, .22, .11, 'square'); },   // the OS 'nope' (Easter eggs in the creator)
  glitch(len = .4) { if (!AU.ctx) return; noiseHit(0, len, 300, .3); tone(60 + Math.random() * 400, 0, len, .1, 'square'); },
  step(i = 0) { if (!AU.ctx) return; tone(523 * Math.pow(2, (i % 12) / 12), 0, .06, .045, 'triangle'); },
  link() { if (!AU.ctx) return; const t = AU.ctx.currentTime; tone(1046, t, .15, .09, 'triangle'); tone(1568, t + .06, .2, .08, 'triangle'); },
  win() { if (!AU.ctx) return; const t = AU.ctx.currentTime;[523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, t + i * .08, .6, .09, 'triangle')); },
  shatter() { if (!AU.ctx) return; noiseHit(0, .6, 1200, .3); const t = AU.ctx.currentTime;[1568, 1175, 880, 587].forEach((f, i) => tone(f, t + i * .07, .3, .08, 'square')); },
  rumble() { if (!AU.ctx) return; noiseHit(0, 1.6, 160, .9, null, true); tone(38, 0, 1.5, .35, 'sine'); tone(52, 0, 1.2, .2, 'sine'); },
  vibrate() { },   // apps that shake for a notification make no sound (v147: the shake is enough)
  rewind() { if (!AU.ctx) return; const t = AU.ctx.currentTime; for (let i = 0; i < 8; i++) tone(1600 - i * 150, t + i * .04, .05, .06, 'square'); },
  // a CRT power surge: a thump, a falling whine and static
  overload() { if (!AU.ctx) return; const t = AU.ctx.currentTime; noiseHit(0, .9, 900, .5); tone(55, t, .6, .4, 'sine'); for (let i = 0; i < 10; i++) tone(2400 - i * 210, t + i * .05, .06, .07, 'sawtooth'); tone(30, t + .1, 1, .3, 'square'); },
  bump() { if (!AU.ctx) return; tone(90, 0, .08, .12, 'square'); noiseHit(0, .03, 800, .1); },
  gate() { if (!AU.ctx) return; const t = AU.ctx.currentTime; noiseHit(0, 1.2, 220, .5, null, true); [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, t + .3 + i * .12, .7, .09, 'triangle')); },
  key() { if (!AU.ctx) return; const t = AU.ctx.currentTime; [1568, 2093, 2637].forEach((f, i) => tone(f, t + i * .06, .3, .07, 'triangle')); },
  shot() { if (!AU.ctx) return; noiseHit(0, .14, 600, .35); tone(140, 0, .1, .14, 'square'); },   // lab: the gun box
  card() { if (!AU.ctx) return; noiseHit(0, .05, 3000, .16); },   // lab: a blackjack card drawn
};

/* ---------------- atmosphere ---------------- */
(function noiseLoop() {
  const c = $('#noise'), x = c.getContext('2d'), img = x.createImageData(160, 100); let last = 0;
  const frame = ts => {
    requestAnimationFrame(frame); if (ts - last < 80) return; last = ts;
    const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--noise')) || 0; if (v < .01) return;
    for (let i = 0; i < img.data.length; i += 4) { const n = 130 + Math.random() * 125 | 0; img.data[i] = n; img.data[i + 1] = n * .86; img.data[i + 2] = n; img.data[i + 3] = 255; }
    x.putImageData(img, 0, 0);
  };
  requestAnimationFrame(frame);
})();
function applyAtmos() {
  document.documentElement.style.setProperty('--noise', (layersTotal() * .01 + S.quakes * .015).toFixed(3));
  document.documentElement.style.setProperty('--desat', (ORDER.filter(k => S.g[k].gone).length * .1).toFixed(3));
  const dk = $('#desktop'); if (dk) dk.classList.toggle('night', S.phase === 'night');
  drawCracks(); setDegrade();
}
function glitch(level = 'soft') {
  const app = $('#app'); const cls = level === 'hard' ? 'glitch-hard' : 'glitch-soft';
  app.classList.remove('glitch-soft', 'glitch-hard'); void app.offsetWidth; app.classList.add(cls);
  SFX.glitch(level === 'hard' ? 1 : .25); setTimeout(() => app.classList.remove(cls), level === 'hard' ? 1450 : 520);
}
function drawCracks() {
  const svg = $('#cracks'); if (!svg) return;
  if (+svg.dataset.n === S.quakes) return; svg.dataset.n = S.quakes;
  let rnd = 7; const R = () => (rnd = (rnd * 9301 + 49297) % 233280) / 233280;
  let out = '';
  for (let q = 0; q < S.quakes; q++) {
    let x = 20 + R() * 60, y = R() < .5 ? 0 : 100, pts = [[x, y]];
    for (let i = 0; i < 7; i++) { x += (R() - .5) * 12; y += (y > 50 ? -1 : 1) * (4 + R() * 7); pts.push([x, y]); }
    out += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="rgba(107,74,158,.45)" stroke-width=".35" vector-effect="non-scaling-stroke" style="stroke-width:2px"/>`;
  }
  svg.innerHTML = out;
}

/* ---------------- pixel icons ---------------- */
const ICONS = {
  news: '<rect x="4" y="5" width="22" height="22" rx="2" fill="#fbf6ea" stroke="#3a2d4a" stroke-width="2"/><rect x="7" y="8" width="16" height="4" fill="#3a2d4a"/><rect x="7" y="14" width="7" height="6" fill="#ff8cc6"/><path d="M16 15h7M16 18h7M7 23h16" stroke="#3a2d4a" stroke-width="1.6"/><rect x="24" y="9" width="4" height="16" rx="1" fill="#e6dccb" stroke="#3a2d4a" stroke-width="1.5"/>',
  pixie: '<path d="M6 10q6-6 9 4q-7 4-9-4zM26 10q-6-6-9 4q7 4 9-4z" fill="#bfeaff" stroke="#6ab7d8" stroke-width="1.2"/><circle cx="16" cy="11" r="4" fill="#ffe2cf"/><path d="M12 10q4-6 8 0" fill="#ff9ccf"/><path d="M12 16h8l2 9H10z" fill="#ff9ccf"/><path d="M22 14l4-6" stroke="#c69cff" stroke-width="1.6"/><path d="M26 6l1 2 2 .5-2 .7-1 2-.6-2-2-.6 2-.6z" fill="#fff17a"/>',
  folder: '<rect x="3" y="8" width="11" height="4" fill="#ff8cc6"/><rect x="3" y="11" width="26" height="16" fill="#ffb3d9"/><rect x="3" y="11" width="26" height="2" fill="#ffe3f1"/>',
  folderlock: '<rect x="3" y="8" width="11" height="4" fill="#b693ef"/><rect x="3" y="11" width="26" height="16" fill="#d8c6f4"/><rect x="18" y="15" width="10" height="9" fill="#e2458f"/><rect x="20" y="12" width="6" height="4" fill="none" stroke="#e2458f" stroke-width="2"/>',
  chat: '<rect x="2" y="5" width="19" height="13" fill="#8fdcf7"/><rect x="5" y="18" width="4" height="4" fill="#8fdcf7"/><rect x="5" y="9" width="12" height="2" fill="#6b4a9e"/><rect x="5" y="13" width="8" height="2" fill="#6b4a9e"/><rect x="12" y="13" width="18" height="12" fill="#ff8cc6"/><rect x="23" y="25" width="4" height="4" fill="#ff8cc6"/><rect x="15" y="17" width="11" height="2" fill="#fff"/>',
  mail: '<rect x="3" y="7" width="26" height="18" fill="#fff"/><path d="M3 7l13 10L29 7" fill="#ffd3ea" stroke="#e2458f" stroke-width="2"/><rect x="21" y="3" width="8" height="8" fill="#ff5fa8"/><rect x="24" y="5" width="2" height="4" fill="#fff"/>',
  lockdoc: '<rect x="6" y="3" width="16" height="26" fill="#fff"/><rect x="9" y="8" width="10" height="2" fill="#b9a3dc"/><rect x="9" y="12" width="8" height="2" fill="#b9a3dc"/><rect x="16" y="17" width="12" height="11" fill="#e2458f"/><rect x="19" y="13" width="6" height="6" fill="none" stroke="#e2458f" stroke-width="2"/><rect x="21" y="21" width="2" height="3" fill="#fff"/>',
  flower: '<path d="M16 18v11" stroke="#5fcf86" stroke-width="3"/><circle cx="16" cy="8" r="5" fill="#ffb3d9"/><circle cx="9" cy="13" r="5" fill="#d8c6f4"/><circle cx="23" cy="13" r="5" fill="#d8c6f4"/><circle cx="12" cy="19" r="4" fill="#ffb3d9"/><circle cx="20" cy="19" r="4" fill="#ffb3d9"/><circle cx="16" cy="14" r="4" fill="#ffd86e"/>',
  dice: '<path d="M16 2l12 7v14l-12 7-12-7V9z" fill="#8fdcf7"/><path d="M16 2v28M4 9l12 7 12-7" stroke="#6b4a9e" stroke-width="1.5" fill="none"/><rect x="9" y="14" width="3" height="3" fill="#fff"/><rect x="21" y="18" width="3" height="3" fill="#fff"/>',
  wrench: '<path d="M21 3a7 7 0 0 0-6 9L4 23a3 3 0 0 0 5 5l11-11a7 7 0 0 0 9-6l-4 3-4-1-1-4z" fill="#d8c6f4"/><path d="M6 24l1 1" stroke="#6b4a9e" stroke-width="2"/><rect x="22" y="5" width="3" height="3" fill="#ff8cc6"/>',
  brain: '<rect x="5" y="6" width="22" height="18" rx="7" fill="#ffb3d9"/><path d="M16 7v16M10 11q3 2 0 5M22 11q-3 2 0 5M9 19q4-1 6 2M23 19q-4-1-6 2" stroke="#e2458f" stroke-width="2" fill="none"/><rect x="12" y="25" width="8" height="4" fill="#b693ef"/>',
  box: '<rect x="4" y="12" width="24" height="16" fill="#d8c6f4"/><rect x="2" y="8" width="28" height="6" fill="#b693ef"/><rect x="14" y="8" width="4" height="20" fill="#ff8cc6"/><path d="M16 8q-6-7-8-2t8 2q6-7 8-2t-8 2" fill="#ff8cc6"/>',
  conv: '<rect x="3" y="4" width="26" height="24" fill="#fff"/><rect x="6" y="7" width="20" height="6" fill="#8fdcf7"/><path d="M8 18h14l-3-3M24 23H10l3 3" stroke="#e2458f" stroke-width="2" fill="none"/>',
  atlas: '<circle cx="16" cy="16" r="12" fill="#8fdcf7"/><path d="M9 9q4 3 2 7t3 7M20 6q-2 5 3 7t2 8" fill="#7be3a4"/><rect x="15" y="4" width="2" height="24" fill="#ffffff" opacity=".6"/>',
  gallery: '<rect x="2" y="6" width="28" height="20" fill="#ffd86e"/><rect x="5" y="9" width="22" height="14" fill="#fff"/><path d="M7 21l6-6 4 4 3-3 5 5z" fill="#ff8cc6"/><circle cx="21" cy="13" r="2" fill="#8fdcf7"/>',
  cam: '<rect x="4" y="9" width="24" height="17" rx="3" fill="#ff9ccc"/><rect x="10" y="6" width="8" height="4" fill="#ff9ccc"/><circle cx="16" cy="17" r="6" fill="#3a2a5a"/><circle cx="16" cy="17" r="3.5" fill="#8ff4ff"/><circle cx="14.5" cy="15.5" r="1.2" fill="#fff"/><rect x="22" y="11" width="3" height="2" fill="#fff"/>',
  wall: '<rect x="4" y="6" width="24" height="18" fill="#ff8ad8"/><rect x="4" y="16" width="24" height="8" fill="#6a4ad6"/><circle cx="16" cy="15" r="5" fill="#ffd86e"/><rect x="4" y="18" width="24" height="1" fill="#8ff4ff"/><rect x="4" y="21" width="24" height="1" fill="#8ff4ff"/><rect x="14" y="24" width="4" height="4" fill="#d8c6f4"/>',
  pinkdoc: '<rect x="7" y="3" width="15" height="26" fill="#ffd6ea"/><rect x="22" y="9" width="4" height="20" fill="#ffd6ea"/><rect x="10" y="12" width="12" height="2" fill="#ff5fa8"/><rect x="10" y="16" width="13" height="2" fill="#ff5fa8"/><rect x="10" y="20" width="9" height="2" fill="#ff5fa8"/><path d="M19 22c0-2 3-2 3 0 0-2 3-2 3 0 0 2-3 4-3 4s-3-2-3-4z" fill="#ff3d8f"/>',
  doc: '<rect x="7" y="3" width="15" height="26" fill="#fff"/><rect x="22" y="9" width="4" height="20" fill="#fff"/><rect x="10" y="12" width="12" height="2" fill="#b9a3dc"/><rect x="10" y="16" width="13" height="2" fill="#b9a3dc"/><rect x="10" y="20" width="9" height="2" fill="#b9a3dc"/>',
  id: '<rect x="3" y="7" width="26" height="19" rx="3" fill="#fff3fa" stroke="#4a2d6e" stroke-width="2"/><circle cx="11" cy="15" r="3.5" fill="#ff8cc6"/><rect x="6" y="20" width="10" height="3" rx="1.5" fill="#ff8cc6"/><rect x="18" y="12" width="8" height="2" fill="#4a2d6e"/><rect x="18" y="16" width="8" height="2" fill="#b693ef"/><rect x="18" y="20" width="6" height="2" fill="#b693ef"/>',
  journal: '<rect x="6" y="3" width="20" height="26" fill="#c7a17a"/><rect x="9" y="3" width="2" height="26" fill="#8a5a3a"/><rect x="14" y="10" width="9" height="2" fill="#fff4e0"/><rect x="14" y="14" width="7" height="2" fill="#fff4e0"/><path d="M20 22l3 3 3-3" fill="#ff5fa8"/>',
  img: '<rect x="3" y="6" width="26" height="20" fill="#ffd86e"/><rect x="5" y="8" width="22" height="16" fill="#d8c6f4"/><rect x="19" y="10" width="4" height="4" fill="#fff"/><path d="M5 24l7-8 5 5 3-3 7 6z" fill="#ff8cc6"/>',
  exe: '<rect x="3" y="5" width="26" height="22" fill="#f5eeff"/><rect x="3" y="5" width="26" height="5" fill="#ff8cc6"/><rect x="7" y="14" width="18" height="2" fill="#e2458f"/><rect x="7" y="19" width="12" height="2" fill="#b9a3dc"/>',
  trash: '<rect x="7" y="8" width="18" height="3" fill="#d8c6f4"/><rect x="13" y="5" width="6" height="3" fill="#d8c6f4"/><path d="M8 11h16l-2 17H10z" fill="#f5eeff"/><rect x="12" y="14" width="2" height="11" fill="#b9a3dc"/><rect x="18" y="14" width="2" height="11" fill="#b9a3dc"/>',
  lock: '<rect x="3" y="9" width="26" height="15" fill="#b9a3dc"/><rect x="12" y="13" width="9" height="9" fill="#e2458f"/><rect x="14" y="9" width="5" height="5" fill="none" stroke="#e2458f" stroke-width="2"/>',
  drive: '<rect x="3" y="9" width="26" height="15" fill="#f5eeff"/><rect x="3" y="21" width="26" height="3" fill="#b9a3dc"/><rect x="6" y="13" width="9" height="2" fill="#6b4a9e"/><rect x="23" y="13" width="3" height="3" fill="#ff8cc6"/>',
  puzzle: '<rect x="2" y="2" width="28" height="28" fill="#fff"/><circle cx="8" cy="8" r="4" fill="#ff5fa8"/><circle cx="24" cy="24" r="4" fill="#ff5fa8"/><path d="M8 8h8v16h8" stroke="#ff5fa8" stroke-width="3" fill="none"/><circle cx="24" cy="8" r="4" fill="#3fb6e0"/><circle cx="8" cy="24" r="4" fill="#ffbf3a"/>',
  feed: '<rect x="2" y="5" width="28" height="20" fill="#f5eeff"/><rect x="4" y="7" width="24" height="16" fill="#ffd3ea"/><rect x="10" y="9" width="12" height="9" fill="#fff"/><rect x="10" y="9" width="12" height="2" fill="#ff8cc6"/><circle cx="26" cy="9" r="2" fill="#ff4d7a"/>',
  soul: '<circle cx="16" cy="16" r="12" fill="#ff8cc6"/><path d="M16 4a12 12 0 0 0 0 24a6 6 0 0 1 0-12a6 6 0 0 0 0-12z" fill="#8fdcf7"/><circle cx="16" cy="10" r="2" fill="#ff8cc6"/><circle cx="16" cy="22" r="2" fill="#8fdcf7"/>',
  tmp: '<rect x="6" y="3" width="20" height="26" fill="#fff"/><rect x="6" y="3" width="20" height="6" fill="#ff8cc6"/><path d="M10 14h12M10 18h9M10 22h11" stroke="#e2458f" stroke-width="2" stroke-dasharray="2 2"/>',
  charm: '<path d="M16 28L5 17Q1 12 5 8T16 9Q22 4 27 8T27 17Z" fill="#ff8cc6"/><rect x="10" y="10" width="4" height="3" fill="#fff"/><rect x="15" y="2" width="2" height="6" fill="#ffd86e"/>',
  repeat: '<rect x="4" y="6" width="24" height="20" rx="2" fill="#fff8fc" stroke="#6b4a9e" stroke-width="1.5"/><path d="M7 11h18M7 14h18M7 17h18M7 20h18" stroke="#cdb6ec" stroke-width="1"/><rect x="9" y="10" width="2" height="12" fill="#6b4a9e"/><rect x="12" y="10" width="1" height="12" fill="#6b4a9e"/><circle cx="15.5" cy="14.5" r="1.2" fill="#ff5fa8"/><circle cx="15.5" cy="17.5" r="1.2" fill="#ff5fa8"/><ellipse cx="21" cy="18" rx="2" ry="1.5" fill="#6b4a9e"/><rect x="22.5" y="11" width="1" height="7" fill="#6b4a9e"/>',
  chessclock: '<rect x="3" y="11" width="26" height="15" rx="2" fill="#6b4a9e"/><circle cx="10" cy="18.5" r="5" fill="#fff8fc"/><circle cx="22" cy="18.5" r="5" fill="#fff8fc"/><path d="M10 18.5V15M10 18.5l2 1.5M22 18.5V15.5M22 18.5l-2.5 1" stroke="#4a2d6e" stroke-width="1.4"/><rect x="7" y="7" width="6" height="4" fill="#ff4d5e"/><rect x="19" y="9" width="6" height="2" fill="#cdb6ec"/>',
  loaded: '<path d="M16 2l12 7v14l-12 7-12-7V9z" fill="#b48cff"/><path d="M16 2l12 7-12 7L4 9z" fill="#d8c6f4"/><path d="M16 16v14" stroke="#6b4a9e" stroke-width="1.2"/><text x="16" y="12" font-size="7" font-family="monospace" font-weight="bold" text-anchor="middle" fill="#4a2d6e">20</text><circle cx="22" cy="21" r="2.2" fill="#ff4d5e"/>',
  compass: '<circle cx="16" cy="16" r="12" fill="#c9b27a" stroke="#6b5a33" stroke-width="2"/><circle cx="16" cy="16" r="9" fill="#fff8e8"/><path d="M16 8l3 8-3 8-3-8z" fill="#ff4d5e"/><path d="M16 16l3 0-3 8-3-8z" fill="#4a2d6e"/><circle cx="16" cy="16" r="1.5" fill="#6b5a33"/>',
  hourglass: '<rect x="7" y="3" width="18" height="3" fill="#b693ef"/><rect x="7" y="26" width="18" height="3" fill="#b693ef"/><path d="M9 6h14l-6 10 6 10H9l6-10z" fill="#f5eeff"/><path d="M12 22h8l-4-5z" fill="#ffd86e"/>',
  thread: '<rect x="9" y="6" width="14" height="20" fill="#ff5fa8"/><rect x="7" y="4" width="18" height="3" fill="#c7a17a"/><rect x="7" y="25" width="18" height="3" fill="#c7a17a"/><path d="M9 10h14M9 14h14M9 18h14M9 22h14" stroke="#e2458f" stroke-width="1"/><path d="M23 16q6 2 3 8" stroke="#ff5fa8" stroke-width="2" fill="none"/>',
  note: '<rect x="6" y="4" width="20" height="24" rx="10" fill="#c9d6f2"/><rect x="8" y="7" width="16" height="9" fill="#3a2a6e"/><rect x="10" y="12" width="2" height="3" fill="#ff8cc6"/><rect x="13" y="10" width="2" height="5" fill="#8fdcf7"/><rect x="16" y="9" width="2" height="6" fill="#ff8cc6"/><rect x="19" y="11" width="2" height="4" fill="#8fdcf7"/><circle cx="16" cy="22" r="3" fill="#ff5fa8"/>',
  tarot: '<rect x="8" y="3" width="16" height="26" fill="#2a1a33"/><rect x="10" y="5" width="12" height="22" fill="none" stroke="#ffd86e" stroke-width="1.5"/><circle cx="16" cy="13" r="3" fill="#ffd86e"/><path d="M16 18l2 4h-4z" fill="#a46bff"/>',
  tag: '<rect x="8" y="6" width="16" height="22" rx="4" fill="#d8d8d8"/><circle cx="16" cy="10" r="2" fill="#666"/><rect x="11" y="15" width="10" height="2" fill="#666"/><rect x="11" y="19" width="8" height="2" fill="#666"/><path d="M16 6V2" stroke="#999" stroke-width="1.5"/>',
  queen: '<path d="M8 26h16l-2-12 4-6-6 4-4-7-4 7-6-4 4 6z" fill="#f5eeff"/><rect x="7" y="26" width="18" height="3" fill="#b693ef"/><circle cx="16" cy="4" r="2" fill="#ff8cc6"/>',
};
// artist icons (src/art/icons/*.png, embedded by build.py) win over the code-drawn ones; the old SVG stays in ICONS
const ICON_ART = __ICON_ART__;
const icon = n => ICON_ART[n] ? `<img class="ic-art" src="${ICON_ART[n]}" alt="" aria-hidden="true" draggable="false">` : `<svg viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">${ICONS[n] || ICONS.doc}</svg>`;
const LOCK_SVG = '<svg viewBox="0 0 12 14" aria-hidden="true"><rect x="1" y="6" width="10" height="8" fill="currentColor"/><rect x="3" y="1" width="6" height="7" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

/* =========================================================
   PLAYER AVATAR
   ========================================================= */
// one palette for hair, eyes and clothes: every colour is available everywhere
const PALETTE = [['Ink', '#2a1a33'], ['Charcoal', '#4a4458'], ['Cocoa', '#7a3b2e'], ['Chestnut', '#a0522d'], ['Honey', '#e3b35c'], ['Blonde', '#f3dc8a'], ['Peach', '#ffb38a'], ['Sakura', '#f4a2c8'], ['Rose', '#ff5fa8'], ['Red', '#d0303c'], ['Wine', '#7a1f3d'], ['Violet', '#6a4ad6'], ['Lilac', '#b693ef'], ['Sky', '#8fb8ff'], ['Ocean', '#3a7bd5'], ['Teal', '#2fa3a0'], ['Mint', '#5fcf96'], ['Forest', '#2f7a4a'], ['Silver', '#c9c6d4'], ['Snow', '#f4f0f8']];
const HAIRC = PALETTE, EYEC = PALETTE;
const SKIN = [['Porcelain', '#fff0e8'], ['Light', '#ffe4d6'], ['Warm', '#f2c4a0'], ['Tan', '#d9a07a'], ['Deep', '#b9805c'], ['Dark', '#7d5038']];
// hair: 0 short · 1 messy · 2 long · 3 ponytail · 4 drill curls · 5 long + side locks · 6 twin tails · 7 bob · 8 space buns · 9 side braid
const HAIRS = ['Short', 'Messy', 'Long', 'Ponytail', 'Drill curls', 'Side locks', 'Twin tails', 'Bob', 'Space buns', 'Side braid'];
const OUTFITS = [['Hoodie', 7], ['Cardigan', 12], ['Shirt & tie', 19], ['Sweater', 13], ['Sailor uniform', 19], ['Lab coat', 13], ['Turtleneck', 1], ['Strap dress', 11], ['Zip jacket', 10]];   // [name, default colour]
const ACCS = ['None', 'Glasses', 'Bandage', 'Hairclip', 'Headphones', 'Choker', 'Cat ears', 'Ribbon bow', 'Star earrings'];
const ACC_KEY = [null, 'glasses', 'bandage', 'hairclip', 'headphones', 'choker', 'catears', 'bow', 'earrings'];
const shade = h => { const n = parseInt(h.slice(1), 16), f = .72; return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * f).toString(16).padStart(2, '0')).join(''); };
function drawFace(R, ln, ec, mo, emo, blink) {
  const eye = x0 => { R(ln, x0, 14, 3, 1); R(ec, x0, 15, 3, 2); R('#fff', x0, 15, 1, 1); };
  const shut = x0 => R(ln, x0, 16, 3, 1);
  const blush = n => { R('#ff9cc4', 11, 18, n, 1); R('#ff9cc4', 21 - n, 18, n, 1); };
  switch (emo) {
    case 'happy': [12, 17].forEach(x0 => { R(ln, x0, 16, 1, 1); R(ln, x0 + 1, 15, 1, 1); R(ln, x0 + 2, 16, 1, 1); }); R(mo, 14, 19, 1, 1); R(mo, 15, 20, 2, 1); R(mo, 17, 19, 1, 1); blush(3); break;
    case 'sad': [12, 17].forEach(x0 => { R(ln, x0, 15, 3, 1); R(ec, x0, 16, 3, 1); }); R(ln, 12, 13, 1, 1); R(ln, 19, 13, 1, 1); R('#8fdcf7', 12, 17, 1, 2); R(mo, 15, 19, 2, 1); R(mo, 14, 20, 1, 1); R(mo, 17, 20, 1, 1); blush(2); break;
    case 'surprised': [12, 17].forEach(x0 => { R(ln, x0, 13, 3, 1); R(ec, x0, 14, 3, 3); R('#fff', x0, 14, 1, 1); }); R(mo, 15, 19, 2, 2); blush(2); break;
    case 'angry': R(ln, 12, 13, 2, 1); R(ln, 14, 14, 1, 1); R(ln, 18, 13, 2, 1); R(ln, 17, 14, 1, 1); R(ec, 12, 15, 3, 1); R(ec, 17, 15, 3, 1); R(ln, 12, 16, 3, 1); R(ln, 17, 16, 3, 1); R(mo, 14, 20, 4, 1); R('#ff4d7a', 20, 9, 2, 1); R('#ff4d7a', 20, 8, 1, 3); break;
    case 'pain': R(ln, 12, 14, 1, 1); R(ln, 13, 15, 1, 1); R(ln, 14, 16, 1, 1); R(ln, 13, 16, 1, 1); R(ln, 19, 14, 1, 1); R(ln, 18, 15, 1, 1); R(ln, 17, 16, 1, 1); R(ln, 18, 16, 1, 1); R(ln, 14, 19, 4, 2); R('#fff', 14, 19, 4, 1); R('#8fdcf7', 21, 11, 1, 2); R('#8fdcf7', 10, 12, 1, 1); blush(2); break;
    case 'wince': shut(12); R(ln, 17, 14, 3, 1); R(ec, 17, 15, 3, 1); R(ln, 17, 16, 3, 1); R(mo, 14, 19, 2, 1); R(mo, 16, 20, 2, 1); R('#8fdcf7', 21, 12, 1, 1); blush(2); break;
    case 'shy': [12, 17].forEach(x0 => { R(ln, x0, 15, 3, 1); R(ec, x0 + 1, 16, 2, 1); }); R(mo, 15, 20, 2, 1); blush(4); break;
    default: if (blink) { shut(12); shut(17); } else { eye(12); eye(17); } R(mo, 15, 19, 2, 1); blush(2);
  }
}
function drawAvatar(cv, p, blink, emo = 'neutral') {
  if (p && p.v2) p = av2ToV1(p);   // an early creator-v2 test save: draw it in the original style
  const x = cv.getContext('2d'); x.clearRect(0, 0, 32, 32);
  const R = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  const hc = p.hcol || HAIRC[p.hc][1], sk = p.scol || SKIN[p.skin][1], ec = p.ecol || EYEC[p.eye][1], oc = p.ocol || PALETTE[p.oc ?? OUTFITS[p.outfit][1]][1], ln = '#4a2d6e', mo = '#c2507a', dk = shade(hc);
  const ex = p.extra || [], has = k => ex.includes(k) || ACC_KEY[p.acc] === k;
  // hair behind the head
  if (p.hair === 6) { R(hc, 3, 9, 5, 14); R(hc, 24, 9, 5, 14); R(dk, 4, 20, 3, 3); R(dk, 25, 20, 3, 3); R('#ff5fa8', 6, 9, 2, 2); R('#ff5fa8', 24, 9, 2, 2); }
  if (p.hair === 7) { R(hc, 8, 10, 16, 11); R(dk, 8, 20, 16, 1); }
  if (p.hair === 8) { R(hc, 6, 3, 6, 6); R(hc, 20, 3, 6, 6); R(dk, 7, 7, 4, 1); R(dk, 21, 7, 4, 1); }
  if (p.hair === 9) { R(hc, 21, 12, 3, 5); for (let i = 0; i < 4; i++) { R(hc, 22 + (i % 2), 17 + i * 3, 3, 3); R(dk, 22 + (i % 2), 19 + i * 3, 3, 1); } R('#ff8cc6', 22, 29, 3, 1); }
  if (p.hair === 2 || p.hair === 5) R(hc, 8, 10, 16, 17);
  if (p.hair === 5) { R(hc, 6, 14, 3, 13); R(hc, 23, 14, 3, 13); R(dk, 7, 20, 1, 6); R(dk, 24, 18, 1, 7); }
  if (p.hair === 3) { R(hc, 22, 8, 4, 12); R(hc, 23, 19, 3, 4); R('#ff8cc6', 22, 9, 2, 2); }
  if (p.hair === 4) for (let i = 0; i < 5; i++) { const y = 11 + i * 3, o = i % 2; R(hc, 4 + o, y, 5, 3); R(hc, 23 - o, y, 5, 3); R(dk, 4 + o, y + 2, 5, 1); R(dk, 23 - o, y + 2, 5, 1); }
  R(sk, 14, 21, 4, 4);
  R(oc, 7, 25, 18, 7); R(oc, 9, 24, 14, 1);
  if (p.odet === 'blouse') { R('#fff', 9, 24, 6, 2); R('#fff', 17, 24, 6, 2); R(shade(oc), 7, 30, 18, 1); R('#2a1a33', 13, 25, 6, 2); R('#2a1a33', 15, 27, 1, 4); R('#2a1a33', 16, 27, 1, 3); }
  else if (p.odet === 'hoodie') { R(shade(oc), 9, 24, 14, 2); R('#fff', 13, 26, 1, 3); R('#fff', 18, 26, 1, 3); R('#ffd3ea', 11, 29, 10, 2); }
  else {
    if (p.outfit === 0) { R('#fff', 13, 25, 1, 4); R('#fff', 18, 25, 1, 4); R('#e2458f', 10, 29, 12, 1); }
    if (p.outfit === 1) { R('#fff', 14, 24, 4, 8); R('#e9dcfb', 13, 25, 1, 7); R('#e9dcfb', 18, 25, 1, 7); }
    if (p.outfit === 2) { R('#ff5fa8', 15, 25, 2, 6); R('#e2458f', 15, 25, 2, 1); R('#d8c6f4', 7, 31, 18, 1); }
    if (p.outfit === 3) { R(shade(oc), 7, 28, 18, 2); R(sk, 14, 24, 4, 1); }
    if (p.outfit === 4) { R('#fff', 8, 24, 16, 3); R('#2a3a7a', 8, 26, 16, 1); R('#d0303c', 14, 27, 4, 2); R('#d0303c', 15, 29, 2, 2); }
    if (p.outfit === 5) { R('#f4f4f8', 7, 25, 6, 7); R('#f4f4f8', 19, 25, 6, 7); R('#d8d8e4', 12, 25, 1, 7); R('#d8d8e4', 19, 25, 1, 7); R('#8fb8ff', 9, 29, 2, 2); }
    if (p.outfit === 6) { R(oc, 12, 21, 8, 3); R(shade(oc), 12, 23, 8, 1); R(shade(oc), 9, 28, 1, 4); R(shade(oc), 22, 28, 1, 4); }
    if (p.outfit === 7) { R(sk, 7, 24, 18, 2); R(sk, 9, 26, 3, 1); R(sk, 20, 26, 3, 1); R(shade(oc), 11, 24, 1, 3); R(shade(oc), 20, 24, 1, 3); R(shade(oc), 7, 30, 18, 1); }
    if (p.outfit === 8) { R(shade(oc), 7, 25, 3, 7); R(shade(oc), 22, 25, 3, 7); R('#d8d8e4', 16, 25, 1, 7); R('#fff', 13, 24, 6, 1); }
  }
  if (has('choker')) { R('#2a1a33', 13, 22, 6, 1); R('#ff8cc6', 15, 23, 2, 1); }
  R(sk, 10, 10, 12, 11); R(sk, 11, 21, 10, 1); R(sk, 9, 14, 1, 3); R(sk, 22, 14, 1, 3);
  R(hc, 9, 7, 14, 5); R(hc, 10, 6, 12, 1); R(hc, 9, 11, 2, 5); R(hc, 21, 11, 2, 5);
  if (p.hair === 4) { R(hc, 10, 11, 12, 2); R(dk, 10, 12, 12, 1); R(sk, 13, 12, 1, 1); R(sk, 18, 12, 1, 1); }
  else { R(hc, 11, 12, 3, 1); R(hc, 14, 12, 3, 2); R(hc, 18, 12, 3, 1); }
  if (p.hair === 1) { R(hc, 10, 5, 2, 1); R(hc, 14, 4, 2, 2); R(hc, 19, 5, 2, 1); R(hc, 22, 8, 2, 2); R(hc, 8, 9, 1, 2); }
  if (p.hair === 2) { R(hc, 8, 11, 2, 15); R(hc, 22, 11, 2, 15); }
  if (p.hair === 5) { R(hc, 8, 11, 2, 15); R(hc, 22, 11, 2, 15); R(dk, 15, 7, 1, 4); }
  drawFace(R, ln, ec, mo, emo, blink);
  if (p.acc === 1 || has('glasses')) { R(ln, 11, 13, 5, 1); R(ln, 11, 17, 5, 1); R(ln, 11, 13, 1, 5); R(ln, 15, 13, 1, 5); R(ln, 16, 13, 5, 1); R(ln, 16, 17, 5, 1); R(ln, 20, 13, 1, 5); R('rgba(255,255,255,.55)', 12, 14, 1, 1); R('rgba(255,255,255,.55)', 17, 14, 1, 1); }
  if (p.acc === 2) { R('#fff', 18, 18, 3, 2); R('#ffb3c7', 19, 18, 1, 2); }
  if (p.acc === 3) { R('#ffd86e', 18, 8, 3, 1); R('#ffd86e', 19, 7, 1, 3); }
  if (has('catears')) { R(hc, 9, 3, 4, 4); R(hc, 19, 3, 4, 4); R(hc, 10, 2, 2, 1); R(hc, 20, 2, 2, 1); R('#ffb3d9', 10, 4, 2, 2); R('#ffb3d9', 20, 4, 2, 2); }
  if (has('bow')) { R('#ff5fa8', 11, 4, 4, 3); R('#ff5fa8', 17, 4, 4, 3); R('#e2458f', 15, 5, 2, 2); }
  if (has('earrings')) { R('#ffd86e', 8, 17, 1, 1); R('#ffd86e', 7, 18, 3, 1); R('#ffd86e', 8, 19, 1, 1); R('#ffd86e', 23, 17, 1, 1); R('#ffd86e', 22, 18, 3, 1); R('#ffd86e', 23, 19, 1, 1); }
  if (has('headphones')) { R('#2a1a33', 9, 5, 14, 1); R('#2a1a33', 9, 2, 3, 3); R('#2a1a33', 20, 2, 3, 3); R('#ff8cc6', 10, 3, 1, 1); R('#ff8cc6', 21, 3, 1, 1); R('#2a1a33', 7, 12, 3, 6); R('#2a1a33', 22, 12, 3, 6); R('#ff5fa8', 8, 13, 1, 4); R('#ff5fa8', 23, 13, 1, 4); }
  const img = x.getImageData(0, 0, 32, 32), d = img.data, out = [];
  for (let y = 0; y < 32; y++) for (let xx = 0; xx < 32; xx++) {
    const i = (y * 32 + xx) * 4; if (d[i + 3]) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const X = xx + a, Y = y + b; return X >= 0 && Y >= 0 && X < 32 && Y < 32 && d[(Y * 32 + X) * 4 + 3]; })) out.push(i);
  }
  out.forEach(i => { d[i] = 74; d[i + 1] = 45; d[i + 2] = 110; d[i + 3] = 255; });
  x.putImageData(img, 0, 0);
}
// patients drawn in the same pixel-avatar style as the player
const PORTRAIT = {
  prim: { hair: 4, hcol: '#8e2a5c', ecol: '#d0405a', scol: '#ffe4d6', ocol: '#ffb3d1', odet: 'blouse', extra: ['choker'] },
  trix: { hair: 5, hcol: '#ff2e6a', ecol: '#d0405a', scol: '#ffe4d6', ocol: '#ff5f97', odet: 'hoodie', extra: ['glasses', 'headphones'] },
  paige: { hair: 2, hcol: '#2a1a33', ecol: '#a46bff', scol: '#f6eef2', ocol: '#3b2a4a', odet: 'blouse', extra: ['choker'] },
  ray: { hair: 2, hcol: '#e8e4ee', ecol: '#6a5a7a', scol: '#f3ebe8', ocol: '#3a3346', odet: 'hoodie', extra: [] },
  vel: { hair: 5, hcol: '#ffd23f', ecol: '#8a5a2e', scol: '#e8b48a', ocol: '#ffd23f', odet: 'hoodie', extra: [] },
};
const PCACHE = {};
function portraitURL(g, emo = 'neutral') {
  const k = g + ':' + emo;
  if (!PCACHE[k]) { const c = document.createElement('canvas'); c.width = c.height = 32; drawAvatar(c, PORTRAIT[g], false, emo); PCACHE[k] = c.toDataURL(); }
  return PCACHE[k];
}
function avatarURL(p) { const c = document.createElement('canvas'); c.width = c.height = 32; drawAvatar(c, p); return c.toDataURL(); }

/* =========================================================
   CHAT VIEWS
   ========================================================= */
const WHO = {
  boss: { name: 'Boss', sub: '@r.admin · supervisor' },
  prim: { name: 'Prim', sub: 'PRIM_01 · Jirai Kei' },
  trix: { name: 'Trix', sub: 'TRIX_02 · E-Girl' },
  paige: { name: 'Paige', sub: 'PAIGE_03 · Goth' },
  vel: { name: 'Vel', sub: 'VEL_04 · Gyaru' },
  ray: { name: 'Ray', sub: 'RAY_00 · @r.admin' },
  dive: { name: 'DIVE Administration', sub: 'no-reply' },
  news: { name: '#announcements', sub: 'DIVE · read only' },
};
function avHTML(who, cls = '', emo) {
  if (who === 'boss' && S.flags && S.flags.rayFace) who = 'ray';
  if (PORTRAIT[who]) return `<img class="av ${cls}${S.g[who] && S.g[who].gone ? ' gone' : ''}" src="${portraitURL(who, emo || 'neutral')}" alt="${esc(WHO[who].name)}">`;
  if (who === 'me') return `<img class="av ${cls}" src="${S.player ? S.player.avatar : ''}" alt="you">`;
  if (ART[who]) return `<img class="av ${cls}${S.g[who] && S.g[who].gone ? ' gone' : ''}" src="${ART[who].face}" alt="${esc(WHO[who].name)}">`;
  if (who === 'news') return `<div class="av q ${cls}" style="background:#e0465e">📢</div>`;
  if (who === 'dive') return `<div class="av q ${cls}" style="background:#6b4a9e">D</div>`;
  return `<div class="av q ${cls}" aria-label="no avatar">?</div>`;
}
const nameOf = w => w === 'me' ? (S.player ? S.player.name : 'Newbie') : (WHO[w] ? WHO[w].name : w);
function msgHTML(m) {
  if (m.who === 'sys') return `<div class="msg sys${m.del ? ' del' : ''}">${esc(m.text)}</div>`;
  return `<div class="msg ${m.who === 'me' ? 'me' : m.who}${m.en ? ' morse-dec-msg' : ''}">${avHTML(m.who, '', m.emo)}<div class="bub"><div class="meta"><b>${esc(nameOf(m.who))}</b></div>${m.en ? `<div class="morse-en">${esc(m.en)}</div>` : ''}<div class="tx">${m.text === '…' ? WAVE_DOTS : esc(m.text)}</div></div></div>`;
}
// someone is typing: three dots bouncing in a wave
const WAVE_DOTS = '<span class="wdots" role="img" aria-label="typing"><i></i><i></i><i></i></span>';
const VIEWS = {};
function mountChat(key, root, ch) {
  root.innerHTML = `<div class="chat"><header class="chat-head bevel"></header><div class="chat-log sunk" aria-live="polite"></div><div class="chat-choices"></div></div>`;
  $('.chat-log', root).addEventListener('click', () => { skipTyping = true; });
  VIEWS[key] = { ch, root }; renderView(key);
}
function setViewCh(key, ch) { if (!VIEWS[key]) return; VIEWS[key].ch = ch; S.unread[ch] = 0; renderView(key); renderIcons(); }
function liveViews(ch) { return Object.values(VIEWS).filter(v => v.ch === ch && v.root.isConnected && !v.root.closest('.win').hidden); }
function chStatus(ch) {
  if (ch === 'boss') return WHO.boss.sub;
  const st = S.g[ch]; if (st && st.gone) return 'discharged · left the facility';
  return WHO[ch].sub;
}
const tmpG = () => S.session ? S.session.g : (S.tmpChat || null);   // the temp chat stays (read-only) until the computer shuts down
function renderView(key) {
  const v = VIEWS[key]; if (!v || !v.root.isConnected) return;
  const ch = v.ch, head = $('.chat-head', v.root);
  if (ch === 'session') {
    const g = tmpG();
    head.innerHTML = g && D12() ? `<span class="grp-av">${avHTML(g)}${avHTML('boss')}${avHTML('me')}</span><div class="who"><b>${TL('Group', 'Nhóm')} · ${esc(GIRLS[g].name)}, Boss, ${TL('you', 'bạn')}</b><span>session_${g}.tmp · ${TL('temporary · deleted at shutdown', 'tạm thời · xoá khi tắt máy')}</span></div>`
      : g ? `${avHTML(g)}<div class="who"><b>${esc(GIRLS[g].name)}</b><span>session_${g}.tmp · temporary · deleted at shutdown</span></div>` : '<div class="who"><b>session.tmp</b><span>no active session</span></div>';
  } else head.innerHTML = `${avHTML(ch)}<div class="who"><b>${esc(WHO[ch].name)}</b><span>${esc(chStatus(ch))}</span></div>`;
  const log = $('.chat-log', v.root);
  log.innerHTML = S.logs[ch].length ? S.logs[ch].map(msgHTML).join('') : '<div class="msg sys ph">*** no messages yet ***</div>';
  log.scrollTop = log.scrollHeight;
  renderChoicesIn(v);
}
function appendMsg(ch, m) {
  return liveViews(ch).map(v => {
    const log = $('.chat-log', v.root); const ph = log.querySelector('.ph'); if (ph) ph.remove();
    const w = document.createElement('div'); w.innerHTML = msgHTML(m); const el = w.firstChild; log.appendChild(el); bubPop(el); log.scrollTop = log.scrollHeight; return el;
  });
}

/* =========================================================
   DIALOGUE ENGINE (START / AUTO / ANSWER / END)
   ========================================================= */
const getDlg = id => S.dyn[id];
let dynN = 0;
function mkDlg(ch, nodes) { const id = 'd' + Date.now().toString(36) + '_' + (dynN++); S.dyn[id] = { dialogue_id: id, character_id: ch, initial_node: 's', nodes }; return id; }
// steps: [{ lines:[str|[sp,str]], choices:[{t, r:[...], req, act}] }]
function seq(ch, sp, steps, trig, param) {
  const parse = (who, t) => { const m = /^\{(\w+)\}\s*/.exec(t); return m ? [who, t.slice(m[0].length), m[1]] : [who, t, null]; };
  const norm = a => (a || []).map(x => Array.isArray(x) ? parse(x[0], x[1]) : parse(sp, x));
  const nodes = { s: { type: 'START', next_node: 'x0_s' } };
  steps.forEach((st, si) => {
    const nextStep = si + 1 < steps.length ? `x${si + 1}_s` : 'e';
    const L = norm(st.lines), afterLines = st.choices ? `q${si}` : nextStep;
    nodes[`x${si}_s`] = { type: 'START', actions_on_enter: st.act || [], pause: st.pause || 0, next_node: L.length ? `x${si}_0` : afterLines };
    if (L.length) L.forEach((ln, k) => nodes[`x${si}_${k}`] = { type: 'AUTO', speaker: ln[0], text: ln[1], emotion: ln[2], next_node: k === L.length - 1 ? afterLines : `x${si}_${k + 1}` });
    if (st.choices) {
      nodes[`q${si}`] = { type: 'ANSWER', choices: st.choices.map((c, k) => ({ choice_id: `c${si}_${k}`, text: c.t, requirements: c.req || {}, effects: {}, actions: c.act || [], next_node: (c.r && c.r.length) ? `r${si}_${k}_0` : nextStep })) };
      st.choices.forEach((c, k) => { const R = norm(c.r); R.forEach((ln, j) => nodes[`r${si}_${k}_${j}`] = { type: 'AUTO', speaker: ln[0], text: ln[1], emotion: ln[2], next_node: j === R.length - 1 ? nextStep : `r${si}_${k}_${j + 1}` }); });
    }
  });
  nodes.e = { type: 'END', trigger_event: trig || 'NONE', event_parameter: param || null };
  return mkDlg(ch, nodes);
}
/* the session temp chat moves on without you: if she asked something and you didn't answer before the next thing
   happens (a memory cleared, a layer coming off…), she just keeps talking and the question is gone. */
const isSesDlg = id => { const d = getDlg(id); return !!d && d.character_id === 'session'; };
const sesSkippable = id => { const d = getDlg(id); return !!d && d.character_id === 'session' && d.nodes.e && d.nodes.e.trigger_event === 'NONE'; };
function sesOverwrite() {
  const a = S.active; if (!a) return;
  delete S.dyn[a.id]; S.active = null; runToken++; renderAllChoices();
  const i = S.queue.findIndex(isSesDlg), nx = i >= 0 ? S.queue.splice(i, 1)[0] : S.queue.shift();
  if (nx) runDialogue(nx); else save();
}
// everything she says during a session goes through here
function sessionTalk(steps) {
  const id = seq('session', S.session.g, steps, 'NONE');
  const a = S.active, n = a && getDlg(a.id) && getDlg(a.id).nodes[a.node];
  if (a && n && n.type === 'ANSWER' && sesSkippable(a.id)) { S.queue.unshift(id); sesOverwrite(); return; }
  runDialogue(id);
}
function runDialogue(id) {
  if (S.active) { if (!S.queue.includes(id)) S.queue.push(id); save(); return; }
  const d = getDlg(id); if (!d) return;
  S.active = { id, ch: d.character_id, node: d.initial_node };
  save(); renderAllChoices(); step();
}
let runToken = 0, skipTyping = false;
async function step() {
  const tok = ++runToken;
  while (S.active) {
    const a = S.active, d = getDlg(a.id), n = d && d.nodes[a.node];
    if (!n) { S.active = null; break; }
    (n.actions_on_enter || []).forEach(doAction);
    if (n.type === 'START') { a.node = n.next_node; await wait(n.pause || 120); if (tok !== runToken) return; continue; }
    if (n.type === 'AUTO') { const ok = await say(a.ch, n, tok); if (!ok) return; a.node = n.next_node; continue; }
    if (n.type === 'ANSWER') { if (sesSkippable(a.id) && S.queue.some(isSesDlg)) { sesOverwrite(); return; } save(); renderAllChoices(); return; }
    if (n.type === 'END') {
      S.active = null; delete S.dyn[a.id]; save(); renderAllChoices();
      handleEnd(n);
      if (!S.active && S.queue.length) { const nx = S.queue.shift(); setTimeout(() => runDialogue(nx), 600); }
      refresh(); return;
    }
  }
}
async function say(ch, n, tok) {
  // one message at a time: if she already has a message you haven't read (her chat isn't open),
  // the next one waits until you open it, so nothing piles up while you're elsewhere
  while (S.unread[ch] > 0 && !liveViews(ch).length) { await wait(250); if (tok !== runToken) return false; }
  const sp = n.speaker, views = liveViews(ch);
  if (sp !== 'sys' && views.length) {
    const tmp = appendMsg(ch, { who: sp, text: '…', t: clockStr(), emo: n.emotion }); tmp.forEach(e => e.classList.add('typing'));
    await wait(280 + Math.min(750, n.text.length * 8)); tmp.forEach(e => e.remove());
  } else await wait(200);
  if (tok !== runToken) return false;
  if (S.phase !== 'day') tick(); const m = { who: sp, text: n.text, t: clockStr(), emo: n.emotion || undefined };
  if (ch === 'session' && PORTRAIT[sp] && n.emotion) setFeedEmo(n.emotion);
  S.logs[ch].push(m);
  if (ch === 'session' && GIRLS[sp] && liveViews(ch).length) SFX.chime();
  if (S.flags.demoFallen && ch === 'boss' && sp === 'boss') { SFX.chime(); toast('Yappy Yappy · Boss', esc(n.text), () => focusWin('yap')); }   // the chat fell onto the taskbar: Boss's lines also pop up   // she wrote in the temp chat: a message sound, so you notice while playing
  if (liveViews(ch).length) {
    const els = appendMsg(ch, { ...m, text: '' });
    await Promise.all(els.map(el => typeInto(el.querySelector('.tx') || el, n.text)));
  } else if (sp !== 'sys') {
    S.unread[ch] = (S.unread[ch] || 0) + 1; SFX.chime();
    toast('Yappy Yappy · ' + (ch === 'session' ? 'session.tmp' : nameOf(sp)), esc(n.text.length > 90 ? n.text.slice(0, 88) + '…' : n.text), () => ch === 'session' ? focusSessionChat() : openYap(ch));
    renderIcons(); renderTasks(); renderBuddies();
  }
  save();
  await wait(sp === 'sys' ? 360 : 520);
  return tok === runToken;
}
function typeInto(el, text) {
  return new Promise(res => {
    if (!el) return res();
    skipTyping = false; let i = 0;
    const iv = setInterval(() => {
      if (skipTyping || !el.isConnected) { el.textContent = text; clearInterval(iv); return res(); }
      i += 2; el.textContent = text.slice(0, i); if (i % 6 === 0) SFX.tick();
      const log = el.closest('.chat-log'); if (log && i % 16 === 0) log.scrollTop = log.scrollHeight;
      if (i >= text.length) { el.textContent = text; clearInterval(iv); if (log) log.scrollTop = log.scrollHeight; res(); }
    }, 20);
  });
}
// requirements: items, apps, mementos, know (all), anyKnow (one of)
function reqList(r) {
  const out = []; if (!r) return out;
  (r.items || []).forEach(x => out.push({ cat: 'needs an item', label: x, ok: S.inv.includes(x) }));
  (r.apps || []).forEach(x => out.push({ cat: 'needs software', label: x, ok: S.apps.includes(x), app: true }));
  (r.mementos || []).forEach(x => out.push({ cat: 'needs a memento', label: x, ok: hasMem(x) }));
  (r.used || []).forEach(x => out.push({ cat: 'needs software you\'ve used', label: x, ok: !!(S.used && S.used[x]), app: true }));
  (r.know || []).forEach(x => out.push({ cat: 'you don\'t know enough yet', label: 'you know this', ok: knows(x) }));
  if (r.cond) out.push(...condReqs(r.cond));
  if (r.anyKnow) out.push({ cat: 'you don\'t know her well enough', label: 'you know her', ok: r.anyKnow.some(knows) });
  return out;
}
function renderAllChoices() { Object.values(VIEWS).forEach(renderChoicesIn); }
// the chat log sits above the choices: when they appear (and the log gets shorter) keep the last line in view
function pinChatLog(root) {
  const log = $('.chat-log', root); if (!log) return;
  if (!log.__pin) {
    log.__pin = { atEnd: true };
    log.addEventListener('scroll', () => { log.__pin.atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 48; });
    if (window.ResizeObserver) new ResizeObserver(() => { if (log.__pin.atEnd) log.scrollTop = log.scrollHeight; }).observe(log);
  }
  log.__pin.atEnd = true; log.scrollTop = log.scrollHeight;
  requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
}
function renderChoicesIn(v) {
  if (!v.root.isConnected) return;
  setTimeout(() => pinChatLog(v.root), 0);
  if (S.tq && S.tq.g === v.ch && !S.active) { if (!$('.tq', v.root)) tqRender(); return; }
  const el = $('.chat-choices', v.root), a = S.active;
  if (a && a.ch === v.ch) {
    const n = getDlg(a.id) && getDlg(a.id).nodes[a.node];
    if (n && n.type === 'ANSWER') {
      el.innerHTML = n.choices.map((c, i) => {
        const reqs = reqList(c.requirements), miss = reqs.find(r => !r.ok);
        if (miss) return `<button class="btn choice locked" disabled aria-label="Locked choice"><span class="k">${LOCK_SVG}</span><span class="lockbar">Not enough knowledge</span></button>`;
        const chips = reqs.filter(r => !r.hide).map(r => `<span class="chip ok${r.app ? ' app' : ''}">✓ ${esc(r.label)}</span>`).join('');
        return `<button class="btn choice" data-i="${i}"><span class="k">${i + 1}</span><span class="ch-text">${esc(c.text)}</span>${chips ? `<span class="chips">${chips}</span>` : ''}</button>`;
      }).join('');
      $$('.choice[data-i]', el).forEach(b => b.onclick = () => choose(+b.dataset.i));
      return;
    }
    el.innerHTML = ''; return;
  }
  // idle controls
  if (v.ch === 'boss' && S.phase === 'night' && S.night.bossPending && !a) {
    el.innerHTML = `<button class="composer" id="nb-boss"><span class="dots">Boss is typing</span><b>Read</b></button>`;
    $('#nb-boss', el).onclick = () => { SFX.click(); startBossNight(); }; return;
  }
  if (S.g[v.ch] && S.phase === 'night' && !a) {
    const g = v.ch, ok = canNightChat(g), c = nightConvo(g);
    if (ok && c.by === 'girl') { el.innerHTML = `<button class="composer" data-nc="${g}"><span class="dots">${esc(GIRLS[g].name)} is typing</span><b>Read</b></button>`; }
    else if (ok) { el.innerHTML = `<button class="composer" data-nc="${g}"><span>Message ${esc(GIRLS[g].name)}…</span><b>Send</b></button>`; }
    else { const why = nightChatWhyNot(g); el.innerHTML = why ? `<div class="status-line">${esc(why)}</div>` : ''; }
    const b = $('[data-nc]', el); if (b) b.onclick = () => { SFX.click(); startNightChat(g); };
    return;
  }
  const stx = statusText(v.ch);
  el.innerHTML = stx ? `<div class="status-line">${esc(stx)}</div>` : '';   // like a real chat app: nothing under a quiet chat
}
function statusText(ch) {
  if (S.active && S.active.ch !== ch) return 'Waiting… another conversation is active.';
  return '';   // no "is offline / is away / session in progress" lines: a quiet chat just stays quiet
}
function choose(i) {
  const a = S.active; if (!a) return;
  const n = getDlg(a.id).nodes[a.node]; if (!n || n.type !== 'ANSWER') return;
  const c = n.choices[i]; if (!c) return;
  if (reqList(c.requirements).some(r => !r.ok)) { SFX.buzz(); return; }
  SFX.click(); if (S.phase !== 'day') tick();
  const m = { who: 'me', text: c.text, t: clockStr() }; S.logs[a.ch].push(m); appendMsg(a.ch, m);
  (c.actions || []).forEach(doAction);
  S.route.push(c.choice_id);
  a.node = c.next_node; renderAllChoices(); save(); step();
}
const KNOW_TXT = {
  prim_traces: 'Prim traces other people\'s art.', prim_hand: 'Prim\'s scars came from a hand that wasn\'t hers.', prim_sea: 'Prim dreams about a sea she has never seen.', prim_color: 'Prim loves coloring inside other people\'s lines.',
  trix_math: 'Trix is a math prodigy.', trix_chess: 'Trix plays 14 chess games in her head.', trix_proofs: 'Trix wants to do proofs all day, in sweatpants.', trix_soft: 'Trix thinks Prim is brave.', boss_travel: 'Someone doubts Boss\'s travel stories.', boss_lie: 'Boss mixed up Paris and Rome.',
};
function doAction(a) {
  if (a.action === 'GIVE_ITEM') { if (!S.inv.includes(a.value)) { S.inv.push(a.value); SFX.item(); toast('Added to inventory', `<b>${esc(a.value)}</b>`); } }
  else if (a.action === 'KNOW') { if (!knows(a.value)) S.know.push(a.value); }
  else if (a.action === 'JOURNAL') { if (!S.journal.some(j => j.text === a.value)) S.journal.push({ day: S.day, text: a.value, g: a.g || null }); }
  else if (a.action === 'SET_FLAG') S.flags[a.value] = true;
  else if (a.action === 'COIN_PICK') { if (S.session) S.session.pick = a.value; }
  else if (a.action === 'E4KEYS') { if (!S.flags.trix_e4_paid) { S.flags.trix_e4_paid = true; const k = 2 * (S.flags.trix_e4 || 0), L = S.g.trix.layer + 1; if (k) { S.g.trix.bonusKeys = S.g.trix.bonusKeys || {}; S.g.trix.bonusKeys[L] = (S.g.trix.bonusKeys[L] || 0) + k; SFX.item(); toast('Keys', `+${k} of Trix's keys (layer ${L})`); } } }
  else if (a.action === 'QUIZ' && a.value === 'prim_snap') primSnapSend();   // the photo arrives mid-chat, before her question
  else if (a.action === 'QUIZ') { const id = a.value, go = () => { if (S.active || (S.queue && S.queue.length)) { setTimeout(go, 300); return; } if (id === 'trix_tarot') tarotStart(); else if (id === 'prim_news') newsQuizStart(); else if (id === 'prim_snap') { /* sent right away (below) */ } else if (id === 'prim_truth') primTruth(); else if (id === 'prim_offline') primOffline(); else if (id === 'prim_erase') primErase(); else if (id === 'vel_morse') morseQuizStart(); else startTimedQ(id); }; setTimeout(go, 300); }
  else if (a.action === 'BUFF') sessionBuff();
  else if (a.action === 'KEYS') { const g = S.active && S.active.ch; if (g && S.g[g]) giveKeys(g, a.value); }
  else if (a.action === 'UNSET_FLAG') delete S.flags[a.value];
  else if (a.action === 'SHOW') { S.show[a.value[0]] = a.value[1]; renderShowcase(); }
  else if (a.action === 'GLITCH') glitch(a.value || 'soft');
  else if (a.action === 'SILENCE') { try { if (MB.playing) mbPause(); if (PC.out && AU.ctx) PC.out.gain.setTargetAtTime(0, AU.ctx.currentTime, .15); } catch (e) { } }   // the music just stops (Ray's questions)
  else if (a.action === 'PROBATION') { S.flags.probation = true; }
  else if (a.action === 'TONE') { S.jt = S.jt || { warm: 0, cold: 0, missed: 0 }; S.jt[a.value]++; }
  else if (a.action === 'BOSS_NEWS') bossNewsAnswer(a.value);
  else if (a.action === 'PING') { S.flags.ping = a.value; S.met = S.met || {}; S.met.prim = true; SFX.vibrate(); }
  save(); refresh();
}
const A = { know: k => ({ action: 'KNOW', value: k }), jr: t => ({ action: 'JOURNAL', value: t }), flag: f => ({ action: 'SET_FLAG', value: f }), show: (g, v) => ({ action: 'SHOW', value: [g, v] }) };
function stampProbation() {
  const t = document.createElement('div'); t.className = 'probstamp'; t.innerHTML = `<b>PROBATION</b><span>DAY ${S.day} / ${LAST_DAY}</span>`;
  document.body.appendChild(t); setTimeout(() => t.remove(), 3400);
}
function handleEnd(n) {
  switch (n.trigger_event) {
    case 'BRIEF_DONE': S.flags.briefed = true; S.flags.ping = 'brain'; refresh(); break;
    case 'MORNING_DONE': afterMorning(); break;
    case 'SES_SCAN': sessionScan(); break;
    case 'SES_COIN': paigeSessionCoin(); break;
    case 'TIMED_Q': startTimedQ(S.tqNext); S.tqNext = null; break;
    case 'SES_CLOSE': endSessionDay(); break;
    case 'OVERLOAD_DONE': closeSession(); break;
    case 'BOSS_NIGHT_DONE': S.night.bossDone = true; break;
    case 'RK_FEED': rkFeed(); break;
    case 'RK_MAP': rkMap(); break;
    case 'RK_FILES': rkFiles(); break;
    case 'RK_END': rkEnd(); break;
    default: if (typeof demoTrigger === 'function') demoTrigger(n.trigger_event); break;
    case 'SHOW_DONE': renderShowcase(); if (PLAYABLE.filter(k => met(k)).every(k => S.show[k])) setTimeout(() => runDialogue(seq('boss', 'boss', [{ lines: ['Lovely! Like the Louvre, but with more glitter and fewer Mona Lisas.', 'I\'m keeping everyone\'s pieces. That\'s it for today. Go rest.'] }])), 900), setTimeout(() => { S.flags.nightAfter = true; }, 1500); break;
  }
  save();
}

/* =========================================================
   WINDOW MANAGER
   ========================================================= */
const WINS = {}; let zTop = 10, cascade = 0;
/* how windows and chat bubbles appear (picked on the "Xem thử animation" board: A5 + B1/B3) */
// A5 "jelly": a window squashes in and springs back (new windows and ones restored from the taskbar)
function winPop(el) {
  if (REDUCED || !el || !el.animate) return;
  el.animate([{ transform: 'scale(.7)', opacity: 0 }, { transform: 'scale(1.1,.9)', opacity: 1, offset: .4 }, { transform: 'scale(.96,1.05)', offset: .7 }, { transform: 'scale(1)', opacity: 1 }], { duration: 440, easing: 'ease-out' });
}
// B1 + B3: a chat bubble pops out of its tail corner while rising a little
function bubPop(msgEl) {
  const b = msgEl && msgEl.querySelector && msgEl.querySelector('.bub'); if (REDUCED || !b || !b.animate) return;
  b.style.transformOrigin = msgEl.classList.contains('me') ? '100% 100%' : msgEl.classList.contains('sys') ? '50% 100%' : '0 100%';
  b.animate([{ transform: 'translateY(12px) scale(.3)', opacity: 0 }, { transform: 'translateY(0) scale(1)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,1.35,.4,1)' });
}
function openWin(id, o) {
  if (WINS[id]) { const was = WINS[id].el.hidden; WINS[id].el.hidden = false; focusWin(id); if (was) winPop(WINS[id].el); return WINS[id]; }
  const el = document.createElement('section'); el.className = 'win' + (o.skin ? ' skin' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', o.title);
  const dk = $('#desktop'), dw = dk.clientWidth, dh = dk.clientHeight;
  const w = Math.min(o.w || 520, dw - 16), h = Math.min(o.h || 420, dh - 16);
  const x = clamp(o.x ?? (130 + cascade * 26), 6, Math.max(6, dw - w - 6)), y = clamp(o.y ?? (14 + cascade * 22), 6, Math.max(6, dh - h - 6));
  cascade = (cascade + 1) % 6;
  Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  el.innerHTML = `<div class="titlebar">${icon(o.icon)}<span class="tt">${esc(o.title)}</span>
    <button class="btn tbtn" data-a="min" aria-label="Minimize">_</button><button class="btn tbtn" data-a="close" aria-label="Close">×</button></div><div class="win-body"></div>`;
  dk.appendChild(el); winPop(el);
  const rec = { el, o, body: el.querySelector('.win-body'), upd: [] }; WINS[id] = rec;
  el.addEventListener('pointerdown', () => focusWin(id), true);
  const minimize = () => { el.hidden = true; if (DOCK[id] && WINS[DOCK[id]]) WINS[DOCK[id]].el.hidden = true; renderTasks(); };
  el.querySelector('[data-a=close]').onclick = () => { SFX.click(); if (o.tray) { rec.tray = true; el.hidden = true; renderTasks(); renderTrayApps(); return; } if (o.noClose && o.noClose()) { minimize(); toast(o.title, o.closeMsg || 'This window stays open until the session ends.'); } else closeWin(id); };
  el.querySelector('[data-a=min]').onclick = () => { SFX.click(); minimize(); };
  const tb = el.querySelector('.titlebar');
  const drag = (e, tb) => {
    if (e.target.closest('button,input,select') || narrow()) return;
    const sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop; tb.setPointerCapture(e.pointerId);
    const pt = DOCK[id] && WINS[DOCK[id]] ? WINS[DOCK[id]].el : null, px = pt ? pt.offsetLeft - ox : 0, py = pt ? pt.offsetTop - oy : 0;   // a docked window comes along
    const mv = ev => {
      el.style.left = clamp(ox + ev.clientX - sx, -el.offsetWidth + 80, dk.clientWidth - 60) + 'px'; el.style.top = clamp(oy + ev.clientY - sy, 0, dk.clientHeight - 30) + 'px';
      if (pt) { pt.style.left = (el.offsetLeft + px) + 'px'; pt.style.top = (el.offsetTop + py) + 'px'; }
    };
    const up = () => { tb.removeEventListener('pointermove', mv); tb.removeEventListener('pointerup', up); };
    tb.addEventListener('pointermove', mv); tb.addEventListener('pointerup', up);
  };
  tb.addEventListener('pointerdown', e => drag(e, tb));
  // skins without a visible title bar say which of their parts can be grabbed (o.dragSel)
  if (o.dragSel) el.addEventListener('pointerdown', e => { const h = e.target.closest(o.dragSel); if (h && el.contains(h)) drag(e, h); });
  if (o.cls) el.classList.add(...o.cls.split(' '));
  o.render(rec.body, rec); focusWin(id); renderTasks();
  return rec;
}
/* docked windows: two windows that move, come to the front and minimize together
   (during a session the temp chat is docked to the Fix-it gameplay window) */
const DOCK = {};
function dockWins(a, b) { DOCK[a] = b; DOCK[b] = a; [a, b].forEach(k => WINS[k] && WINS[k].el.classList.add('docked')); }
function undock(id) { const p = DOCK[id]; [id, p].forEach(k => { if (k) { delete DOCK[k]; if (WINS[k]) WINS[k].el.classList.remove('docked'); } }); }
function closeWin(id) { const w = WINS[id]; if (!w) return; if (DOCK[id]) undock(id); w.upd.forEach(f => UPD.delete(f)); if (w.o.onClose) w.o.onClose(); w.el.remove(); delete WINS[id]; renderTasks(); }
function focusWin(id) { const p = DOCK[id] && WINS[DOCK[id]] ? DOCK[id] : null; Object.entries(WINS).forEach(([k, w]) => w.el.classList.toggle('inactive', k !== id && k !== p)); if (p) { const was = WINS[p].el.hidden; WINS[p].el.hidden = false; WINS[p].el.style.zIndex = ++zTop; if (was) winPop(WINS[p].el); } const w = WINS[id]; if (w) { const was = w.el.hidden; w.el.hidden = false; w.el.style.zIndex = ++zTop; if (was) winPop(w.el); } renderTasks(); }
function addUpd(rec, f) { rec.upd.push(f); UPD.add(f); }
function renderTasks() {
  const t = $('#tasks'); if (!t) return;
  const top = Object.entries(WINS).filter(([, w]) => !w.el.hidden).sort((a, b) => b[1].el.style.zIndex - a[1].el.style.zIndex)[0];
  const unread = Object.values(S.unread).reduce((a, b) => a + b, 0);
  t.innerHTML = Object.entries(WINS).filter(([, w]) => !w.tray && !w.el.classList.contains('wallmode')).map(([id, w]) => `<button class="btn task${top && top[0] === id ? ' on' : ''}${id === 'yap' && unread ? ' flash' : ''}" data-id="${id}" title="${esc(w.o.title)}">${icon(w.o.icon)}<span>${esc(w.o.title)}</span></button>`).join('');
  $$('.task', t).forEach(b => b.onclick = () => {
    const w = WINS[b.dataset.id]; SFX.click();
    if (!w.el.hidden && top && top[0] === b.dataset.id) { w.el.hidden = true; renderTasks(); } else { focusWin(b.dataset.id); if (b.dataset.id === 'yap') setViewCh('yap', yapCh); if (b.dataset.id === 'sess') renderView('sess'); }
  });
}

/* =========================================================
   DESKTOP / TASKBAR
   ========================================================= */
function toast(title, text, onclick) {
  const t = document.createElement('div'); t.className = 'toast bevel' + (onclick ? ' click' : '');
  t.innerHTML = `<div class="tb">${icon('soul')}<span>${esc(title)}</span></div><div class="tx">${text}</div>`;
  if (onclick) t.onclick = () => { onclick(); t.remove(); };
  $('#toasts').appendChild(t); setTimeout(() => t.remove(), 5200); sfxNotify();
  const all = $$('.toast'); if (all.length > 3) all[0].remove();
}
function renderIcons() {
  const box = $('#icons'); if (!box) return;
  const unread = ['boss', ...PLAYABLE].reduce((a, k) => a + (S.unread[k] || 0), 0);
  const mailUnread = S.mail.filter(m => !m.read).length;
  const list = [
    { id: 'yap', label: 'Yappy Yappy', ic: 'chat', fn: () => openYap(), badge: unread, ping: S.flags.ping === 'yap' || unread > 0 },
    { id: 'mail', label: 'DiveMail', ic: 'mail', fn: openMail, badge: mailUnread, ping: !!S.flags.mailPing && mailUnread > 0 },
    { id: 'brain', label: 'Fix-it', ic: 'wrench', fn: openBrain, ping: S.flags.ping === 'brain', isNew: S.phase === 'day' && availableToday().length > 0 && !S.session },
    { id: 'mbox', label: 'MementoBox', ic: 'box', fn: openMBox },
    { id: 'profiles', label: 'Profiles', ic: 'id', fn: openProfiles, isNew: !!S.flags.profNew },
  ];
  if (tmpG()) list.splice(3, 0, { id: 'ses', label: 'session_' + tmpG() + '.tmp', ic: 'tmp', fn: focusSessionChat, isNew: !!S.session });
  if (SPECIAL[S.day] === 'showcase' && S.phase === 'day') list.push({ id: 'show', label: 'Showcase.exe', ic: 'gallery', fn: openShowcase, isNew: PLAYABLE.filter(k => onSite(k) && met(k)).some(k => !S.show[k]) });
  if (S.apps.includes('UnitConv.exe')) list.push({ id: 'conv', label: 'UnitConv.exe', ic: 'conv', fn: () => launchApp('UnitConv.exe', openConv) });
  if (S.apps.includes('Newsie.exe')) list.push({ id: 'news', label: 'Newsie.exe', ic: 'news', fn: () => launchApp('Newsie.exe', openNews) });
  if (S.apps.includes('Pixie.exe')) list.push({ id: 'pixie', label: 'Pixie.exe', ic: 'pixie', fn: () => PIX.on ? pixieOff() : launchApp('Pixie.exe', pixieOn), isNew: PIX.on });
  if (S.apps.includes('MusicBox.exe')) list.push({ id: 'music', label: 'MusicBox.exe', ic: 'note', fn: () => launchApp('MusicBox.exe', openMusicBox) });
  if (S.apps.includes('Fortune.exe')) list.push({ id: 'fortune', label: 'Fortune.exe', ic: 'tarot', fn: () => launchApp('Fortune.exe', openFortune) });
  if (S.apps.includes('Snap.exe')) list.push({ id: 'snap', label: 'Snap.exe', ic: 'cam', fn: () => launchApp('Snap.exe', openSnap) });
  if (S.desk && S.desk.bin) list.push({ id: 'bin', label: 'Recycle Bin', ic: 'trash', fn: openBin });   // off until ticked in Settings ▸ Desktop apps
  if (S.flags.rkFiles) list.push({ id: 'vm', label: 'DiveVM', ic: 'drive', fn: openVM, isNew: PLAYABLE.some(g => !S.flags['del_' + g]) });
  { const hide = (S.desk && S.desk.hide) || []; for (let i = list.length - 1; i >= 0; i--) if (DESK_APPS.some(d => d[0] === list[i].id) && hide.includes(list[i].id)) list.splice(i, 1); }   // Settings ▸ Desktop apps
  if (S.flags.chamber) { const keep = ['music', 'conv', 'fortune', 'news', 'pixie', 'profiles', 'mbox', 'snap', 'bin']; list.splice(0, list.length, ...list.filter(i => keep.includes(i.id))); }   // test chamber: every app, installed
  const sig = JSON.stringify(list.map(i => [i.id, i.badge, i.isNew, i.label, i.ic, i.ping]));
  if (box.dataset.sig === sig) return; box.dataset.sig = sig;
  box.innerHTML = list.map(i => `<button class="dicon${i.isNew ? ' new' : ''}${i.ping ? ' ping' : ''}" data-id="${i.id}">${icon(i.ic)}<span>${esc(i.label)}</span>${i.badge ? `<span class="badge">${i.badge} new</span>` : ''}</button>`).join('');
  list.forEach(i => box.querySelector(`[data-id="${i.id}"]`).onclick = () => { SFX.click(); i.fn(); });
}
function renderTray() {
  const el = $('#trayStats'); if (el) el.innerHTML = '';
  // the clock is just the day and whether it's day or night (no hours on this desktop)
  const night = S.phase === 'night';
  $('#clock').innerHTML = `Day ${S.day || 1}<span class="cl-ic" title="${night ? 'night' : 'day'}">${night ? '☾' : '☀'}</span>`;
  renderTrayApps();
}
/* apps that live in the tray (bottom right): MusicBox when you close its window, Pixie while she's out.
   MusicBox: Maximize / Exit. Pixie: Exit only. Everything else just closes. */
function renderTrayApps() {
  const box = $('#trayApps'); if (!box) return;
  const items = [];
  if (WINS.music && WINS.music.tray) items.push(['music', 'note', 'MusicBox.exe']);
  if (typeof PIX !== 'undefined' && PIX.on) items.push(['pixie', 'pixie', 'Pixie.exe']);
  box.innerHTML = items.map(([k, ic, t]) => `<button data-tray="${k}" title="${t}" aria-label="${t}">${icon(ic)}</button>`).join('');
  $$('[data-tray]', box).forEach(btn => btn.onclick = e => { e.stopPropagation(); SFX.click(); trayMenu(btn.dataset.tray, btn); });
}
function trayMenu(k, btn) {
  const old = $('#traymenu'); if (old) { const same = old.dataset.k === k; old.remove(); if (same) return; }
  const m = document.createElement('div'); m.id = 'traymenu'; m.dataset.k = k; m.setAttribute('role', 'menu');
  const opts = k === 'music' ? [['Maximize', () => { const w = WINS.music; if (w) { w.tray = false; focusWin('music'); } renderTrayApps(); }], ['Exit', () => { if (typeof mbPause === 'function') mbPause(); const w = WINS.music; if (w) w.tray = false; closeWin('music'); renderTrayApps(); }]]
    : [['Exit', () => { pixieOff(); renderTrayApps(); }]];
  m.innerHTML = `<b>${k === 'music' ? 'MusicBox.exe' : 'Pixie.exe'}</b>` + opts.map(([t], i) => `<button data-i="${i}" role="menuitem">${t}</button>`).join('');
  document.body.appendChild(m);
  const r = btn.getBoundingClientRect(); m.style.left = Math.min(r.left, innerWidth - m.offsetWidth - 8) + 'px'; m.style.top = (r.top - m.offsetHeight - 6) + 'px';
  $$('button', m).forEach(b => b.onclick = () => { SFX.click(); m.remove(); opts[+b.dataset.i][1](); });
  setTimeout(() => document.addEventListener('pointerdown', function off(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('pointerdown', off); } }), 0);
}
function buildTaskbar() {
  $('#startbtn').innerHTML = `${icon('soul')}<span>Start</span>`;
  const sm = $('#startmenu');
  buildStartMenu();
  $('#startbtn').onclick = () => { SFX.click(); toggleStart(sm.hidden); };
  document.addEventListener('pointerdown', e => { if (!sm.hidden && !e.target.closest('#startmenu,#startbtn')) toggleStart(false); });
  $('#soundbtn').onclick = () => { AU.on = !AU.on; $('#soundbtn').textContent = AU.on ? '♪' : '×'; if (AU.master) AU.master.gain.value = AU.on ? .5 : 0; if (typeof bgmMute === 'function') bgmMute(); if (typeof FIN_MUSIC !== 'undefined' && FIN_MUSIC.el && FIN_MUSIC.active) FIN_MUSIC.el.volume = AU.on ? FIN_MUSIC.LEVEL : 0; };
}
// the desktop's apps: [id, name, icon, open]. Every one of them is in the Start menu once installed; Settings ▸ Desktop apps picks
// which also sit on the desktop (all of them by default). The Recycle Bin is never in Start and is off on the desktop until ticked.
const DESK_APPS = [
  ['yap', 'Yappy Yappy', 'chat', () => openYap()], ['mail', 'DiveMail', 'mail', () => openMail()], ['brain', 'Fix-it', 'wrench', () => openBrain()], ['mbox', 'MementoBox', 'box', () => openMBox()], ['profiles', 'Profiles', 'id', () => openProfiles()],
  ['news', 'Newsie.exe', 'news', () => launchApp('Newsie.exe', openNews), 'Newsie.exe'], ['music', 'MusicBox.exe', 'note', () => launchApp('MusicBox.exe', openMusicBox), 'MusicBox.exe'],
  ['pixie', 'Pixie.exe', 'pixie', () => PIX.on ? pixieOff() : launchApp('Pixie.exe', pixieOn), 'Pixie.exe'], ['conv', 'UnitConv.exe', 'conv', () => launchApp('UnitConv.exe', openConv), 'UnitConv.exe'],
  ['fortune', 'Fortune.exe', 'tarot', () => launchApp('Fortune.exe', openFortune), 'Fortune.exe'], ['snap', 'Snap.exe', 'cam', () => launchApp('Snap.exe', openSnap), 'Snap.exe'],
];
const deskInstalled = () => DESK_APPS.filter(d => !d[4] || (S.apps || []).includes(d[4]) || (S.flags && S.flags.chamber));
function buildStartMenu() {
  const sm = $('#startmenu'); if (!sm) return;
  const items = [...deskInstalled().map(d => [d[1], d[2], d[3]]), null, ['Settings', 'drive', openSettings], ['New game…', 'exe', confirmReset], ['Shut down', 'lock', startShutDown]];
  sm.innerHTML = `<div class="side">DIVE OS <i>v2.4</i></div><ul>${items.map((it, i) => it ? `<li><button role="menuitem" data-i="${i}">${icon(it[1])}<span>${esc(it[0])}</span></button></li>` : '<li><hr></li>').join('')}</ul>`;
  $$('button', sm).forEach(b => b.onclick = () => { SFX.click(); toggleStart(false); items[b.dataset.i][2](); });
  if (isVI()) trTree(sm);
}
function toggleStart(on) { if (on) buildStartMenu(); const sm = $('#startmenu'); sm.hidden = !on; $('#startbtn').setAttribute('aria-expanded', String(on)); $('#startbtn').classList.toggle('on', on); }
function confirmReset() {
  openWin('reset', {
    title: 'New game', icon: 'exe', w: 340, h: 200, render: b => {
      b.innerHTML = `<div style="padding:8px;display:flex;flex-direction:column;gap:12px;font-size:13px;line-height:1.5"><p style="margin:0">Wipe save_data.json and return to Choose Appearance? All progress will be lost.</p>
      <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" id="rs-no">Cancel</button><button class="btn primary" id="rs-yes">Start over</button></div></div>`;
      $('#rs-no', b).onclick = () => closeWin('reset'); $('#rs-yes', b).onclick = () => { wipeSave(); location.reload(); };
    }
  });
}

/* =========================================================
   YAPYAP
   ========================================================= */
let yapCh = 'boss';
function openYap(ch) {
  if (ch) yapCh = ch;
  openWin('yap', {
    title: 'Yappy Yappy', icon: 'chat', w: 600, h: 520, x: 150, y: 24, noClose: () => !!S.active, render: (b, rec) => {
      b.innerHTML = `<div class="yapc"><div class="yap"><aside class="buddies sunk" id="yap-buddies"></aside><div id="yap-chat" style="min-width:0;min-height:0"></div></div></div>`;
      mountChat('yap', $('#yap-chat', b), yapCh); addUpd(rec, renderBuddies); addUpd(rec, () => renderChoicesIn(VIEWS.yap));
    }, onClose: () => { delete VIEWS.yap; }
  });
  setViewCh('yap', yapCh); renderBuddies(); renderTasks();
  if (S.flags.ping === 'yap') { S.flags.ping = null; }
  if (S.day === 1 && S.player && S.flags.d1Yap && !S.flags.briefStarted) { S.flags.briefStarted = true; S.unread.boss = 0; yapCh = 'boss'; setViewCh('yap', 'boss'); setTimeout(() => runDialogue(briefDialogue()), 700); }
  renderIcons();
}
const onSite = k => GIRLS[k].built && !S.g[k].gone && S.day >= GIRLS[k].from;
function renderBuddies() {
  const el = $('#yap-buddies'); if (!el) return;
  const typing = ch => S.phase === 'night' && !S.active && (ch === 'boss' ? S.night.bossPending : !!S.g[ch] && girlWaiting(ch) && canNightChat(ch));
  const row = (ch, sub) => `<button class="buddy${yapCh === ch ? ' sel' : ''}" data-ch="${ch}">${avHTML(ch)}<span>${esc(WHO[ch].name)}<small class="${typing(ch) ? 'dots' : ''}">${esc(typing(ch) ? 'typing' : sub)}</small></span>${S.unread[ch] ? `<span class="un">${S.unread[ch]}</span>` : ''}</button>`;
  const gstat = k => S.g[k].gone ? 'offline' : (S.phase === 'night' && canNightChat(k)) || (S.phase === 'day') ? 'online' : 'offline';
  const people = PLAYABLE.filter(k => met(k) && (S.g[k].sessions > 0 || S.logs[k].length) && !(k === 'prim' && S.flags.prim_erased));
  el.innerHTML = `<h4>Chats</h4>${row('boss', 'supervisor')}${S.logs.news && S.logs.news.length ? row('news', S.unread.news ? S.unread.news + ' new' : 'announcements') : ''}
   ${tmpG() ? `<button class="buddy tmp${yapCh === 'session' ? ' sel' : ''}" data-ch="session">${avHTML(tmpG())}<span>session_${tmpG()}.tmp<small>temporary</small></span></button>` : ''}
   ${people.map(k => row(k, gstat(k))).join('')}`;
  $$('.buddy[data-ch]', el).forEach(bt => bt.onclick = () => {
    SFX.click(); const ch = bt.dataset.ch; yapCh = ch; setViewCh('yap', ch); renderBuddies(); renderTasks(); renderIcons();
    if (S.phase === 'night' && !S.active) { if (ch === 'boss' && S.night.bossPending) startBossNight(); else if (PLAYABLE.includes(ch) && girlWaiting(ch) && canNightChat(ch)) startNightChat(ch); }
  });
}

/* =========================================================
   BOSS: travel talk, mornings, nights
   ========================================================= */
const kpiMax = () => 3 * Math.max(1, ORDER.filter(k => S.met && S.met[k]).length);
const KPI = () => `KPI ${layersTotal()}/${kpiMax()} layers`;
const ROOKIE = () => (S.player && S.player.name && S.player.name !== 'Newbie') ? S.player.name : 'rookie';

/* =========================================================
   DIALOGUE DATA · everything the characters say lives in data/*.csv
   (session, morning, night_boss, night_index, night_lines).
   On a web server the game reads data/*.csv fresh on every load;
   opened as a local file it uses the copy built into this page.
   ========================================================= */
const CSV_FILES = ['session', 'morning', 'night_boss', 'night_index', 'night_lines', 'first_message', 'journal', 'act5_ending', 'news', 'ui'];
let DD_TEXTS = null;   // the sheets as loaded, kept so a language switch can recompile the lines
let DATA_EMPTY = 0; // blank placeholder rows (not written yet) are skipped quietly
const CSV_EMBED = __CSV_EMBED__;
const DATA_ISSUES = [];
let DD = { session: [], morning: [], boss: [], nightIdx: [], night: {}, source: 'built-in' };

function dataIssue(file, row, msg) { DATA_ISSUES.push({ file, row, msg }); }

// RFC-4180-ish parser: quotes, doubled quotes, newlines inside quotes, BOM, CRLF
function parseCSV(text) {
  text = String(text || '').replace(/^﻿/, '');
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; }
      else f += c;
    } else if (c === '"' && f === '') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  return rows;
}
// -> [{col: value, _row: spreadsheet row number}]; blank rows skipped
function csvObjects(file, text) {
  const rows = parseCSV(text); if (!rows.length) return [];
  const head = rows[0].map(h => h.trim().toLowerCase());
  const out = [];
  for (let i = 1; i < rows.length; i++) {
    if (rows[i].every(v => !v.trim())) continue;
    const o = { _row: i + 1, _file: file }; head.forEach((h, k) => { if (h) o[h] = (rows[i][k] || '').trim(); });
    out.push(o);
  }
  return out;
}
// rows sharing an id form one entry; a blank id continues the entry above
function entries(rows) {
  const map = new Map(); let last = null;
  rows.forEach(r => {
    const id = r.id || last;
    if (!id) { dataIssue(r._file, r._row, 'row has no id'); return; }
    last = id;
    if (!map.has(id)) map.set(id, { id, meta: r, rows: [] });
    map.get(id).rows.push(r);
  });
  return [...map.values()];
}

/* ---------- conditions: "know:prim_sea; day>=5; !flag:x; used:Atlas.exe|app:Atlas.exe" ---------- */
const COND_HAS = ['know', 'flag', 'app', 'used', 'memento', 'item', 'met', 'gone', 'worked', 'special', 'read'];
const COND_VARS = ['day', 'quakes', 'kpi', 'patients', 'fixes', 'layers', 'sessions', 'special'];
const condCache = {};
function parseCond(str, file, row) {
  str = (str || '').trim(); if (!str) return [];
  if (condCache[str]) return condCache[str];
  const toks = str.split(/\s*[;&]\s*/).filter(Boolean).map(tok => {
    let neg = false; if (tok[0] === '!') { neg = true; tok = tok.slice(1).trim(); }
    let key = null;
    const alts = tok.split('|').map(a => {
      a = a.trim();
      let m = /^([\w.]+)\s*(>=|<=|!=|=|>|<)\s*(.+)$/.exec(a);
      if (m) { key = m[1] + m[2]; return { kind: 'cmp', key: m[1], op: m[2], val: m[3].trim() }; }
      m = /^(\w+)\s*:\s*(.+)$/.exec(a);
      if (m) { key = m[1] + ':'; return { kind: 'has', key: m[1].toLowerCase(), val: m[2].trim() }; }
      if (key) return parseCond(key + a, file, row)[0].alts[0];   // "know:a|b" means know:a or know:b
      return { kind: 'bad', raw: a };
    });
    alts.forEach(a => {
      if (a.kind === 'bad') dataIssue(file, row, `can't read condition "${a.raw}"`);
      else if (a.kind === 'has' && !COND_HAS.includes(a.key)) dataIssue(file, row, `unknown condition "${a.key}:" (use ${COND_HAS.join(', ')})`);
      else if (a.kind === 'cmp' && !COND_VARS.includes(a.key.split('.')[0])) dataIssue(file, row, `unknown number "${a.key}" (use ${COND_VARS.join(', ')})`);
      else if (a.kind === 'cmp' && a.key !== 'special' && isNaN(Number(a.val))) dataIssue(file, row, `"${a.key}${a.op}${a.val}" should compare with a number`);
    });
    return { neg, alts };
  });
  return (condCache[str] = toks);
}
function condVar(k) {
  const [a, b] = k.split('.');
  if (a === 'day') return S.day; if (a === 'quakes') return S.quakes; if (a === 'kpi') return layersTotal();
  if (a === 'fixes') return S.fixes || 0; if (a === 'patients') return availableToday().length;
  if (a === 'special') return SPECIAL[S.day] || 'none';
  if (a === 'layers') return b && S.g[b] ? S.g[b].layer : 0;
  if (a === 'sessions') return b && S.g[b] ? S.g[b].sessions : 0;
  return undefined;
}
function condAlt(a) {
  if (a.kind === 'cmp') {
    const v = condVar(a.key); if (v === undefined) return false;
    const n = Number(a.val), num = typeof v === 'number' && !isNaN(n), x = num ? n : a.val.toLowerCase(), y = num ? v : String(v).toLowerCase();
    return { '=': y === x, '!=': y !== x, '>=': y >= x, '<=': y <= x, '>': y > x, '<': y < x }[a.op];
  }
  if (a.kind !== 'has') return false;
  const v = a.val;
  switch (a.key) {
    case 'know': return knows(v);
    case 'flag': return !!S.flags[v];
    case 'app': return S.apps.includes(v);
    case 'used': return !!(S.used && S.used[v]);
    case 'memento': return hasMem(v);
    case 'item': return S.inv.includes(v);
    case 'met': return met(v);
    case 'gone': return !!(S.g[v] && S.g[v].gone);
    case 'worked': return (S.todayWorked || []).includes(v);
    case 'special': return (SPECIAL[S.day] || 'none') === v.toLowerCase();
    case 'read': return v === 'news' && S.newsRead === S.day;   // read:news — opened Newsie.exe today
  }
  return false;
}
const condTok = t => t.alts.some(condAlt) !== t.neg;
function cond(str) { return parseCond(str).every(condTok); }
// for choices: one entry per condition (locks the choice; apps / mementos / knowledge show as ✓ chips once met)
function condReqs(str) {
  return parseCond(str).map(t => {
    const a = t.alts[0], label = { app: 1, used: 1, memento: 1, item: 1 }[a.key] && !t.neg && t.alts.length === 1 ? a.val : a.key === 'know' && !t.neg ? 'you know this' : '';
    return { ok: condTok(t), label, app: a.key === 'app' || a.key === 'used', hide: !label };
  });
}

/* ---------- effects: "know:prim_sea; flag:x; probation; ping:brain; pause:900" ---------- */
function parseEffects(str, file, row) {
  const act = []; let pause = 0;
  (str || '').split(/\s*;\s*/).filter(Boolean).forEach(tok => {
    const m = /^(\w+)\s*(?::\s*(.*))?$/.exec(tok.trim()); if (!m) { dataIssue(file, row, `can't read effect "${tok}"`); return; }
    const k = m[1].toLowerCase(), v = (m[2] || '').trim();
    if (k === 'know' && v) act.push({ action: 'KNOW', value: v });
    else if (k === 'flag' && v) act.push({ action: 'SET_FLAG', value: v });
    else if (k === 'unflag' && v) act.push({ action: 'UNSET_FLAG', value: v });
    else if (k === 'journal' && v) act.push({ action: 'JOURNAL', value: v });
    else if (k === 'probation') act.push({ action: 'PROBATION' });
    else if (k === 'ping' && v) act.push({ action: 'PING', value: v });
    else if (k === 'glitch') act.push({ action: 'GLITCH', value: v || 'soft' });
    else if (k === 'silence') act.push({ action: 'SILENCE' });
    else if (k === 'tone' && /^(warm|cold)$/.test(v)) act.push({ action: 'TONE', value: v });   // Boss's night questions: a warm or a cold answer   // music and the machine's hum stop
    else if (k === 'show' && /^\w+\s*=\s*\w+$/.test(v)) act.push({ action: 'SHOW', value: v.split(/\s*=\s*/) });
    else if (k === 'quiz' && v) act.push({ action: 'QUIZ', value: v });
    else if (k === 'keys' && +v > 0) act.push({ action: 'KEYS', value: +v });   // keys:5 — keys for the girl you're talking to
    else if (k === 'e4keys') act.push({ action: 'E4KEYS' });
    else if (k === 'buff') act.push({ action: 'BUFF' });   // a good answer in the session chat: a little stamina back, or (rarely) a solution   // Trix's Elite Four result: 2 keys per game she won   // starts a timed question when the talk ends (e.g. quiz:trix_tarot)
    else if (k === 'pause' && !isNaN(+v)) pause = +v;
    else dataIssue(file, row, `unknown effect "${tok}" (use know:, flag:, unflag:, journal:, probation, ping:, glitch, silence, show:, keys:, buff, pause:)`);
  });
  return { act, pause };
}
const EMOS = ['neutral', 'happy', 'sad', 'angry', 'surprised', 'shy', 'pain', 'wince'];
// entry rows -> steps [{lines:[{who,emo,text}], act, pause, choices:[{t, cond, act, r:[...]}]}]
function compileSteps(e) {
  const steps = []; let cur = null, lastChoice = null;
  const fresh = () => { cur = { lines: [], act: [], pause: 0 }; steps.push(cur); lastChoice = null; };
  e.rows.forEach(r => {
    const type = (r.type || 'line').toLowerCase(), F = r._file, R = r._row;
    if (r.emo && !EMOS.includes(r.emo.toLowerCase())) dataIssue(F, R, `unknown emo "${r.emo}" (use ${EMOS.join(', ')})`);
    const ln = { who: (r.who || '').toLowerCase() || null, emo: (r.emo || '').toLowerCase() || null, text: (isVI() && r.text_vi) || r.text || '' };
    if (!ln.text) { DATA_EMPTY++; if (type === 'choice') lastChoice = 'skip'; return; }   // not written yet
    const fx = parseEffects(r.effects, F, R); if (r.journal) fx.act.push({ action: 'JOURNAL', value: r.journal, g: ((e.meta && e.meta.girl) || '').trim().toLowerCase() || null });
    // the journal is Boss's: only what the player tells Boss at night (night_boss) is written into it
    if (F !== 'night_boss' && fx.act.some(a => a.action === 'JOURNAL')) { dataIssue(F, R, 'journal only comes from night_boss (the nightly talk with Boss) — ignored here'); fx.act = fx.act.filter(a => a.action !== 'JOURNAL'); }
    if (type === 'line') {
      if (!cur || cur.choices || ((fx.act.length || fx.pause) && cur.lines.length)) fresh();
      cur.act.push(...fx.act); if (fx.pause) cur.pause = fx.pause;
      if (r.requires) dataIssue(F, R, '"requires" only works on choice rows (use the "if" column for a whole entry)');
      cur.lines.push(ln);
    } else if (type === 'choice') {
      if (!cur) fresh();
      cur.choices = cur.choices || [];
      if (r.requires) parseCond(r.requires, F, R);
      lastChoice = { t: ln.text, cond: r.requires || '', act: fx.act, r: [] }; cur.choices.push(lastChoice);
    } else if (type === 'reply') {
      if (lastChoice === 'skip') return;
      if (!lastChoice) { dataIssue(F, R, 'reply has no choice above it'); return; }
      if (fx.act.length) dataIssue(F, R, 'effects/journal on a reply are ignored — put them on the choice');
      lastChoice.r.push(ln);
    } else dataIssue(F, R, `unknown type "${r.type}" (use line, choice, reply)`);
  });
  return steps;
}
function compileEntries(file, text, metaCols) {
  return entries(csvObjects(file, text)).map(e => {
    const m = { id: e.id, steps: compileSteps(e), _file: file, _row: e.meta._row };
    metaCols.forEach(c => m[c] = (e.meta[c] || '').trim());
    if (m.if) parseCond(m.if, file, m._row);
    if (m.day && !/^\d+(\s*-\s*\d+)?$/.test(m.day)) dataIssue(file, m._row, `day "${m.day}" should be a number like 3 or a range like 2-14`);
    return m;
  }).filter(m => m.steps.length);   // an entry with nothing written yet doesn't exist
}
function compileData(texts) {
  DATA_ISSUES.length = 0; DATA_EMPTY = 0;
  const d = { source: DD.source };
  d.session = compileEntries('session', texts.session, ['girl', 'kind', 'layer', 'trigger', 'if']);
  d.session.forEach(e => {
    e.girl = e.girl.toLowerCase(); e.kind = e.kind.toLowerCase(); e.trigger = e.trigger.toUpperCase();
    if (!['intro', 'outro', 'react', 'break', 'quiz', 'overload'].includes(e.kind)) dataIssue(e._file, e._row, `kind "${e.kind}" should be intro, outro, react, break, quiz or overload`);
    if (e.trigger && !['WIN_HIGH', 'WIN_LOW', 'PERFECT_HIGH', 'PERFECT_LOW', 'FAIL_MOVES', 'FAIL_TIME'].includes(e.trigger)) dataIssue(e._file, e._row, `trigger "${e.trigger}" is not one of WIN_HIGH, WIN_LOW, PERFECT_HIGH, PERFECT_LOW, FAIL_MOVES, FAIL_TIME`);
  });
  d.morning = compileEntries('morning', texts.morning, ['day', 'if', 'group', 'once']);
  d.boss = compileEntries('night_boss', texts.night_boss, ['kind', 'girl', 'day', 'if']);
  d.boss.forEach(e => { e.girl = e.girl.toLowerCase(); e.kind = e.kind.toLowerCase(); if (!['opening', 'ask', 'farewell', 'extra', 'closing'].includes(e.kind)) dataIssue(e._file, e._row, `kind "${e.kind}" should be opening, ask, farewell, extra or closing`); });
  const lines = {}; compileEntries('night_lines', texts.night_lines, []).forEach(e => lines[e.id] = e);
  d.nightIdx = csvObjects('night_index', texts.night_index).map(r => {
    const starts = (r.starts || 'girl').toLowerCase();
    if (!['girl', 'me'].includes(starts)) dataIssue(r._file, r._row, `starts "${r.starts}" should be girl or me`);
    if (r.if) parseCond(r.if, r._file, r._row);
    if (!lines[r.id]) DATA_EMPTY++;   // planned but not written yet
    return { id: r.id, girl: (r.girl || '').toLowerCase(), order: +r.order || 0, by: starts === 'me' ? 'me' : 'girl', layer: +r.layers_broken || 0, if: r.if || '', _row: r._row };
  }).filter(c => lines[c.id]);
  d.nightIdx.forEach((c, i) => c._i = i);
  d.nightIdx.sort((a, b) => a.order - b.order || a._i - b._i);
  Object.keys(lines).forEach(id => { if (!d.nightIdx.some(c => c.id === id || id.startsWith(c.id + '_')))   // vel_morse_yes: a follow-up the code plays
 dataIssue('night_lines', lines[id]._row, `"${id}" is not listed in night_index, so it never plays`); });
  d.night = lines;
  d.first = compileEntries('first_message', texts.first_message, ['girl', 'day', 'if']);
  d.first.forEach(e => e.girl = e.girl.toLowerCase());
  d.ending = {}; compileEntries('act5_ending', texts.act5_ending || '', ['section']).forEach(e => d.ending[e.id] = e);
  d.journal = csvObjects('journal', texts.journal).map(r => {
    const kind = (r.kind || 'entry').toLowerCase();
    if (!['entry', 'ending_few', 'ending_many', 'ps'].includes(kind)) dataIssue(r._file, r._row, `kind "${r.kind}" should be entry, ending_few, ending_many or ps`);
    if (r.if) parseCond(r.if, r._file, r._row);
    if (r.day && !/^\d+(\s*-\s*\d+)?$/.test(r.day)) dataIssue(r._file, r._row, `day "${r.day}" should be a number like 3 or a range like 2-14`);
    if (!r.text) DATA_EMPTY++;
    return { id: r.id || 'j' + r._row, kind, day: r.day || '', if: r.if || '', text: (isVI() && r.text_vi) || r.text || '' };
  }).filter(j => j.text);
  d.news = newsRows(texts.news);   // Newsie.exe (src/apps2.js)
  return d;
}
function loadScript(src) { return new Promise((ok, no) => { const el = document.createElement('script'); el.src = src; el.onload = ok; el.onerror = no; document.head.appendChild(el); }); }
// the writers' workbook: one sheet per dialogue table
async function fetchWorkbook() {
  const r = await fetch('data/dialogue.xlsx', { cache: 'no-cache' }).catch(() => null);
  if (!r || !r.ok) return null;
  const buf = await r.arrayBuffer();
  if (!window.XLSX) await loadScript('vendor/xlsx.full.min.js').catch(() => loadScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js')).catch(() => null);
  if (!window.XLSX) { dataIssue('dialogue.xlsx', 0, 'could not load the Excel reader, so the built-in copy is used'); return null; }
  const wb = XLSX.read(buf, { type: 'array' }), out = {};
  CSV_FILES.forEach(n => { const ws = wb.Sheets[n]; if (ws && ws['!ref']) { ws['!ref'] = ws['!ref'].replace(/^[A-Z]+\d+/, 'A1'); out[n] = XLSX.utils.sheet_to_csv(ws, { blankrows: true }); } });
  return out;
}
async function loadDialogueData() {
  const texts = { ...CSV_EMBED }; let src = 'built-in copy';
  if (/^https?:$/.test(location.protocol)) {
    const wb = await fetchWorkbook().catch(e => { dataIssue('dialogue.xlsx', 0, 'could not read the workbook: ' + e.message); return null; });
    if (wb) {
      Object.assign(texts, wb);
      const miss = CSV_FILES.filter(n => !wb[n]);
      src = 'data/dialogue.xlsx' + (miss.length ? ` (sheets not found: ${miss.join(', ')}; built-in copy used for those)` : '');
    } else {
      const got = await Promise.all(CSV_FILES.map(n => fetch(`data/${n}.csv`, { cache: 'no-cache' }).then(r => r.ok ? r.text() : null).catch(() => null)));
      const live = CSV_FILES.filter((n, i) => got[i] != null);
      got.forEach((t, i) => { if (t != null) texts[CSV_FILES[i]] = t; });
      if (live.length) src = `data/*.csv (${live.join(', ')})` + (live.length < CSV_FILES.length ? ' + built-in copy' : '');
    }
  }
  DD_TEXTS = dlgApply(texts); uiLoad(DD_TEXTS.ui);
  DD = compileData(DD_TEXTS); DD.source = src + (dlgCount() ? ` + ${dlgCount()} edits from the dialogue editor` : '');
  dlgDbInit(); revealDbInit();
  const check = /[?&]check\b/.test(location.search);
  if (DATA_ISSUES.length) console.warn('Dialogue data problems:', DATA_ISSUES);
  if (DATA_ISSUES.length || check) showDataReport();
}
function showDataReport() {
  const n = DATA_ISSUES.length;
  const sum = `source: ${DD.source}\nsession: ${DD.session.length} entries · morning: ${DD.morning.length} · night_boss: ${DD.boss.length} · night chats: ${DD.nightIdx.length} · first messages: ${DD.first.length} · journal pages: ${DD.journal.length}\n${DATA_EMPTY} blank rows (not written yet) skipped.\n\n`;
  const body = n ? `${n} problem${n > 1 ? 's' : ''} found. Rows with problems are skipped or may play oddly.\n\n` + DATA_ISSUES.map(x => `${x.file}  row ${x.row}:  ${x.msg}`).join('\n') : 'No problems found. ♡';
  // wait until the desktop is actually visible, then put the report on top
  const iv = setInterval(() => {
    if (['setup', 'lock', 'boot', 'blackout'].some(id => document.getElementById(id))) return;
    clearInterval(iv);
    setTimeout(() => { openNote('csvcheck', 'dialogue_check.txt', esc(sum + body).replace(/\n/g, '<br>')); focusWin('note:csvcheck'); }, 1500);
  }, 500);
}

/* ---------- turning compiled entries into playable dialogue ---------- */
function tplVars(extra) {
  const left = LAST_DAY - S.day + 1, pts = availableToday().map(k => GIRLS[k].name);
  return { name: ROOKIE(), day: S.day, days_left: TL(`${left} day${left === 1 ? '' : 's'}`, `${left} ngày`), kpi: KPI(), patients: pts.length ? pts.join(', ') : TL('nobody', 'không ai'), ...docVars(extra && extra.g), e4: S.flags.trix_e4 || 0, e4keys: 2 * (S.flags.trix_e4 || 0), ...extra };
}
const tpl = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
// compiled steps -> seq() steps, with {vars} filled in
function playSteps(steps, extra, mapAct) {
  // {doc}: how the speaker calls you (a line with its own "who" uses that girl's word)
  const v = tplVars(extra), vv = l => l.who && DOC[l.who] ? { ...v, ...docVars(l.who) } : v;
  const L = l => l.who ? [l.who, (l.emo ? `{${l.emo}}` : '') + tpl(l.text, vv(l))] : (l.emo ? `{${l.emo}}` : '') + tpl(l.text, v);
  const A2 = acts => acts.map(a => a.action === 'JOURNAL' ? { ...a, value: (mapAct ? mapAct(tpl(a.value, v)) : tpl(a.value, v)) } : a);
  const out = steps.map(st => ({ lines: st.lines.map(L), act: A2(st.act), pause: st.pause,
    choices: st.choices && st.choices.map(c => ({ t: tpl(c.t, v), req: c.cond ? { cond: c.cond } : undefined, act: A2(c.act), r: c.r.map(L) })) }));
  return out.length ? out : [{ lines: [] }];
}
function dayMatch(spec, d) {
  if (!spec) return true;
  const m = /^(\d+)\s*(?:-\s*(\d+))?$/.exec(spec); if (!m) return false;
  return m[2] ? d >= +m[1] && d <= +m[2] : d === +m[1];
}
const pickRnd = a => a[Math.random() * a.length | 0];
// session ----------------------------------------------------
function sesEntries(g, kind, f) { return DD.session.filter(e => e.girl === g && e.kind === kind && (!f || f(e)) && cond(e.if)); }
function sesSteps(g, kind, f) { const e = pickRnd(sesEntries(g, kind, f)); return e ? playSteps(e.steps, { g }) : null; }
// intros/outros can belong to a stage of her story: layer "1" (Boss's role still on), "2" (her passion is out), "3", "2-3"; blank = any
function stageOk(e, g) {
  const v = String(e.layer == null ? '' : e.layer).trim(); if (!v) return true;
  const st = Math.min(3, ((S.g[g] && S.g[g].layer) || 0) + 1), m = /^(\d)\s*(?:-\s*(\d))?$/.exec(v);
  return m ? st >= +m[1] && st <= +(m[2] || m[1]) : true;
}
function sesIntro(g) { return sesSteps(g, 'intro', e => stageOk(e, g)) || [{ lines: ['{neutral}...'] }]; }
function sesOutro(g) { return sesSteps(g, 'outro', e => stageOk(e, g)) || [{ lines: ['{neutral}bye.'] }]; }
function sesBreak(g, layer) { return sesSteps(g, 'break', e => +e.layer === layer) || [{ lines: ['{surprised}...something just came off.'] }]; }
function triggerOf(res) {
  if (res.failed) return res.why === 'moves' ? 'FAIL_MOVES' : 'FAIL_TIME';
  const high = res.tier === 'S' || res.tier === 'A', perfect = res.moves <= res.k;
  return (perfect ? 'PERFECT_' : 'WIN_') + (high ? 'HIGH' : 'LOW');
}
const FILLER = { lines: ['...'], choices: [{ t: 'Still with me?', r: ['mhm.'] }, { t: 'Take a breath.', r: ['ok.'] }] };   // its two questions are in the ui sheet
const QUIZ_CHANCE = .3;
function pickPool(g, res) {
  const work = Math.min(3, S.g[g].layer + 1), trig = triggerOf(res);
  let arr = sesEntries(g, 'react', e => (!e.layer || +e.layer === work) && e.trigger === trig);
  if (!arr.length) arr = sesEntries(g, 'react', e => (!e.layer || +e.layer === work) && !e.trigger);
  const out = arr.length ? playSteps(pickRnd(arr).steps, { g }) : [FILLER];
  const quiz = sesEntries(g, 'quiz');
  if (quiz.length && !res.failed && Math.random() < QUIZ_CHANCE) {
    const q = playSteps(pickRnd(quiz).steps, { g }); q.forEach(st => { if (st.choices) st.choices.sort(() => Math.random() - .5); }); out.push(...q);
  }
  return out;
}
// mornings ----------------------------------------------------
function morningSteps(day) {
  const steps = [], groups = {};
  DD.morning.forEach(e => {
    if (!dayMatch(e.day, day) || !cond(e.if)) return;
    const once = /^(y|yes|1|true|x)$/i.test(e.once);
    if (once && S.flags['once_' + e.id]) return;
    if (e.group) { if (groups[e.group]) return; groups[e.group] = true; }
    if (once) S.flags['once_' + e.id] = true;
    steps.push(...playSteps(e.steps));
  });
  return steps.length ? steps : [{ lines: [] }];
}
function briefDialogue() { return seq('boss', 'boss', morningSteps(1), 'BRIEF_DONE'); }
function morningDialogue() { return seq('boss', 'boss', morningSteps(S.day), 'MORNING_DONE'); }
// boss at night ------------------------------------------------
function bossEntries(kind, g) { return DD.boss.filter(e => e.kind === kind && (!g || !e.girl || e.girl === g) && dayMatch(e.day, S.day) && cond(e.if)); }
function bossBest(kind, g) { // her own > anyone's; a set day > any day
  let best = null, bs = -1;
  bossEntries(kind, g).forEach(e => { const s = (e.girl ? 2 : 0) + (e.day ? 1 : 0); if (s > bs) { bs = s; best = e; } });
  return best;
}
function bossQ(g, gone) {
  const name = GIRLS[g].name, ask = bossBest('ask', g);
  const steps = ask ? playSteps(ask.steps, { girl: name }, gone ? t => 'Her last day · ' + t : null) : [{ lines: [TL(`How was ${name} today?`, `Hôm nay ${name} thế nào?`)] }];
  if (gone) { const fw = bossBest('farewell', g); if (fw) steps[0].lines = playSteps(fw.steps, { girl: name }).flatMap(s => s.lines); }
  return steps;
}
function startBossNight() {
  if (S.active || !S.night.bossPending) return;
  S.night.bossPending = false;
  const steps = [], op = bossBest('opening');
  if (op) steps.push(...playSteps(op.steps));
  [...new Set([...S.todayWorked, ...S.todayFixed])].forEach(g => steps.push(...bossQ(g, false)));
  bossEntries('extra').forEach(e => steps.push(...playSteps(e.steps)));
  steps.push(...bossNewsSteps());
  const cl = bossBest('closing'); if (cl) steps.push(...playSteps(cl.steps));
  steps.push(...reckoningEve());
  runDialogue(seq('boss', 'boss', steps.length ? steps : [{ lines: [] }], 'BOSS_NIGHT_DONE'));
}
// Boss's journal: every night question has a warm and a cold answer; nights left unanswered count as missed
const jtAllWarm = () => { const j = S.jt || {}; return (j.warm || 0) > 0 && !j.cold && !j.missed; };
const jtAllCold = () => { const j = S.jt || {}; return (j.cold || 0) > 0 && !j.warm && !j.missed; };
/* Boss's one puzzle (v140): once two girls are past layer 2, Boss asks if you care about the outside world.
   You say you keep up with the news; she asks what's interesting out there today: today's Newsie cover story is right.
   Right: Boss mails a wallpaper pack (Settings ▸ Wallpaper). Wrong: she asks again another night. */
function bossNewsSteps(force) {
  if (!force && (S.flags.boss_news_ok || PLAYABLE.filter(g => (S.g[g].layer || 0) >= 2).length < 2)) return [];
  const F = newsFront(), d = newsDay(), others = F.map((_, i) => i).filter(i => i !== d - 1).sort(() => Math.random() - .5).slice(0, 2);
  const opts = [d - 1, ...others].sort(() => Math.random() - .5);
  return [
    { lines: [TL('Unrelated question.', 'Hỏi ngoài lề nhé.'), TL("Do you care about the outside world at all? Or are you planning to work in hospitals forever?", 'Cậu có quan tâm gì tới thế giới bên ngoài không? Hay định làm việc ở mấy cái bệnh viện mãi?'), TL('Is the dental plan really that attractive? lol', 'Gói bảo hiểm nha khoa hấp dẫn đến thế thật à? lol')],
      choices: [{ t: TL('Oh, I keep up with the news, you know.', 'Ôi, tôi vẫn cập nhật tin tức bình thường mà.'), r: [TL('Do you, now.', 'Thật không đấy.'), TL("Then tell me. What's interesting out there today?", 'Vậy thử nói xem. Hôm nay ngoài kia có gì hay?')] }] },
    { lines: [], choices: opts.map(i => ({ t: F[i][2], act: [{ action: 'BOSS_NEWS', value: i === d - 1 ? 1 : 0 }],
      r: i === d - 1 ? [TL('...Huh. You actually read it.', '...Hừm. Cậu đọc thật à.'), TL("Okay. You're not completely lost to the dental plan.", 'Được rồi. Cậu chưa hoàn toàn bị gói nha khoa nuốt chửng.'), TL("I'm sending you something. Your desktop looks like a waiting room.", 'Tôi gửi cậu một thứ. Desktop của cậu trông như phòng chờ bệnh viện.')]
        : [TL('...That was days ago. lol', '...Tin đó từ mấy hôm trước rồi. lol'), TL("Read the news, newbie. I'll ask again some other night.", 'Đọc báo đi, tân binh. Hôm khác tôi hỏi lại.')] })) },
  ];
}
function bossNewsAnswer(ok) {
  if (!ok || S.flags.boss_news_ok) return;
  S.flags.boss_news_ok = true;
  setTimeout(() => sendMail({ from: 'boss', subject: TL('for your desk', 'cho cái desktop của cậu'), body: TL("You passed the outside-world quiz. Barely.\n\nHere. Wallpapers. Your desktop looks like a waiting room.\nStart ▸ Settings ▸ Wallpaper.\n\nThe last one was taken here. Don't ask.\n\n— Boss", "Cậu qua bài kiểm tra thế giới bên ngoài rồi. Suýt soát.\n\nĐây. Hình nền. Desktop của cậu trông như phòng chờ.\nStart ▸ Cài đặt ▸ Hình nền.\n\nTấm cuối chụp ở đây. Đừng hỏi.\n\n— Boss"), atts: [{ kind: 'pack', name: 'Wallpapers.pak' }] }), 1500);
}
/* Prim's puzzle (v140, needs Snap.exe from Vel): a photo of something she made, taken in the dark */
function primSnapSend() {
  S.snaps = S.snaps || []; if (!S.snaps.includes('prim')) S.snaps.push('prim');
  const m = { who: 'prim', text: '📷 lastnight.jpg', t: clockStr() }; S.logs.prim.push(m); appendMsg('prim', m);
  toast('Snap.exe', TL('<b>lastnight.jpg</b> saved to Snap.exe. It\'s very dark.', 'Đã lưu <b>lastnight.jpg</b> vào Snap.exe. Ảnh rất tối.'), () => launchApp('Snap.exe', () => openSnap('prim')));
  save();
}
function primSnapSeen() { if (S.flags.prim_photo_seen) return; S.flags.prim_photo_seen = true; save(); renderAllChoices(); }
/* Prim's last night: the third option (after the personal log) */
function primTruth() { const e = DD.night.prim_reckoning_truth; if (e) runDialogue(seq('prim', 'prim', playSteps(e.steps, { g: 'prim' }), 'NONE')); }
function primOffline() { const m = { who: 'sys', text: TL('prim is offline', 'prim đã offline'), t: clockStr() }; S.logs.prim.push(m); appendMsg('prim', m); S.flags.prim_offline = true; save(); renderBuddies(); }
// all-cold journal: Prim says what she thinks of you, then she is gone from Yappy and Profiles
async function primErase() {
  glitch('hard'); SFX.glitch && SFX.glitch(.8);
  await wait(REDUCED ? 200 : 900);
  S.flags.prim_erased = true; if (yapCh === 'prim') yapCh = 'boss';
  try { closeWin('yap'); } catch (e) { }
  if (WINS.profiles) closeWin('profiles');
  save(); refresh();
}

// girls at night ------------------------------------------------
function nightList(g) { return DD.nightIdx.filter(c => c.girl === g); }
function nightConvo(g) {
  const st = S.g[g], list = nightList(g);
  if (!st.ntDone) st.ntDone = list.slice(0, st.nt || 0).map(c => c.id);
  // the last night always has her "tomorrow is the reckoning" chat
  const rk = list.find(x => x.id === g + '_reckoning');
  if (S.day >= LAST_DAY && rk && DD.night[rk.id]) return st.ntDone.includes(rk.id) ? null : { id: rk.id, by: rk.by, steps: g === 'prim' && jtAllCold() && DD.night.prim_reckoning_cold ? DD.night[rk.id].steps.slice(0, -1).concat(DD.night.prim_reckoning_cold.steps) : DD.night[rk.id].steps };
  const tq = timedQFor(g); if (tq) return { id: tq[0], by: 'girl', tq: true };
  // her "heart" chat (hidden in layer 2) and Prim's songs chat come first as soon as they're open
  const pri = list.find(x => /_(heart|songs|snap)$/.test(x.id) && !st.ntDone.includes(x.id) && st.layer >= x.layer && cond(x.if));
  if (pri) return { id: pri.id, by: pri.by, steps: DD.night[pri.id].steps };
  const c = list.find(x => !st.ntDone.includes(x.id) && !/_(reckoning|heart|songs|snap)$/.test(x.id));
  if (!c || st.layer < c.layer || !cond(c.if)) return null;
  return { id: c.id, by: c.by, steps: DD.night[c.id].steps };
}
function nightAvail(g) { return S.phase === 'night' && PLAYABLE.includes(g) && !S.g[g].gone && S.g[g].sessions > 0; }
// the girl you worked with today writes to you at night, and she can't be ignored (Boss can)
function nightMust(g) { return nightAvail(g) && (S.todayWorked || []).includes(g) && !S.night.with.includes(g) && !!nightConvo(g); }
// two girls a night, in all. The one you worked with today has to be one of them (she writes first)
const nightSlots = g => NIGHT_CHATS - (PLAYABLE.some(k => k !== g && nightMust(k)) ? 1 : 0);
function canNightChat(g) { return nightAvail(g) && (S.night.chats < nightSlots(g) || nightMust(g)) && !S.night.with.includes(g) && !S.active && !!nightConvo(g); }
function girlWaiting(g) { const c = nightConvo(g); return nightAvail(g) && c && (c.by === 'girl' || nightMust(g)) && !S.night.with.includes(g); }
function nightChatWhyNot(g) {
  if (S.g[g].gone) return `${GIRLS[g].name} left the facility.`;
  if (S.active) return 'Waiting… another conversation is active.';
  if (S.night.with.includes(g) || !nightConvo(g)) return '';
  if (S.night.chats >= nightSlots(g)) return S.night.chats >= NIGHT_CHATS ? 'It\'s late. Get some sleep.' : 'Talk to today\'s patient first.';
  return '';
}
function startNightChat(g) {
  if (!canNightChat(g)) return;
  const c = nightConvo(g);
  S.night.chats++; S.night.with.push(g); S.g[g].ntDone.push(c.id); S.g[g].nt = S.g[g].ntDone.length;
  S.unread[g] = 0;
  if (c.tq) { S.tqNext = c.id; runDialogue(seq(g, g, [{ lines: TIMED_QS[c.id].intro }], 'TIMED_Q')); }
  else runDialogue(seq(g, g, playSteps(c.steps, { g }), 'NONE'));
  renderBuddies(); renderIcons();
}

/* ---------------- mail, apps, mementos ---------------- */
// one reward per gate: layer 1 → her software, layer 2 → her memento (it does something), layer 3 → a letter. All arrive at night.
const MEMENTOS = {   // every memento does something in her memories. layer 2 → her memento, layer 3 → its upgrade (same slot)
  'tracing_paper.mem': { ic: 'thread', from: 'Prim', desc: 'Unlocks Undo in anomalies (Z): 20 a day. Undo is free, but time already spent stays spent.' },
  'hourglass.mem': { ic: 'hourglass', from: 'Trix', desc: 'Resetting an anomaly costs no time: 10 free resets in each anomaly.' },
  'lucky_d20.mem': { ic: 'dice', from: 'Paige', desc: 'One input in five costs no time. Roll with it.' },
  'dog_tag.mem': { ic: 'tag', from: 'Vel', desc: 'Walking on a map costs half: every other step is free.' },
  // layer 3: the same gift, as she really is (replaces the layer-2 one in MementoBox; the old name still counts)
  'repeat_sign.mem': { ic: 'repeat', from: 'Prim', up: 'tracing_paper.mem', desc: 'Undo in anomalies: 50 a day, and each undo gives back the minute that step cost.' },
  'chess_clock.mem': { ic: 'chessclock', from: 'Trix', up: 'hourglass.mem', desc: 'Resetting an anomaly never costs time.' },
  'loaded_d20.mem': { ic: 'loaded', from: 'Paige', up: 'lucky_d20.mem', desc: 'One input in three costs no time. It was always loaded.' },
  'field_compass.mem': { ic: 'compass', from: 'Vel', up: 'dog_tag.mem', desc: 'Walking on a map costs nothing.' },
};
const MEM_UP = Object.fromEntries(Object.entries(MEMENTOS).filter(([, v]) => v.up).map(([k, v]) => [v.up, k]));   // base → upgrade
const memShown = () => Object.keys(MEMENTOS).filter(k => !MEMENTOS[k].up);   // one slot per girl: show the upgrade once you have it
const REWARD = {
  prim: {
    1: { subject: 'a little friend', subject_vi: 'một người bạn nhỏ', body_vi: 'bác sĩ,\n\ncảm ơn bác sĩ vì hôm nay. cảm giác như được cởi ra một chiếc áo khoác chưa bao giờ là của tôi.\nboss muốn tôi vẽ mấy thứ dễ thương. nên tôi giữ cô tiên nhỏ trên desktop này làm mẫu. cô ấy chẳng bao giờ ngồi yên đủ lâu để tôi vẽ.\ngiờ cô ấy là của bác sĩ. cô ấy thích giúp đỡ lắm. bấm vào cô ấy nhé.\n\n— prim', body: '{doc},\n\nthank you for today. it felt like taking off a coat that was never mine.\nboss wanted me to draw cute things. so i kept this little desktop fairy around as a model. she never sits still long enough to draw.\nshe\'s yours now. she likes to help. click her.\n\n— prim', atts: [{ kind: 'app', name: 'Pixie.exe' }] },
    2: { subject: 'something i traced', body: 'i kept the tracing paper. if a line goes wrong you just lift it off and start that bit again.\nyou don\'t have to get everything right the first time. i never do.\n\n— prim', atts: [{ kind: 'mem', name: 'tracing_paper.mem' }] },
    3: { subject: 'for you', body: 'boss says i faced everything.\n\ni drew you once. not traced. drew. it was bad. i tore it up.\nmaybe i\'ll draw you again. maybe.\n\np.s. the tracing paper was the old me. this is the real one: a repeat sign. go back as many times as you need.\n\n— p.', atts: [{ kind: 'mem', name: 'repeat_sign.mem' }] },
  },
  trix: {
    1: { subject: 'you\'re going to need this', subject_vi: 'rồi bác sĩ sẽ cần cái này', body: 'you answer like someone who has never converted a unit in their life, {doc}. here. UnitConv.\n\n— t', body_vi: '{doc} trả lời như người chưa từng đổi đơn vị lần nào trong đời. đây. UnitConv.\n\n— t', atts: [{ kind: 'app', name: 'UnitConv.exe' }] },
    2: { subject: 'spare time', body: 'found an hourglass in my head. it flips itself when you go back a step.\ntake it. i don\'t make mistakes, so i don\'t need it.\n\n— t', atts: [{ kind: 'mem', name: 'hourglass.mem' }] },
    3: { subject: 'gg', body: 'that was the last layer. q.e.d.\n\nyou covered more squares than i expected. that\'s a compliment. don\'t frame it.\nthe hourglass was cute. here\'s a real chess clock. your clock stops when you start over.\n\n— t', atts: [{ kind: 'mem', name: 'chess_clock.mem' }] },
  },
  paige: {
    1: { subject: 'pick a card', body: 'counsellor,\n\nwhen boss made me "the mystic" she told me to study tarot and all that. i found this app for drawing cards. it\'s kind of fun, honestly. the subject just isn\'t really me.\nbut it also flips coins and rolls dice. so i kept it lmao. you keep it too.\n\n— p.', atts: [{ kind: 'app', name: 'Fortune.exe' }] },
    2: { subject: 'loaded', body: 'my lucky d20. it\'s not loaded. probably.\nroll it when you\'re in my head. sometimes the dice are kind.\n\n— paige', atts: [{ kind: 'mem', name: 'lucky_d20.mem' }] },
    3: { subject: 'stay', body: 'you didn\'t leave halfway.\nnobody ever didn\'t leave halfway.\nok. it was loaded. here\'s the real one. the house always wins, and now you\'re the house.\n\n— p', atts: [{ kind: 'mem', name: 'loaded_d20.mem' }] },
  },
  vel: {
    1: { subject: 'pics 4 u', subject_vi: 'ảnh nè', body: 'boss gave me this photo app. \'take more selfies, fashion queen\' 💅\nso i did. like 3. then i found the night vision filter. green n grainy, like real NVGs\nnow i just look at my room in the dark lol\nits urs now. try it at night\n\n— vel 🫡', body_vi: 'boss cho tui cái app chỉnh ảnh này. \'chụp selfie nhiều vô, nữ hoàng thời trang\' 💅\nnên tui chụp. tầm 3 tấm. xong tui tìm ra cái filter nhìn đêm. xanh lè lốm đốm, y như kính nhìn đêm thiệt\ngiờ tui toàn soi phòng trong bóng tối lol\ngiờ app là của u. thử vô ban đêm nha\n\n— vel 🫡', atts: [{ kind: 'app', name: 'Snap.exe' }] },
    2: { subject: 'dog tag', body: 'my dog tag. its fake obvs lol\nwear it in my head. u walk lighter w/ it. trust\n\n— vel', atts: [{ kind: 'mem', name: 'dog_tag.mem' }] },
    3: { subject: 'mission complete', body: 'all clear.\nthx for not giving up on the gray days.\nthe tag was fake. this compass isnt. u know the way now, walk free\n\n— v', atts: [{ kind: 'mem', name: 'field_compass.mem' }] },
  },
};

const APPICON = { 'Snap.exe': 'cam', 'Newsie.exe': 'news', 'Pixie.exe': 'pixie', 'UnitConv.exe': 'conv', 'MusicBox.exe': 'note', 'Fortune.exe': 'tarot' };
function sendMail(m) {
  m.id = 'm' + S.mail.length; m.read = false; m.day = S.day; m.t = clockStr();
  if (m.att) { m.atts = [m.att]; delete m.att; }
  (m.atts || []).forEach(a => a.got = false);
  S.mail.unshift(m); S.flags.mailPing = true;   // unread mail shakes the icon (no sound) until DiveMail is opened
  toast('DiveMail', `New mail from <b>${esc(WHO[m.from] ? WHO[m.from].name : m.from)}</b>: ${esc(m.subject)}`, () => openMail(m.id));
  save(); refresh();
}
let mailSel = null;
function openMail(id) {
  if (S.flags.mailPing) { S.flags.mailPing = false; renderIcons(); }
  if (typeof id === 'string') mailSel = id;
  openWin('mail', { title: 'DiveMail', icon: 'mail', w: 600, h: 460, x: 190, y: 40, render: (b, rec) => { addUpd(rec, renderMail); } });
  renderMail();
}
function renderMail() {
  const w = WINS.mail; if (!w) return; const b = w.body;
  if (!mailSel && S.mail[0]) mailSel = S.mail[0].id;
  const m = S.mail.find(x => x.id === mailSel);
  if (m && !m.read) { m.read = true; save(); setTimeout(renderIcons, 0); }
  const list = S.mail.map(x => `<button class="mitem${x.id === mailSel ? ' sel' : ''}${x.read ? '' : ' unread'}" data-id="${x.id}">${avHTML(x.from)}<b>${esc(x.subject)}</b><span>${esc(nameOf(x.from))}${S.flags.probation ? ' · Day ' + x.day : ''}</span></button>`).join('') || '<div class="status-line">Inbox empty.</div>';
  let view = '<div class="status-line">Select a message.</div>';
  if (m) {
    const atts = (m.atts || []).map((a, i) => {
      const isMem = a.kind === 'mem', isPack = a.kind === 'pack', ic = isMem ? MEMENTOS[a.name].ic : isPack ? 'wall' : (APPICON[a.name] || 'exe');
      return `<div class="att">${icon(ic)}<div><b>${esc(a.name)}</b><small>${isMem ? 'memento · ' + esc(MEMENTOS[a.name].desc) : isPack ? TL('wallpaper pack · unlocks Settings ▸ Wallpaper', 'gói hình nền · mở khoá Cài đặt ▸ Hình nền') : 'software · installs to your desktop'}</small></div>${a.got ? '<span class="chip ok">✓ downloaded</span>' : `<button class="btn primary" data-dl="${i}">Download</button>`}</div>`;
    }).join('');
    const card = m.card ? `<div class="postcard"><div class="stamp">${esc(m.card.stamp)}</div>${esc(m.card.text)}</div>` : '';
    view = `<h3>${esc(m.subject)}</h3><div class="from">${avHTML(m.from)}<span>from <b>${esc(nameOf(m.from))}</b></span></div><div class="body">${esc(m.body)}</div>${card}${atts}`;
  }
  b.innerHTML = `<div class="mail"><div class="mail-list sunk">${list}</div><div class="mail-view sunk">${view}</div></div>`;
  $$('.mitem', b).forEach(x => x.onclick = () => { SFX.click(); mailSel = x.dataset.id; renderMail(); });
  $$('[data-dl]', b).forEach(x => x.onclick = () => download(m, +x.dataset.dl));
}
function download(m, i = 0) {
  const a = m && m.atts && m.atts[i]; if (!a || a.got) return; a.got = true;
  if (a.kind === 'app') {
    renderMail();
    installApp(a.name).then(() => {
      if (!S.apps.includes(a.name)) { S.apps.push(a.name); S.appDay = S.appDay || {}; S.appDay[a.name] = S.day; }   /* install day (Newsie counts its issues from it) */ toast('Installed', `<b>${esc(a.name)}</b> is on your desktop.`); save(); refresh();
      if (a.name === 'MusicBox.exe') launchApp('MusicBox.exe', () => { MB.vibe = true; mbSave(); openMusicBox(); MB.vibe = true; mbSave(); mbPlay(mbVibeTrack().id); });   // it boots first, then plays
      else if (a.name === 'Pixie.exe') launchApp(a.name, () => { if (!PIX.on) pixieOn(); });   // every new app opens itself once it's installed
      else if (typeof KIT_OPEN !== 'undefined' && KIT_OPEN[a.name]) launchApp(a.name, KIT_OPEN[a.name]);
    });
    SFX.item(); save(); return;
  }
  else if (a.kind === 'pack') { S.flags.wallpapers = true; SFX.item(); toast(TL('Wallpapers', 'Hình nền'), TL('<b>Wallpapers</b> unlocked. Start ▸ Settings ▸ Wallpaper.', 'Đã mở khoá <b>hình nền</b>. Start ▸ Cài đặt ▸ Hình nền.'), openSettings); }
  else { if (!hasMem(a.name)) S.mementos.push(a.name); const up = MEMENTOS[a.name].up; toast('MementoBox', up ? `<b>${esc(up)}</b> → <b>${esc(a.name)}</b> (upgraded). ${esc(MEMENTOS[a.name].desc)}` : `<b>${esc(a.name)}</b> added. ${esc(MEMENTOS[a.name].desc)}`, openMBox); }
  SFX.item(); save(); refresh(); renderMail();
}

function openMBox() {
  openWin('mbox', {
    title: 'MementoBox', icon: 'box', w: S.flags.chamber ? 760 : 520, h: S.flags.chamber ? 460 : 400, x: 210, y: 40, render: (b, rec) => {
      // test chamber: a catalogue of every memento (layer 2 and its layer-3 upgrade, side by side)
      if (S.flags.chamber) { b.innerHTML = `<div class="mbox">${memShown().flatMap(k => [k, MEM_UP[k]]).map(k => { const v = MEMENTOS[k]; return `<div class="mem bevel">${icon(v.ic)}<b>${esc(k)}</b><span>${esc(v.desc)}</span><small>from ${esc(v.from)} · ${v.up ? 'layer 3 (upgrade)' : 'layer 2'} · story only</small></div>`; }).join('')}</div>`; return; }
      const r = () => { b.innerHTML = `<div class="mbox">${memShown().map(k => [hasMem(MEM_UP[k]) ? MEM_UP[k] : k, MEMENTOS[hasMem(MEM_UP[k]) ? MEM_UP[k] : k]]).map(([k, v]) => hasMem(k) ? `<div class="mem bevel">${icon(v.ic)}<b>${esc(k)}</b><span>${esc(v.desc)}</span><small>from ${esc(v.from)} · active</small></div>` : `<div class="mem bevel empty">${icon('box')}<b>???.mem</b><small>empty slot</small></div>`).join('')}</div>`; };
      addUpd(rec, r); r();
    }
  });
}
const ATLAS = [['Eiffel Tower', 'Paris, France', '330 m of iron. Not in Rome.'], ['Mount Everest', 'Nepal / China border', '8,849 m. There is no Swiss side.'], ['Santorini', 'Greece', 'Blue domes, white walls, a lot of cats.'], ['Reykjavik', 'Iceland', 'Northernmost capital of a sovereign state.'], ['Kyoto', 'Japan', 'Over 1,600 temples.'], ['Angkor Wat', 'Siem Reap, Cambodia', 'Largest religious monument on Earth.'], ['Lisbon', 'Portugal', 'Seven hills and yellow trams.'], ['Istanbul', 'Türkiye', 'One city, two continents.'], ['Machu Picchu', 'Cusco region, Peru', '2,430 m above sea level.'], ['Marrakech', 'Morocco', 'The red city.'], ['Hanoi', 'Vietnam', 'Old Quarter: 36 streets.'], ['Patagonia', 'Argentina & Chile', 'Wind up to 120 km/h.'], ['Trans-Siberian Railway', 'Moscow → Vladivostok', '9,289 km.'], ['Venice', 'Italy', '118 small islands.']];
// Paige's tarot table: black velvet, candlelight, a card that flips, a coin that spins, a die that rolls.
// The 22 Major Arcana live in ARCANA (src/extras.js). While Trix's tarot question is running, the deck "knows":
// every draw shows the card for the opponent she just asked about.
const DIE_PIPS = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
function openFortune() {
  S.used = S.used || {}; S.used['Fortune.exe'] = true; save();
  openWin('fortune', { title: 'Fortune.exe', icon: 'tarot', w: 340, h: 500, x: 280, y: 40, skin: true, render: b => {
    b.innerHTML = `<div class="ftx"><div class="ftx-head"><span class="ftx-candle"><i></i></span><b>Fortune</b><span class="ftx-candle"><i></i></span></div>
      <div class="ftx-stage"><div class="ftx-card" id="ft-card"><div class="ftx-back"><span>✦</span></div><div class="ftx-front"><small id="ft-n"></small><span class="ftx-sig" id="ft-s"></span><b id="ft-t"></b><p id="ft-x"></p></div></div>
        <div class="ftx-coin" id="ft-coinv" hidden><span class="coin"><b>?</b></span><b id="ft-cr"></b></div>
        <div class="ftx-coin" id="ft-diev" hidden><span class="ftx-die" id="ft-die">⚀</span><b id="ft-dr"></b></div></div>
      <div class="ftx-btns"><button class="ftb" id="ft-draw">✧ draw a card</button><button class="ftb" id="ft-coin">◐ flip a coin</button><button class="ftb" id="ft-dice">⚄ roll a die</button></div>
      <div class="ftx-foot">for entertainment only · no refunds</div></div>`;
    const card = $('#ft-card', b), cv = $('#ft-coinv', b), dv = $('#ft-diev', b);
    const show = el => { card.hidden = el !== card; cv.hidden = el !== cv; dv.hidden = el !== dv; };
    $('#ft-draw', b).onclick = () => {
      SFX.pop(); show(card); card.classList.remove('up');
      setTimeout(() => { const k = tarotRigged() ?? (Math.random() * ARCANA.length | 0), c = ARCANA[k];
        $('#ft-n', b).textContent = c.n; $('#ft-s', b).textContent = c.sig; $('#ft-t', b).textContent = c.name; $('#ft-x', b).textContent = c.desc;
        card.classList.add('up'); SFX.tick(); }, 380);
    };
    $('#ft-coin', b).onclick = () => {
      SFX.pop(); show(cv); const c = $('.coin', cv), r = Math.random() < .5 ? 'HEADS' : 'TAILS';
      c.classList.add('spin'); $('b', c).textContent = '?'; $('#ft-cr', b).textContent = 'flipping…';
      setTimeout(() => { c.classList.remove('spin'); $('b', c).textContent = r[0]; $('#ft-cr', b).textContent = r + ' · the coin doesn\'t care.'; SFX.tick(); }, REDUCED ? 100 : 1300);
    };
    $('#ft-dice', b).onclick = () => {
      SFX.pop(); show(dv); const d = $('#ft-die', b), r = 1 + (Math.random() * 6 | 0); let t = 0;
      $('#ft-dr', b).textContent = 'rolling…'; d.classList.add('roll');
      const iv = setInterval(() => { d.textContent = DIE_PIPS[Math.random() * 6 | 0]; if (++t > (REDUCED ? 1 : 10)) { clearInterval(iv); d.classList.remove('roll'); d.textContent = DIE_PIPS[r - 1]; $('#ft-dr', b).textContent = `${r} · 1 in 6. always.`; SFX.tick(); } }, 110);
    };
  } });
}
// Atlas.exe, a field atlas: olive canvas cover, stencil type, a spinning compass, pinned index cards
function openAtlas() {
  S.used = S.used || {}; S.used['Atlas.exe'] = true; save();
  openWin('atlas', { title: 'Atlas.exe', icon: 'atlas', w: 400, h: 500, x: 260, y: 40, skin: true, render: b => {
    b.innerHTML = `<div class="atx"><div class="atx-head"><div class="atx-compass" aria-hidden="true"><i></i><span>N</span></div><div><b>ATLAS</b><small>FIELD EDITION · VOL. 1</small></div><span class="atx-stamp">FIELD<br>COPY</span></div>
      <label class="atx-search"><span>SEARCH //</span><input id="atlas-q" placeholder="eiffel, everest…" autocomplete="off" aria-label="Search a place"></label>
      <div class="atx-list" id="atlas-l"></div><div class="atx-foot">every traveller needs a map ✦</div></div>`;
    const coord = s => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return `${(h % 90)}°${(h >> 8) % 60}′${h % 2 ? 'N' : 'S'} · ${(h >> 4) % 180}°${(h >> 12) % 60}′${(h >> 3) % 2 ? 'E' : 'W'}`; };
    const r = () => { const q = $('#atlas-q', b).value.toLowerCase();
      const hits = ATLAS.filter(a => !q || a.join(' ').toLowerCase().includes(q));
      $('#atlas-l', b).innerHTML = hits.length ? hits.map((a, i) => `<div class="atx-card" style="--r:${(i % 3 - 1) * .6}deg"><i class="atx-pin"></i><b>${esc(a[0])}</b><span>${esc(a[1])}</span><p>${esc(a[2])}</p><small>${coord(a[0])}</small></div>`).join('') : '<div class="atx-none">NO RECORD. CHECK SPELLING.</div>'; };
    $('#atlas-q', b).addEventListener('input', r); r();
  } });
}

/* =========================================================
   DAY LOOP · morning half → break → afternoon half → night → shut down
   Autosave only at the start of each part (no save slots).
   ========================================================= */
const met = g => !!(S.met && S.met[g]);
// every girl you've met is there every day, until the last one; you pick who to work with (one session at a time)
const complete = k => S.g[k].layer >= 3;
function availableToday() { if (reckoning()) return S.flags.rkFiles && S.phase === 'day' && !(S.g.ray && S.g.ray.layer >= 1) ? ['ray'] : []; if (SPECIAL[S.day] === 'showcase' || !S.flags.briefed || S.phase !== 'day' || S.dayOver) return []; if ((S.todayWorked || []).length) return [];   // one patient a day: once her session is over, the work day is over
  return PLAYABLE.filter(k => met(k) && S.day >= GIRLS[k].from && !complete(k)); }
function checkpoint(at) {
  S.at = at;
  if (S.flags.chamber) return;   // the test chamber's sandbox never touches the real save
  const cp = JSON.parse(JSON.stringify({ ...S, active: null, queue: [], dyn: {}, session: null }));
  cp.logs.session = []; cp.tmpChat = null;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(cp)); } catch (e) { }
  const f = $('#saveflag'); if (f) { f.classList.add('on'); clearTimeout(saveTimer); saveTimer = setTimeout(() => f.classList.remove('on'), 1400); }
}
// a real-looking login / lock screen between parts of the day
function lockScreen(sub, btn = 'Log in') {
  return new Promise(res => {
    const el = document.createElement('div'); el.id = 'lock';
    const dl = S.flags.probation ? `Probation · day ${S.day} of ${LAST_DAY}` : '';
    el.innerHTML = `<div class="lk"><div class="lk-time">Day ${S.day || 1} ${S.phase === 'night' ? '☾' : '☀'}</div><div class="lk-date">${esc(dl)}</div>
      <div class="lk-user"><img class="av" src="${S.player ? S.player.avatar : ''}" alt=""><b>${esc(S.player ? S.player.name : '')}</b><span>${esc(sub)}</span>
      <button class="btn primary" id="lk-go">${esc(btn)} ▸</button></div></div>`;
    document.body.appendChild(el); SFX.chime();
    const b = $('#lk-go', el); b.focus();
    b.onclick = () => { auInit(); if (AU.ctx && AU.ctx.state === 'suspended') AU.ctx.resume(); sfxStartup(); el.classList.add('out'); setTimeout(() => { el.remove(); loginTidy(); autoMusicBox(); res(); }, REDUCED ? 0 : 350); };
  });
}
// the music player is always open when the computer is (once it's installed)
// logging in starts clean: windows from before are closed; apps running in the background (MusicBox) sit in the taskbar
function loginTidy() {
  Object.keys(WINS).forEach(id => { if (id !== 'music') closeWin(id); });
  if (WINS.music && !WINS.music.tray) WINS.music.el.hidden = true;
  renderTasks();
}
function autoMusicBox() {
  if (!S.apps || !S.apps.includes('MusicBox.exe') || WINS.music || (typeof FIN_MUSIC !== 'undefined' && FIN_MUSIC.active)) return;
  openMusicBox(); if (WINS.music) { WINS.music.el.hidden = true; renderTasks(); }   // it starts with the computer, minimised
}
function closeWorkWins() { Object.keys(WINS).forEach(id => { if (!['yap', 'mail', 'mbox', 'reset', 'music'].includes(id) && !id.startsWith('note:')) closeWin(id); }); }
async function beginMorning() {
  S.phase = 'day'; S.mins = DAY_START; S.dayOver = false; S.todayLayers = 0; S.todayFixed = []; S.todayWorked = [];
  S.night = { chats: 0, with: [], bossPending: false, bossDone: false };
  checkpoint('am');
  closeWorkWins(); applyAtmos(); refresh();
  await lockScreen('Good morning');
  dayMail();
  openYap('boss');
  runDialogue(morningDialogue());
}
// #announcements: a read-only Yappy channel where DIVE posts the big days
function postNews(text) {
  S.logs.news = S.logs.news || []; const m = { who: 'news', text, t: clockStr() }; S.logs.news.push(m);
  if (typeof liveViews === 'function' && liveViews('news').length) appendMsg('news', m); else S.unread.news = (S.unread.news || 0) + 1;
  toast('Yappy Yappy', '<b>#announcements</b> · ' + esc(text.split('\n')[0])); renderBuddies(); renderIcons();
}
const NEWS_AHEAD = {
  5: 'SAVE THE DATE 🎨\nHOBBY SHOWCASE in 5 days (day 12). Every patient will present one piece of their own.\nPatients usually bring what they feel sure of. Counsellors: a little encouragement goes a long way.',
  1: 'REMINDER 🎨\nHOBBY SHOWCASE is tomorrow. No sessions on the day.\nIf a patient has something she really loves, tonight is the night to tell her it\'s worth showing.',
};
// Postcard Day (day 7): [as Boss's role, as herself]
const POSTCARDS = {
  prim: [{ subject: 'postcard', body: 'boss made us write one.', text: 'to: a gallery in paris\nfrom: room 01\nmy drawings will hang\nthere someday.\n(boss said.)', stamp: '♡' },
         { subject: 'postcard', body: 'boss made us write one.', text: 'to: the sea (19.3 km?)\nfrom: room 01\ni\'ll hum you\na song someday.', stamp: '♡' }],
  trix: [{ subject: 'postcard (mandatory)', body: 'here.', text: 'to: twitchcon\nfrom: E-Queen ✧\ngg see u there :3\n(boss wrote the :3)', stamp: '♞' },
         { subject: 'postcard (mandatory)', body: 'here.', text: 'to: any room with\na whiteboard.\nthat is all.', stamp: '♞' }],
  paige: [{ subject: 'postcard', body: 'keep it. or don\'t. 50/50.', text: 'to: prague, at midnight\nthe candles are lit.\nthe cards say: soon.', stamp: '☾' },
          { subject: 'postcard', body: 'keep it. or don\'t. 50/50.', text: 'to: anyone who stays.\n(odds: low.\ni\'m betting anyway.)', stamp: '⚄' }],
  vel: [{ subject: 'postcard!!', body: 'srry my handwritting is bad lol', text: 'to: milan fashion week 💅\nfrom: ur fashion queen\nsee u on the runway!!', stamp: '✦' },
        { subject: 'postcard!!', body: 'srry my handwritting is bad lol', text: 'to: the range\nwish u were here\n(here = the range) 🫡', stamp: '★' }],
};
const QUAKE_NEWS = [
  'SEISMIC NOTICE ⚠\nA minor tremor was recorded today. No damage reported. Please continue working.',
  'SEISMIC NOTICE ⚠\nA second, stronger tremor was recorded today. Exits remain closed for your safety. Patients are being monitored.',
  'SEISMIC NOTICE ⚠\nTremor #3 recorded. Power fluctuations are expected. Save your work often.',
  'SEISMIC NOTICE ⚠\nTremor #4 recorded. Epicentre: unknown. Depth: 0 km.\nThe building is fine.',
];
const NEWS = {
  postcard: 'POSTCARD DAY 📮\nEveryone writes a postcard to somewhere they would go if they could leave. Cards will be delivered to your inbox.\nReminder: nobody leaves.',
  inspection: 'INSPECTION DAY 🗂\nInspectors from upstairs are on site today. Keep your workstation tidy and your answers short.\nPlease do not mention the seismic activity.',
  showcase: 'HOBBY SHOWCASE 🎨\nNo sessions today. Every patient presents one piece. Open Showcase.exe to visit the exhibition.',
};
function dayMail() {
  const d = S.day;
  const pre = NEWS_AHEAD[SHOWCASE_DAY - d];   // the showcase is announced ahead so there's time to help them
  if (pre && !S.flags['newsAhead' + d]) { S.flags['newsAhead' + d] = true; postNews(pre); }
  if (NEWS[SPECIAL[d]] && !S.flags['news' + d]) { S.flags['news' + d] = true; postNews(NEWS[SPECIAL[d]]); }
  if (SPECIAL[d] === 'postcard') {
    sendMail({ from: 'boss', subject: 'Greetings from Santorini!', body: 'Wish you were here. (You are not. Nobody is. Rules are rules.)', card: { text: 'Dear rookie,\nThe sea is so blue it hurts.\nThe cats followed me all\nthe way to Oia.\n— Boss', stamp: 'LOCAL MAIL\n0 km' } });
    // every girl here writes one: the role Boss gave her until layer 1 breaks, herself after
    PLAYABLE.forEach(g => {
      if (!onSite(g) || !met(g)) return;
      const real = (S.g[g].layer || 0) >= 1, c = POSTCARDS[g][real ? 1 : 0];
      S.flags[`pc_${g}_${real ? 'true' : 'role'}`] = true;
      sendMail({ from: g, subject: c.subject, body: c.body, card: { text: c.text, stamp: c.stamp } });
    });
    if (!S.journal.some(j => j.text.startsWith('Postcard Day. I wrote'))) S.journal.push({ day: d, text: 'Postcard Day. I wrote to Santorini again. I always write to Santorini.' });
  }
  if (SPECIAL[d] === 'inspection') sendMail({ from: 'dive', subject: 'Inspection report', body: `D____ I___________ & V______ E_________ — internal report\n\nemendation progress:   ${layersTotal()}/${kpiMax()}\noperator vitals:       unstable\nhost vitals:           declining (${S.quakes} seismic events)\n\nThis message was not meant for you. Please delete it.` });
}
// new patients only exist for the player once they've said something
function newPatientsToday() {
  PLAYABLE.forEach(g => {
    if (g === 'prim' || GIRLS[g].from > S.day || met(g)) return;
    const e = DD.first.find(x => x.girl === g && x.day && dayMatch(x.day, S.day) && cond(x.if)) || DD.first.find(x => x.girl === g && x.day);
    const steps = e ? playSteps(e.steps, { g }) : [{ lines: [TL('{neutral}hi. you\'re the new counsellor.', '{neutral}chào. bác sĩ là người mới à.')] }];
    if (g === 'paige') coinFlip(steps);
    setTimeout(() => { S.met[g] = true; S.flags.ping = 'brain'; runDialogue(seq(g, g, steps, 'NONE')); refresh(); }, 2500);
  });
}
// Paige asks "heads or tails?" the first time; the coin is really tossed (50/50)
function coinFlip(steps) {
  const coin = Math.random() < .5 ? 'Heads.' : 'Tails.';
  const part = id => { const e = DD.first.find(x => x.id === id); return e ? playSteps(e.steps, { g: 'paige' }) : []; };
  const flat = st => st.flatMap(x => x.lines || []);
  const win = part('paige_coin_win'), lose = part('paige_coin_lose');
  const act = (ok) => [{ action: 'SET_FLAG', value: ok ? 'paige_lucky' : 'paige_unlucky' }];
  steps.push({ lines: [], choices: ['Heads.', 'Tails.'].map(t => ({ t, r: flat(t === coin ? win : lose), act: act(t === coin) })) });
  return steps;
}
function afterMorning() {
  if (SPECIAL[S.day] === 'showcase') { openShowcase(); return; }
  S.flags.ping = 'brain'; refresh();
  newPatientsToday();
  if (QUAKE_DAYS.includes(S.day) && !S.flags['quake' + S.day]) setTimeout(earthquake, 12000);
}
function earthquake() {
  if (S.flags['quake' + S.day]) return; S.flags['quake' + S.day] = true; S.quakes++;
  const app = $('#app'); app.classList.remove('quake'); void app.offsetWidth; app.classList.add('quake'); SFX.rumble();
  setTimeout(() => app.classList.remove('quake'), 1400);
  applyAtmos();
  setTimeout(() => postNews(QUAKE_NEWS[Math.min(S.quakes, QUAKE_NEWS.length) - 1].replace('{t}', clockStr())), 2200);   // #announcements reports every tremor
  const L = {
    1: ['Whoa! Little wobble. Totally normal. Happens in Tokyo every Tuesday.', 'Reminder: nobody leaves the building until every patient is fixed. House rules.'],
    2: ['Okay that one was bigger. I was in Kathmandu for one like this. Kinda. Spiritually.', 'Keep working. The faster they\'re fixed, the faster the floor stops dancing.'],
    3: ['Lights flickered. Don\'t panic. Santiago gets these all the time. Chile, right? Yes. Chile.', '...I said don\'t panic. I\'m not panicking. You\'re panicking.'],
    4: ['That one cracked the wallpaper.', 'No jokes this time. Work faster, rookie. Please.'],
  }[S.quakes] || ['Again.'];
  setTimeout(() => runDialogue(seq('boss', 'boss', [{ lines: L }])), 1600);
}
async function goNight() {
  if (S.phase === 'night') return;
  if (S.session) closeSession(true);
  if (S.active || S.queue.length) { S.flags.nightAfter = true; return; }
  S.phase = 'night'; S.mins = 22 * 60 + 14;
  S.night = { chats: 0, with: [], bossPending: true, bossDone: false };
  checkpoint('night');
  Object.keys(WINS).forEach(id => { if (id !== 'music') closeWin(id); });   // the night starts on a clean desktop: everything closes but MusicBox
  applyAtmos(); refresh();
  await lockScreen('Shift over');
  if (S.day === 1 && !S.flags.policyMail && !D12()) {   // the demo keeps 'nobody leaves' for Boss to drop on day 2
 S.flags.policyMail = true; sendMail({ from: 'dive', subject: TL('Facility policy', 'Quy định của cơ sở'), body: TL('Welcome to the DIVE facility.\n\n1. Staff and patients may not leave the premises until all treatments are complete.\n2. During seismic events, remain indoors.\n3. Do not discuss your training. You have completed it.\n\n— DIVE Administration', 'Chào mừng đến với cơ sở DIVE.\n\n1. Nhân viên và bệnh nhân không được rời khỏi khuôn viên cho đến khi mọi đợt điều trị hoàn tất.\n2. Khi có động đất, hãy ở yên trong nhà.\n3. Không bàn về khoá đào tạo của bạn. Bạn đã hoàn thành nó.\n\n— Ban Quản lý DIVE') }); }
  if (S.mailQueue && S.mailQueue.length) { const q = S.mailQueue; S.mailQueue = []; for (const m of q) { sendMail(m); await wait(700); } }
  S.unread.boss = (S.unread.boss || 0) + 1;
  PLAYABLE.forEach(g => { if (girlWaiting(g)) S.unread[g] = (S.unread[g] || 0) + 1; });
  SFX.chime(); SFX.vibrate(); refresh();   // Yappy stays closed and shakes until you open it
  toast('Yappy Yappy', '<b>Boss</b> sent you a message.');
  for (const g of PLAYABLE.filter(nightMust)) { await wait(900); SFX.vibrate(); toast('Yappy Yappy', `<b>${esc(GIRLS[g].name)}</b> sent you a message.`); }
}
setInterval(() => { if (S.flags && S.flags.nightAfter && !S.active && !S.queue.length && !S.session) { S.flags.nightAfter = false; goNight(); } }, 800);
/* Start ▸ Shut down. At night it ends the night. In the day it ends the work day only once she's run out of
   stamina; before that the company says no. */
// every refusal to shut down shows the same single line (v125)
const SHUT_NO = () => TL("Your work is being monitored. There's still work to finish", 'Công việc của bạn đang được giám sát. Vẫn còn việc chưa xong');
function shutRefuse() { SFX.buzz(); toast('DIVE OS', esc(SHUT_NO())); }
function startShutDown() {
  if (S.flags.ended) return;
  if (S.phase === 'night') { if (S.active || PLAYABLE.some(nightMust)) { shutRefuse(); return; } shutDown(); return; }
  // in the day: Shut down ends the work day (so does End session in Fix-it)
  if (!reckoning() && !S.flags.briefed) { shutRefuse(); return; }
  if (S.active && S.active.ch !== 'session') { shutRefuse(); return; }
  if (S.session && S.session.g !== 'ray') { dropSessionTalk(); if (typeof owClose === 'function') owClose(); runDialogue(seq('session', S.session.g, sesOutro(S.session.g), 'SES_CLOSE')); return; }
  S.dayOver = true;
  powerDown().then(bo => { goNight(); setTimeout(() => bo.remove(), 350); });   // the work day ends the same way: chime + fade to black
}
async function shutDown() {
  if (S.phase !== 'night' || S.active || S.flags.ended) return;
  const owed = PLAYABLE.filter(nightMust);
  if (owed.length) { shutRefuse(); return; }
  if (S.night.bossPending && [...S.todayWorked, ...S.todayFixed].length) { S.jt = S.jt || { warm: 0, cold: 0, missed: 0 }; S.jt.missed++; }   // a night of Boss's questions left unanswered
  S.night.bossPending = false;   // if Boss wasn't answered tonight, that night simply has no section in the journal
  DD.journal.filter(j => j.kind === 'entry' && dayMatch(j.day, S.day) && cond(j.if)).forEach(j => {
    if (!S.journal.some(x => x.rid === j.id)) S.journal.push({ day: S.day, text: tpl(j.text, tplVars()), rid: j.id, ray: true });
  });
  const bo = await powerDown();
  if (DEMO && S.day >= DEMO_LAST_DAY) { S.flags.demoDone = true; checkpoint('demo_end'); demoEnd(); bo.remove(); return; }
  if (S.day >= LAST_DAY) { await wait(REDUCED ? 100 : 300); bo.remove(); await beginReckoning(); return; }
  await wait(REDUCED ? 100 : 400); bo.remove();
  S.day++;
  await beginMorning();
}

/* =========================================================
   FIX-IT (patient list)
   ========================================================= */
function openBrain() { if (S.flags.ping === 'brain') { S.flags.ping = null; renderIcons(); } openWin('brain', { title: 'Fix-it', icon: 'wrench', w: 760, h: 560, x: 100, y: 20, render: (b, rec) => { addUpd(rec, renderBrain); renderBrain(); } }); }
// the patient select screen: tall masked portraits like a fighting game's character select.
// Not met yet: not shown. Met but never picked: a silhouette. Picked before: her portrait.
const SEL_COL = { prim: '#ff7eb6', trix: '#ff4d5e', paige: '#a46bff', vel: '#ffd23f', ray: '#e8e4ee' };
function selPortrait(k) {
  if (ART[k]) return `<img class="sel-img" src="${ART[k].body}" alt="">`;
  const c = SEL_COL[k] || '#bbb';   // no art yet: a drawn stand-in figure in her colour
  return `<svg class="sel-img fig" viewBox="0 0 80 170" aria-hidden="true"><ellipse cx="40" cy="30" rx="17" ry="19" fill="${c}"/><path d="M20 30 Q18 6 40 6 Q62 6 60 30 L64 60 L54 44 L26 44 L16 60 Z" fill="${c}" opacity=".75"/><path d="M18 58 Q40 46 62 58 L68 120 L12 120 Z" fill="${c}"/><rect x="22" y="118" width="14" height="48" rx="5" fill="${c}"/><rect x="44" y="118" width="14" height="48" rx="5" fill="${c}"/></svg>`;
}
function renderBrain() {
  const w = WINS.brain; if (!w) return; const b = w.body;
  const night = S.phase === 'night', sp = SPECIAL[S.day];
  const shown = reckoning() ? (S.flags.rkFiles ? ['ray'] : []) : PLAYABLE.filter(k => met(k));
  const info = k => {
    const st = S.g[k] || { layer: 0 };
    if (k !== 'ray' && complete(k)) return { status: 'every layer faced', ok: true, dim: true };
    if (S.session && S.session.g === k) return { status: 'in session', go: true };
    if (night) return { status: 'resting' };
    if (sp === 'showcase') return { status: 'showcase today' };
    if (S.dayOver) return { status: 'exhausted' };
    if (S.session) return { status: 'waiting' };
    if (availableToday().includes(k)) return { status: 'ready', dive: true };
    return { status: 'resting' };
  };
  if (!shown.includes(S.selPick)) S.selPick = shown.find(k => info(k).dive || info(k).go) || null;
  const cards = shown.map(k => {
    const G = GIRLS[k], st = S.g[k] || { layer: 0 }, I = info(k), sil = k !== 'ray' && !(st.sessions > 0);
    const pips = k === 'ray' ? '' : `<div class="pips">${[0, 1, 2].map(i => `<span class="pip${st.layer > i ? '' : ' off'}"></span>`).join('')}</div>`;
    return `<button class="sel${sil ? ' sil' : ''}${I.dim ? ' dim' : ''}${S.selPick === k ? ' on' : ''}${I.dive || I.go ? ' can' : ''}" data-pick="${k}" style="--c:${SEL_COL[k] || '#ccc'}" aria-label="${esc(G.name)} · ${esc(I.status)}">
      <span class="sel-mask">${selPortrait(k)}${sil ? '<span class="sel-q">?</span>' : ''}</span>
      <span class="sel-plate"><b>${sil ? '???' : esc(G.name)}</b><small>${esc(G.id)}</small>${pips}<i class="${I.ok ? 'ok' : ''}">${esc(I.status)}</i></span></button>`;
  }).join('') || '<div class="status-line">No patients assigned yet.</div>';
  const pk = S.selPick && info(S.selPick);
  const part = night ? 'Closed until 09:00' : sp === 'showcase' ? 'Hobby Showcase' : S.dayOver ? 'Work day over · Start ▸ Shut down' : `Work day · stamina ${staminaPct()}%`;
  b.innerHTML = `<div class="bd selscr"><div class="bd-head"><div><div class="day">${S.flags.probation ? 'Day ' + S.day : 'Fix-it'}</div><div class="ph">${esc(part)}</div></div><div class="sel-title">SELECT YOUR PATIENT<small class="sel-one">one patient a day</small></div></div>
    <div class="sel-row">${cards}</div>
    <div class="bd-foot">${S.flags.ended ? '<button class="btn primary" id="bd-new">New game</button>' : night ? `<button class="btn" id="bd-sleep" ${S.active ? 'disabled' : ''}>Shut down for the night</button>` : sp === 'showcase' ? '<button class="btn" id="bd-show">Open Showcase.exe</button>'
      : pk && pk.go ? `<button class="btn primary sel-go" data-go="${S.selPick}">Return to ${esc(GIRLS[S.selPick].name)} ▶</button>` : pk && pk.dive ? `<button class="btn primary sel-go" data-dive="${S.selPick}">DIVE · ${esc(GIRLS[S.selPick].name)} ▶</button>` : ''}</div></div>`;
  $$('[data-pick]', b).forEach(x => { x.onclick = () => { SFX.tick(); S.selPick = x.dataset.pick; renderBrain(); }; x.ondblclick = () => { const I = info(x.dataset.pick); if (I.dive) startSession(x.dataset.pick); }; });
  $$('[data-dive]', b).forEach(x => x.onclick = () => { SFX.click(); startSession(x.dataset.dive); });
  $$('[data-go]', b).forEach(x => x.onclick = () => { focusWin('feed'); focusWin('fixit'); focusSessionChat(); });
  const s = $('#bd-sleep', b); if (s) s.onclick = () => { SFX.click(); shutDown(); };
  const sh = $('#bd-show', b); if (sh) sh.onclick = openShowcase;
  const nw = $('#bd-new', b); if (nw) nw.onclick = confirmReset;
}

/* =========================================================
   SHOWCASE DAY
   ========================================================= */
/* Showcase (day 12): each girl shows what Boss made her "for". If you reached her hidden layer-2 chat and told her to
   live her own passion (flag:<g>_true), she brings the real thing instead. Prim never submits anything. */
const trueTo = g => !!S.flags[g + '_true'];
function drawExhibit(c, g, good) {
  const x = c.getContext('2d'), W = 160, H = 120; x.clearRect(0, 0, W, H);
  const R = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); }, T = (t, a, b, f = '11px VT323, monospace', col = '#4a2d6e') => { x.font = f; x.fillStyle = col; x.fillText(t, a, b); };
  if (g === 'prim') {   // an empty frame
    R('#f3eef8', 0, 0, W, H); x.strokeStyle = '#b9a3dc'; x.setLineDash([4, 3]); x.strokeRect(20, 14, 120, 80); x.setLineDash([]);
    x.textAlign = 'center'; T('(nothing submitted)', 80, 58, '10px monospace', '#9a8ab0'); x.textAlign = 'left'; return;
  }
  if (g === 'trix') {
    if (good) { R('#2f5a46', 0, 0, W, H); R('#e9e2c8', 22, 10, 116, 100); R('#c9bfa0', 79, 10, 2, 100);
      ['∀ε ∃δ', '|x−a|<δ', '⇒ |f−f(a)|<ε', '', 'Lemma 4', 'QED'].forEach((l, i) => T(l, 25, 26 + i * 14, '8px monospace', '#2a2a2a'));
      ['1.e4 e5', '2.Nf3 Nc6', '3.Bb5 a6', '', '1-0 ♞'].forEach((l, i) => T(l, 84, 26 + i * 14, '8px monospace', '#2a2a2a')); }
    else { R('#ffd3ea', 0, 0, W, H); R('#fff', 12, 12, 64, 80); x.fillStyle = '#ff5fa8'; x.beginPath(); x.arc(44, 46, 18, 0, 7); x.fill(); T('peace ✌', 22, 84, '11px VT323, monospace');
      R('#3a3a44', 84, 22, 66, 56); T('RANKED', 92, 38, '11px VT323, monospace', '#ddd'); T('IRON IV', 90, 58, '16px VT323, monospace', '#9a9aa8'); T('0 LP', 104, 72, '10px VT323, monospace', '#aaa'); }
    return;
  }
  if (g === 'paige') {
    if (good) { R('#1d1424', 0, 0, W, H); R('#2e6b45', 10, 10, 140, 100);
      [[40, 50, '#c0303c'], [64, 44, '#111'], [88, 50, '#e8e2d0'], [112, 44, '#6a3fb0'], [52, 78, '#111'], [76, 82, '#c0303c'], [100, 78, '#e8e2d0']].forEach(([a, b, col]) => { x.fillStyle = col; x.beginPath(); x.arc(a, b, 11, 0, 7); x.fill(); x.strokeStyle = '#d8b04a'; x.lineWidth = 2; x.setLineDash([3, 3]); x.beginPath(); x.arc(a, b, 8, 0, 7); x.stroke(); x.setLineDash([]); x.fillStyle = '#d8b04a'; x.fillRect(a - 2, b - 2, 4, 4); });
      T('house of p. · set 1', 32, 104, '9px monospace', '#d8b04a'); }
    else { R('#2a1a33', 0, 0, W, H); [[18, 30, -8], [62, 24, 4], [104, 32, 12]].forEach(([a, b, rot]) => { x.save(); x.translate(a + 18, b + 30); x.rotate(rot * Math.PI / 180); R('#efe6d0', -18, -30, 36, 60); R('#c9bfa0', -14, -26, 28, 52); x.restore(); });
      T('TEH TOWER', 14, 106, '9px monospace', '#efe6d0'); T('(upside down)', 82, 106, '9px monospace', '#9a8ab0'); }
    return;
  }
  if (g === 'vel') {
    if (good) { R('#22303a', 0, 0, W, H); R('#5a3c22', 14, 58, 108, 8); R('#3a3a40', 70, 54, 80, 6); R('#2a2a2e', 120, 52, 30, 10); R('#5a3c22', 30, 66, 20, 18);
      for (let i = 0; i < 10; i++) R('#d8b04a', 20 + i * 12, 60, 2, 2);
      T('M1 GARAND · 1:4', 40, 100, '9px monospace', '#d8e0e8'); }
    else { R('#fff3c4', 0, 0, W, H); x.fillStyle = '#ff8cc6'; x.beginPath(); x.moveTo(60, 20); x.lineTo(100, 20); x.lineTo(112, 44); x.lineTo(104, 46); x.lineTo(102, 96); x.lineTo(58, 96); x.lineTo(56, 46); x.lineTo(48, 44); x.closePath(); x.fill();
      x.strokeStyle = '#4a2d6e'; x.lineWidth = 1; x.setLineDash([2, 2]); x.beginPath(); x.moveTo(60, 30); x.lineTo(98, 34); x.moveTo(62, 70); x.lineTo(96, 62); x.moveTo(52, 44); x.lineTo(56, 48); x.stroke(); x.setLineDash([]);
      R('#4a2d6e', 104, 40, 10, 4); T('sleeve sewn shut', 44, 112, '10px VT323, monospace'); }
  }
}
function openShowcase() {
  openWin('show', { title: 'Showcase.exe', icon: 'gallery', w: 820, h: 400, x: 110, y: 20, render: (b, rec) => { addUpd(rec, renderShowcase); } });
  renderShowcase();
}
const SHOW_CAP = {
  prim: ['Prim · "the illustrator" — nothing submitted.', 'Prim · "the illustrator" — nothing submitted. (her songs stay in her room)'],
  trix: ['Trix · "the streamer" — a selfie and her rank: Iron IV.', 'Trix · her notebook: proofs, and a chess game she won in her head.'],
  paige: ['Paige · "the mystic" — a tarot spread. One card is spelled wrong.', 'Paige · "house of p." — a set of poker chips she designed.'],
  vel: ['Vel · "the fashion queen" — a dress she sewed. One sleeve is sewn shut.', 'Vel · a 1:4 M1 Garand model. Every screw painted.'],
};
function renderShowcase() {
  const w = WINS.show; if (!w) return; const b = w.body;
  const here = PLAYABLE.filter(k => met(k));
  S.exhibit = S.exhibit || {}; here.forEach(g => { if (!S.exhibit[g]) S.exhibit[g] = { kind: trueTo(g) ? 'real' : 'half', day: S.day }; });
  b.innerHTML = `<div class="show">${here.map(g => `<div class="exh bevel"><div class="who">${avHTML(g)}<b>${esc(GIRLS[g].name)}</b></div><canvas width="160" height="120" data-g="${g}"></canvas>
     <div class="cap">${esc(SHOW_CAP[g][trueTo(g) ? 1 : 0])}</div>${S.show[g] ? '<span class="chip ok">✓ talked</span>' : `<button class="btn primary" data-talk="${g}" ${S.active ? 'disabled' : ''}>Talk about it</button>`}</div>`).join('')}</div>`;
  $$('canvas', b).forEach(c => drawExhibit(c, c.dataset.g, trueTo(c.dataset.g)));
  $$('[data-talk]', b).forEach(x => x.onclick = () => { SFX.click(); showTalk(x.dataset.talk); });
}
function showTalk(g) {
  if (S.active) return;
  openYap(g);
  const good = trueTo(g), mark = v => A.show(g, v);
  const D = {
    prim: S.flags.prim_music
      ? { lines: ['{shy}i didn\'t submit anything.', '{shy}the thing i actually make doesn\'t fit on a wall.'], choices: [
        { t: 'I know. That\'s okay.', r: ['{shy}...thank you for knowing.'], act: [mark('true')] },
        { t: 'Boss will be upset.', r: ['{sad}boss is always upset with me.'], act: [mark('true')] }] }
      : { lines: ['{sad}i didn\'t submit anything.', '{sad}i tried to draw. it was just lines going nowhere.'], choices: [
        { t: 'Next time, then.', r: ['{sad}...maybe.'], act: [mark('empty')] },
        { t: 'You don\'t have to be "the illustrator".', r: ['{surprised}...then what am i?'], act: [mark('empty')] }] },
    trix: good
      ? { lines: ['{shy}so. it\'s my notebook. the real one.', 'the inspectors stared at lemma 4 for ten minutes. nobody got it. i don\'t care.'], choices: [
        { t: 'It\'s beautiful.', r: ['{shy}...it\'s correct. that\'s better than beautiful.', '{happy}but thanks.'], act: [mark('true')] },
        { t: 'Explain lemma 4 to me.', r: ['{happy}okay. sit down. this will take forty minutes.'], act: [mark('true')] }] }
      : { lines: ['behold. a selfie. and my rank. iron four.', '{angry}boss said the gamer girl should do gamer girl things.'], choices: [
        { t: 'Very on-brand.', r: ['{neutral}ikr. kill me. jk.'], act: [mark('asked')] },
        { t: 'You look bored.', r: ['{angry}because i am bored.'], act: [mark('asked')] }] },
    paige: good
      ? { lines: ['{shy}house of p. set number one.', 'weighted. 11.5 grams each. the skulls are hand-cut.'], choices: [
        { t: 'Deal me in.', r: ['{happy}...first hand\'s free. after that i take everything.'], act: [mark('true')] },
        { t: 'You should sell these.', r: ['{surprised}...and let them leave? no.'], act: [mark('true')] }] }
      : { lines: ['tarot. three cards. the tower, the moon, the star.', '{sad}i spelled "the" wrong on one. nobody will notice.'], choices: [
        { t: 'Very mysterious.', r: ['{neutral}that\'s the job.'], act: [mark('asked')] },
        { t: 'You hate this, don\'t you.', r: ['{sad}...the house always wins.'], act: [mark('asked')] }] },
    vel: good
      ? { lines: ['{happy}OK LOOK. m1 garand. 1:4. every. single. screw.', 'the bolt even moves!! dont touch it tho'], choices: [
        { t: 'That\'s incredible.', r: ['{shy}...ur the first person who didnt say "why".'], act: [mark('true')] },
        { t: 'How long did it take?', r: ['{happy}3 gray days n 1 rly good one lol'], act: [mark('true')] }] }
      : { lines: ['{happy}tadaaa fashion!! i made a dress', '{sad}...the sleeve is sewn shut. i couldnt fix it'], choices: [
        { t: 'It\'s cute anyway.', r: ['{sad}ya. cute. thats me'], act: [mark('asked')] },
        { t: 'Is this what you wanted to make?', r: ['{neutral}what i want doesnt matter. im the fashion girl'], act: [mark('asked')] }] },
  };
  runDialogue(seq(g, g, [D[g]], 'SHOW_DONE'));
}

/* =========================================================
   SESSION · a short chat in session_<girl>.tmp, then a neural scan, then her mind as a map (src/world.js)
   ========================================================= */
function startSession(g) {
  if (S.session || S.phase !== 'day' || S.active || !availableToday().includes(g)) return;
  closeWin('brain');
  const st = S.g[g]; st.sessions++;
  S.session = { g, emo: 'neutral', scanned: false };
  if (!S.todayWorked.includes(g)) S.todayWorked.push(g);
  S.logs.session = [{ who: 'sys', text: `*** session_${g}.tmp created · ${GIRLS[g].id} connected ***`, t: clockStr() }];
  save(); glitch('soft');
  sessionLayout(g);
  refresh();
  // she talks first; the scan only starts once the chat is done
  if (g === 'ray') { yapCh = 'boss'; setViewCh('yap', 'boss'); renderBuddies(); sessionScan(); return; }   // no small talk on the last day; Ray talks in her own chat
  // Paige: heads or tails before every session; call it right and the session runs on a lucky streak
  if (g === 'paige') { runDialogue(seq('session', g, [...sesIntro(g), paigeCoinStep()], 'SES_COIN')); sessionScan(); return; }
  runDialogue(seq('session', g, sesIntro(g), 'SES_SCAN'));
  sessionScan();   // straight into her map; she talks in the temp chat docked beside it
}
// the feed on the left, the chat on the right; the map window goes in the middle after the scan
function sessionLayout(g) {
  const dk = $('#desktop'), W = dk.clientWidth, H = dk.clientHeight, big = W >= 1240;
  const fw = big ? 380 : 340, cw = big ? 360 : 330;
  openWin('feed', { title: `VideoFeed.exe — ${GIRLS[g].id}`, icon: 'feed', w: fw, h: Math.min(640, H - 16), x: 8, y: 8, noClose: () => !!S.session, render: b => buildFeed(b, g) });
  openYap('session'); placeWin('yap', W - cw - 8, 8, cw, Math.min(640, H - 16));
}
async function sessionScan() {
  const ss = S.session; if (!ss || ss.scanned) return;
  ss.scanned = true;
  const g = ss.g, first = owFirstOpen(g);
  // the scan still plays, but once it locks it projects into her map by itself (no Project button to press)
  if (first && g !== 'ray') await magnifierIntro(first, { noCam: true, auto: true });
  ['magnifier', 'feedcam'].forEach(closeWin);
  if (!S.session) return;
  openWorld(g);
  if (g !== 'ray') bossTip('map');
}
function focusSessionChat() { openYap('session'); }
function placeWin(id, x, y, w, h) { const W = WINS[id]; if (!W || narrow()) return; const dk = $('#desktop'); Object.assign(W.el.style, { left: clamp(x, 6, Math.max(6, dk.clientWidth - w - 6)) + 'px', top: y + 'px', width: Math.min(w, dk.clientWidth - 16) + 'px', height: Math.min(h, dk.clientHeight - 16) + 'px' }); }
/* buffs: answer her right in the session chat and she perks up. Usually a bit of today's stamina comes back;
   rarely you get a SOLUTION (one per day at most), kept until you use it on any memory. */
const BUFF_MINS = 15, SOL_CHANCE = .15;
function sessionBuff() {
  if (!S.session || S.phase !== 'day' || S.dayOver) return;
  const sys = t => { const m = { who: 'sys', text: t, t: clockStr() }; S.logs.session.push(m); appendMsg('session', m); };
  if (S.solDay !== S.day && Math.random() < SOL_CHANCE) {
    S.solDay = S.day; S.solutions = (S.solutions || 0) + 1; SFX.item();
    setTimeout(() => { sys(TL(`*** lucky · +1 SOLUTION (you have ${S.solutions}) · use it in any anomaly ***`, `*** may mắn · +1 LỜI GIẢI (đang có ${S.solutions}) · dùng được ở mọi điểm dị thường ***`)); toast('DIVE OS', TL(`<b>+1 solution.</b> Open it from the projector bar in any anomaly.`, `<b>+1 lời giải.</b> Mở nó từ thanh máy chiếu ở bất kỳ điểm dị thường nào.`)); }, 300);
  } else {
    const back = Math.min(BUFF_MINS, S.mins - DAY_START); S.mins -= back; SFX.chime();
    setTimeout(() => sys(TL(`*** she perks up · +${back} min stamina ***`, `*** cô ấy tươi tỉnh hơn · +${back} phút thể lực ***`)), 300);
  }
  save(); refresh(); if (typeof owHud === 'function') owHud();
}
// a question she might ask after a memory (kind "quiz" in the session sheet): not every time, never the same one twice a day
const ASK_CHANCE = .4;
function sesAsk(g) {
  S.askedToday = S.askedDay === S.day ? (S.askedToday || []) : []; S.askedDay = S.day;
  const pool = sesEntries(g, 'quiz', e => stageOk(e, g) && !S.askedToday.includes(e.id));
  if (!pool.length || Math.random() >= ASK_CHANCE) return null;
  const e = pickRnd(pool); S.askedToday.push(e.id);
  const st = playSteps(e.steps, { g }); st.forEach(x => { if (x.choices) x.choices.sort(() => Math.random() - .5); }); return st;
}
// called by the map: a memory was cleared (react), a gate opened (a layer came off)
function sessionLevelWon(g, p, first) {
  if (S.flags.chamber) return;
  if (!first || !S.session) return;
  const st = Math.random() < .6 ? sesSteps(g, 'react', e => stageOk(e, g)) : null, ask = sesAsk(g);
  if (st || ask) sessionTalk([...(st || []), ...(ask || [])]);
}
async function sessionLayerOpened(g, L) {
  if (S.flags.chamber) { owSay(`gate ${L} open (test)`); return; }
  S.todayLayers++;
  await breakLayerFx(g, L);
  const extra = L >= 3 ? [{ lines: [['sys', `*** ${GIRLS[g].id} · core reached · every layer faced ***`]] }] : [];
  sessionTalk([...sesBreak(g, L), ...extra]);
  const R = REWARD[g] && REWARD[g][L];
  if (R) { const dv = docVars(g); (S.mailQueue = S.mailQueue || []).push({ from: g, subject: TL(R.subject, R.subject_vi), body: tpl(TL(R.body, R.body_vi), dv), atts: (R.atts || []).map(a => ({ ...a })) }); }   // delivered tonight
  if (L >= 3) { S.todayFixed.push(g); setTimeout(() => runDialogue(seq('boss', 'boss', [{ lines: [`${GIRLS[g].name} faced her last layer! Gold star, rookie.`, 'She stays with us until the end of the program, though. Rules are rules. Like visas.'] }])), 5200); }
  save(); refresh();
}
/* she runs out of stamina: the screen jolts, she says she's done, the session closes.
   The work day is over: Start ▸ Shut down to go to the night. */
// Boss, after your first session runs out of stamina (once)
function bossFirstShift() {
  return [
    { lines: [TL('Hey! Saw your session just wrapped up.', 'Này! Thấy phiên của cậu vừa xong rồi.'), TL('So? How was it? First time inside someone\'s head.', 'Sao? Thấy thế nào? Lần đầu vào trong đầu người khác đấy.')],
      choices: [
        { t: TL('It kinda comes naturally. It\'s like my body moved on its own.', 'Tự nhiên lắm. Cứ như cơ thể tự cử động vậy.'), r: [TL('Ha! Muscle memory.', 'Ha! Phản xạ tự nhiên đấy.')] },
        { t: TL('I knew exactly what I had to do once I got inside her brain.', 'Vừa vào trong não cô ấy là tôi biết chính xác phải làm gì.'), r: [TL('Of course you did.', 'Tất nhiên rồi.')] },
        { t: TL('Strange. Like I\'ve done it a hundred times before.', 'Lạ lắm. Cứ như tôi đã làm cả trăm lần rồi.'), r: [TL('Because you have, silly.', 'Vì cậu làm cả trăm lần rồi mà, ngốc.')] }] },
    { lines: [TL('See? I knew it. You\'d get the hang of it in no time.', 'Thấy chưa? Tôi biết mà. Cậu sẽ thạo việc ngay thôi.'), TL('It\'s your specialty, after all.', 'Dù sao đó cũng là chuyên môn của cậu mà.'), TL('When you\'re ready, shut down the computer and get some rest.', 'Khi nào xong thì tắt máy rồi nghỉ ngơi đi nhé.')],
      choices: [
        { t: TL('How do I do that?', 'Tắt kiểu gì cơ?'), r: [TL('Oh my. Did the jet lag make you forget how to use a computer?', 'Trời ạ. Jet lag làm cậu quên cả cách dùng máy tính cơ bản rồi à?'), TL('Or is the Start button in the corner of the screen not obvious enough?', 'Hay nút Start ở góc màn hình chưa đủ rõ ràng?')] },
        { t: TL('Got it.', 'Rõ.'), r: [TL('That\'s the spirit!', 'Tinh thần đấy!')] }] },
    { lines: [TL('Anyway, I\'ve got some stuff to take care of. Get some rest, okay?', 'Thôi, tôi bận chút việc phải đi đây. Cậu nghỉ ngơi đi nhé.')] },
  ];
}
function overload() {
  if (S.dayOver || S.phase !== 'day') return;
  S.dayOver = true; S.mins = DAY_END;
  const app = $('#app'); app.classList.remove('jolt'); void app.offsetWidth; app.classList.add('jolt'); setTimeout(() => app.classList.remove('jolt'), 700);
  SFX.overload(); glitch('hard');
  if (typeof owOverloaded === 'function') owOverloaded();
  dropSessionTalk();
  const g = S.session && S.session.g;
  if (g) (async () => {   // straight into the temporary chat, whatever else is going on
    await wait(900);
    const lines = sesOverload(g).flatMap(st => st.lines || []);
    for (const l of lines) {
      const [who, raw] = Array.isArray(l) ? l : [g, l], mm = /^\{(\w+)\}\s*/.exec(raw), text = mm ? raw.slice(mm[0].length) : raw;
      if (mm && who === g) setFeedEmo(mm[1]);
      const m = { who: who === 'sys' ? 'sys' : g, text, t: clockStr(), emo: mm ? mm[1] : undefined }; S.logs.session.push(m); appendMsg('session', m); SFX.chime(); await wait(1400);
    }
    for (const t of ['*** patient stamina depleted · session locked ***', 'Start ▸ Shut down to end the work day.']) { const m = { who: 'sys', text: t, t: clockStr() }; S.logs.session.push(m); appendMsg('session', m); await wait(500); }
    await wait(1600); closeSession();
    // the first time she runs out of stamina, Boss checks in on how it went
    if (!S.flags.bossFirstShift && g !== 'ray') { S.flags.bossFirstShift = true; await wait(2500); runDialogue(seq('boss', 'boss', bossFirstShift(), 'NONE')); }
  })();
  toast('DIVE OS', 'Patient stamina depleted. <b>Start ▸ Shut down</b> to end the work day.', () => toggleStart(true));
  refresh();
}
function dropSessionTalk() {
  if (S.active && S.active.ch === 'session') { delete S.dyn[S.active.id]; S.active = null; runToken++; renderAllChoices(); }
  S.queue = S.queue.filter(id => { const d = getDlg(id); if (d && d.character_id === 'session') { delete S.dyn[id]; return false; } return !!d; });
}
function sesOverload(g) { return sesSteps(g, 'overload') || [{ lines: [OVERLOAD_FALLBACK[g] || '{pain}...too much. let\'s stop here.'] }]; }
const OVERLOAD_FALLBACK = {
  prim: '{pain}...my head is so full. can we stop here for today? i\'m sorry.',
  trix: '{wince}cognitive load exceeded. i\'m done. we stop here. that\'s not a suggestion.',
  paige: '{sad}the candles went out. that\'s a sign. we stop here.',
  vel: '{pain}ok ok im overheatin rn. lets stop here ok?? srry',
};
async function closeSession(quick) {
  const ss = S.session; if (!ss) return;
  const g = ss.g;
  if (typeof owClose === 'function') owClose();
  if (!quick) { const m = { who: 'sys', text: TL('*** session ended ***', '*** phiên đã kết thúc ***'), t: clockStr() }; S.logs.session.push(m); appendMsg('session', m); }
  dropSessionTalk();
  S.session = null; S.tmpChat = g; save();   // the temp chat stays readable until the computer shuts down
  if (!S.active && S.queue.length) { const nx = S.queue.shift(); setTimeout(() => runDialogue(nx), 400); }
  ['fixit', 'feed', 'magnifier', 'feedcam'].forEach(closeWin);
  renderBuddies(); refresh();
}
// End session: she says bye, the chat is deleted, and the work day is over (one patient a day) → night
async function endSessionDay() {
  const g = S.session && S.session.g;
  await closeSession();
  if (g && g !== 'ray' && S.phase === 'day' && !S.flags.chamber) { S.dayOver = true; goNight(); }
}
function endSessionEarly() {
  if (S.flags.chamber) { if (typeof owClose === 'function') owClose(); closeWin('fixit'); return; }
  const ss = S.session; if (!ss || S.active) return;
  if (typeof owClose === 'function') owClose();
  runDialogue(seq('session', ss.g, sesOutro(ss.g), 'SES_CLOSE'));
}

/* ---------- Video Feed: the patient in Room 0 (one bedroom/study shared by every girl), reacting to the chat ---------- */
function loadImg(src) { return new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; }); }
const RW = 240, RH = 210, SEAT_X = 120, SEAT_Y = 200, RK = 3;   // logical size; canvases are drawn at RK× for a finer look
function rctx(c) { const x = c.getContext('2d'); x.setTransform(RK, 0, 0, RK, 0, 0); x.imageSmoothingEnabled = false; return x; }
function drawRoom(c) {
  const x = rctx(c), R = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); }, RR = (col, a, b, w, h, r) => { x.fillStyle = col; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
  // wall + wallpaper
  R('#f6e9f7', 0, 0, RW, 140); for (let i = 0; i < RW; i += 16) R('#efdcf3', i, 0, 7, 140);
  for (let i = 4; i < RW; i += 32) for (let j = 8; j < 132; j += 24) { R('#fff', i + 3, j, 1.5, 1.5); R('#fff', i + 19, j + 12, 1.5, 1.5); }
  R('#e7d3f0', 0, 132, RW, 8); R('#cdb3e3', 0, 132, RW, 1.5);   // skirting
  // wooden floor
  R('#d9b9a4', 0, 140, RW, 70); for (let j = 146; j < RH; j += 9) R('#c9a691', 0, j, RW, 1); for (let j = 140, k = 0; j < RH; j += 9, k++) for (let i = (k % 2) * 22; i < RW; i += 44) R('#c9a691', i, j, 1, 9);
  x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.moveTo(30, 140); x.lineTo(90, 140); x.lineTo(70, 210); x.lineTo(0, 210); x.closePath(); x.fill();   // window light on the floor
  // window with curtains
  RR('#c9a7f0', 14, 16, 70, 82, 3); R('#fff', 17, 19, 64, 76);
  const sky = x.createLinearGradient(0, 20, 0, 94); sky.addColorStop(0, '#9fd8ff'); sky.addColorStop(1, '#e9f8ff'); x.fillStyle = sky; x.fillRect(19, 21, 60, 72);
  [[26, 34, 14], [52, 56, 18], [30, 70, 10]].forEach(([a, b, w]) => { R('#fff', a, b, w, 3); R('#fff', a + 3, b - 2, w - 6, 2); });
  R('#fff', 48, 21, 2, 72); R('#fff', 19, 56, 60, 2);
  R('#e9dcfb', 10, 96, 78, 4); R('#cdb3e3', 10, 99, 78, 1);   // sill
  RR('#b693ef', 60, 88, 10, 8, 1); x.fillStyle = '#7bd88f'; [[65, 84, 4, 5], [62, 86, 3, 3], [68, 86, 3, 3]].forEach(([a, b, w, h]) => { x.beginPath(); x.ellipse(a, b, w, h, 0, 0, 7); x.fill(); });
  const cur = (a, flip) => { x.fillStyle = '#ff9ccb'; x.beginPath(); x.moveTo(a, 12); x.lineTo(a + 14, 12); x.quadraticCurveTo(a + (flip ? 2 : 12), 60, a + (flip ? 12 : 2), 108); x.lineTo(a + (flip ? 2 : 12) - (flip ? 0 : 6), 108); x.quadraticCurveTo(a + (flip ? 0 : 6), 60, a, 12); x.fill(); x.fillStyle = 'rgba(226,69,143,.35)'; x.fillRect(a + 5, 14, 1, 80); };
  cur(6, false); cur(78, true); R('#c9a2f5', 4, 10, 92, 3);
  // bed (left, low)
  RR('#c9a7f0', -6, 112, 54, 40, 4); RR('#fff', -6, 108, 50, 10, 4); RR('#ffd3ea', 26, 106, 18, 10, 4); RR('#ffb3d9', -6, 120, 52, 30, 3); R('#ff9ccb', -6, 126, 52, 2);
  // shelf + books + plush (right wall)
  R('#b08a74', 152, 34, 74, 4); R('#8f6b58', 152, 38, 74, 1);
  [['#ff8cc6', 6, 16], ['#8fdcf7', 5, 18], ['#ffd86e', 7, 14], ['#b693ef', 5, 17], ['#7be3a4', 6, 15]].reduce((a, [col, w, h]) => { R(col, a, 34 - h, w, h); R('rgba(0,0,0,.12)', a + w - 1, 34 - h, 1, h); return a + w + 1; }, 156);
  RR('#fff', 196, 22, 14, 12, 4); R('#ffb3d9', 199, 19, 3, 4); R('#ffb3d9', 204, 19, 3, 4); R('#4a2d6e', 200, 26, 1.5, 1.5); R('#4a2d6e', 205, 26, 1.5, 1.5);   // plush bunny
  RR('#ffd86e', 214, 24, 9, 10, 2);
  // cork board with notes
  RR('#d6a77a', 160, 50, 56, 34, 2); R('#c49166', 160, 82, 56, 2);
  [['#fff', 164, 54, 14, 12], ['#ffd3ea', 182, 56, 12, 14], ['#d9f3ff', 198, 54, 14, 10], ['#fff6c7', 172, 70, 16, 10], ['#e9dcfb', 194, 68, 16, 12]].forEach(([c2, a, b, w, h]) => { R(c2, a, b, w, h); R('#ff5fa8', a + w / 2 - .5, b + .5, 1.5, 1.5); });
  // desk (right) with monitor, lamp, mug
  R('#e3c3ad', 150, 104, 92, 6); R('#c9a691', 150, 110, 92, 2); R('#c9a691', 156, 112, 4, 34); R('#c9a691', 232, 112, 4, 34); R('#d9b9a4', 196, 112, 36, 22); R('#c9a691', 196, 122, 36, 1);
  RR('#4a2d6e', 176, 74, 44, 28, 2); const scr = x.createLinearGradient(0, 76, 0, 98); scr.addColorStop(0, '#8fdcf7'); scr.addColorStop(1, '#b693ef'); x.fillStyle = scr; x.fillRect(178, 76, 40, 23);
  R('#fff', 182, 80, 18, 2); R('#fff', 182, 84, 26, 1.5); R('#fff', 182, 88, 12, 1.5); R('#4a2d6e', 195, 102, 6, 3);
  R('#fff', 180, 105, 30, 2.5); R('#d8c6f4', 180, 106.5, 30, 1);
  R('#9a7bd0', 226, 82, 2, 22); R('#9a7bd0', 222, 102, 10, 2.5); x.fillStyle = '#ffd86e'; x.beginPath(); x.moveTo(218, 84); x.lineTo(234, 84); x.lineTo(230, 74); x.lineTo(222, 74); x.closePath(); x.fill();
  RR('#fff', 160, 97, 8, 8, 1.5); R('#ff8cc6', 160, 99, 8, 2);
  // rug
  x.fillStyle = '#ffd3ea'; x.beginPath(); x.ellipse(120, 192, 92, 15, 0, 0, 7); x.fill(); x.fillStyle = '#ffc0dd'; x.beginPath(); x.ellipse(120, 192, 76, 11, 0, 0, 7); x.fill();
  // desk chair: back (behind her) and the stem + star base
  RR('#7a5ab0', 74, 66, 92, 98, 18); RR('#a084d6', 79, 71, 82, 88, 14); R('#7a5ab0', 84, 112, 72, 1.5);
  R('#5b3f88', 117, 184, 6, 12); R('#5b3f88', 92, 196, 56, 3); [92, 120, 146].forEach(a => { x.fillStyle = '#3d2a5e'; x.beginPath(); x.arc(a + 1, 201, 3, 0, 7); x.fill(); });
}
function drawFront(c) {
  const x = rctx(c), RR = (col, a, b, w, h, r) => { x.fillStyle = col; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
  // armrests and the seat edge in front of her
  RR('#5b3f88', 70, 140, 14, 8, 3); RR('#5b3f88', 156, 140, 14, 8, 3); RR('#7a5ab0', 74, 146, 6, 26, 2); RR('#7a5ab0', 160, 146, 6, 26, 2);
  RR('#7a5ab0', 78, 176, 84, 10, 5); RR('#a084d6', 80, 177, 80, 5, 3);
}
const HEAD_SPR = { prim: [52, 6], trix: [74, 10] };
// idle motion (a light Live2D-like loop): she breathes (the torso rises), her head sways a little, now and then she shifts
const IDLE = { prim: { neck: 46, hip: 128 }, trix: { neck: 52, hip: 130 } };
const FEED = { raf: 0, img: null, g: null };
function feedIdle() {
  cancelAnimationFrame(FEED.raf);
  const f = t => {
    const cv = $('#feed-cv'); if (!cv || !FEED.img) { FEED.raf = 0; return; }
    const x = rctx(cv), img = FEED.img, g = FEED.g, I = IDLE[g] || { neck: 46, hip: 128 }, w = img.width, h = img.height;
    const ox = SEAT_X - w / 2, oy = SEAT_Y - h, br = Math.sin(t / 3600 * Math.PI * 2), sw = Math.sin(t / 5300 * Math.PI * 2) * .7 + Math.sin(t / 2100) * .15;
    x.clearRect(0, 0, RW, RH);
    for (let y = 0; y < h; y++) {
      // rows above the hips rise a touch on the in-breath; the head (above the neck) sways sideways
      const lift = y < I.hip ? (I.hip - y) / I.hip * .9 * (br * .5 + .5) : 0, dx = y < I.neck ? sw * (I.neck - y) / I.neck * 1.1 : sw * .12 * Math.max(0, (I.hip - y) / I.hip);
      x.drawImage(img, 0, y, w, 1, ox + dx, oy + y - lift, w, 1.02);
    }
    FEED.raf = requestAnimationFrame(f);
  };
  FEED.raf = requestAnimationFrame(f);
}
const EMOTE = { happy: '♪', sad: '…', surprised: '!', angry: '#', pain: '!!', wince: '>_<', shy: '///', neutral: '' };
function buildFeed(b, g) {
  const A = ART[g] || { w: 60, h: 150 }, hs = HEAD_SPR[g] || [30, 6], hx = SEAT_X - A.w / 2 + hs[0], hy = SEAT_Y - A.h + hs[1];
  const W = RW * RK, H = RH * RK;
  b.innerHTML = `<div class="feed"><div class="feed-top"><span class="live">● LIVE</span><span>Room 0 · ${esc(GIRLS[g].name)}</span><span class="id">${esc(GIRLS[g].id)}</span></div>
    <div class="feed-screen" id="feed-screen"><div class="feed-stage" id="feed-stage"><canvas class="room" width="${W}" height="${H}"></canvas><canvas id="feed-cv" class="feed-body" width="${W}" height="${H}"></canvas><canvas class="room-front" width="${W}" height="${H}"></canvas>
      <div class="emote" id="feed-emote" style="left:${hx / RW * 100}%;top:${hy / RH * 100}%" aria-live="polite"></div></div></div>
    <div class="layers sunk" id="feed-layers"></div></div>`;
  drawRoom($('.room', b)); drawFront($('.room-front', b));
  FEED.img = null; FEED.g = g;
  // zoomed in on her: the portrait fills the feed, the room is only what's around her
  const scr = $('#feed-screen', b), stg = $('#feed-stage', b), top = Math.max(0, SEAT_Y - A.h - 12), bot = Math.min(RH, SEAT_Y - A.h * .25);
  const fitFeed = () => {
    const cw = scr.clientWidth, ch = scr.clientHeight; if (!cw || !ch) return;
    const k = Math.max(cw / RW, ch / RH, Math.min(cw / 132, ch / (bot - top))), w = RW * k, h = RH * k;
    const L = clamp(cw / 2 - SEAT_X * k, cw - w, 0), T = clamp(ch / 2 - (top + bot) / 2 * k, ch - h, 0);
    Object.assign(stg.style, { left: L + 'px', top: T + 'px', bottom: 'auto', width: w + 'px', height: h + 'px', transform: 'none', maxWidth: 'none', aspectRatio: 'auto' });
  };
  if (FEED.ro) FEED.ro.disconnect(); FEED.ro = new ResizeObserver(fitFeed); FEED.ro.observe(scr); fitFeed();
  if (g === 'ray') drawRayBound($('#feed-cv', b));
  else if (ART[g]) loadImg(ART[g].body).then(img => { FEED.img = img; feedIdle(); renderFeed(); });
  else drawSilhouette($('#feed-cv', b), g);
  renderFeed();
}
function setFeedEmo(emo) {
  if (!S.session) return; S.session.emo = emo;
  const st = $('#feed-stage'), em = $('#feed-emote'); if (em && !st) { em.textContent = EMOTE[emo] || ''; em.className = 'emote e-' + emo + (EMOTE[emo] ? ' on' : ''); return; }   // the demo's webcam
  if (!st || !em) return;
  em.textContent = EMOTE[emo] || ''; em.className = 'emote e-' + emo + (EMOTE[emo] ? ' on' : '');
  st.className = 'feed-stage'; void st.offsetWidth; st.classList.add('mv-' + emo);
}
function renderFeed() {
  const st0 = $('#feed-stage') || $('#dcam-stage'); if (!st0 || !S.session) return;
  const g = S.session.g, st = S.g[g], G = GIRLS[g];
  const box = $('#feed-layers'); if (!box) return;
  const ks = typeof owKeys === 'function' ? owKeys(g) : null;
  box.innerHTML = [0, 1, 2].map(i => {
    const done = st.layer > i, cur = st.layer === i, k = ks && ks[i];
    if (DEMO && i > 0 && !done) return `<div class="lyr na"><span class="n">Layer ${i + 1}</span><span class="na-t">${TL('Not available in the demo version', 'Không có trong bản demo')}</span></div>`;
    return `<div class="lyr${done ? ' done' : ''}${cur ? ' cur' : ''}"><span class="n">Layer ${i + 1}</span><div class="hp"><i style="width:${done ? 100 : k ? Math.min(100, k.have / k.need * 100) : 0}%"></i></div><span class="v">${done ? '✓' : cur && k ? `${k.have}/${k.need}` : '🔒'}</span></div>`;
  }).join('');
}
// no art yet (Paige, Vel): a soft silhouette on the chair in her colour
function drawSilhouette(cv, g) {
  if (!cv) return; const x = rctx(cv), col = { paige: '#5b3f78', vel: '#c9a12e' }[g] || '#7a6a9a';
  x.fillStyle = col; x.globalAlpha = .9;
  x.beginPath(); x.ellipse(SEAT_X, SEAT_Y - 128, 20, 23, 0, 0, 7); x.fill();
  x.beginPath(); x.roundRect(SEAT_X - 30, SEAT_Y - 104, 60, 70, 18); x.fill();
  x.beginPath(); x.roundRect(SEAT_X - 26, SEAT_Y - 40, 52, 34, 10); x.fill();
  x.globalAlpha = 1; x.fillStyle = 'rgba(255,255,255,.75)'; x.font = 'bold 9px monospace'; x.textAlign = 'center'; x.fillText('NO ART YET', SEAT_X, SEAT_Y - 70);
}
async function breakLayerFx(g, L) {
  SFX.shatter(); glitch(L === 3 ? 'hard' : 'soft'); setFeedEmo('surprised');
  await wait(L === 3 ? 1200 : 700);
  renderFeed();
}

/* =========================================================
   NOTES · RECYCLE BIN · the locked log
   ========================================================= */
const ABOUT_DIVE = `DIVE
<span class="red">D</span>ream <span class="red">I</span>nterference &amp; <span class="red">V</span>irtual <span class="red">E</span>mendation
--------------------------------------
A neural intervention developed by an
external psychiatric institute.

host:       ORI (real name withheld)
condition:  dissociative overload
procedure:  reduce co-existing personas
            to one integrated identity
operator:   Dr. ████████

LOG  operator memory overwritten from
     inside the dream (unauthorised)
LOG  operator now believes they are an
     "a counsellor on probation"
LOG  persona "BOSS" holds admin rights

note: time runs fast inside the dream.
      days in here are hours out there.`;
const JOURNAL_FALLBACK = {
  ending_few: 'You didn\'t tell me much.\nI made them. I gave them faces and\nprofiles and names. And I don\'t know\nwho they were. Nobody does now.',
  ending_many: 'I can\'t keep them. But I kept what you\ntold me about them. That has to count.',
  ps: "P.S.\nI told you about Reykjavik and Kyoto\nand the night trains in Switzerland.\n\nI've never been anywhere.\nI've never left this city.\nEvery place I know, I found on the\ninternet at 3 a.m., in a hospital bed.\n\nI just wanted them to have a bigger\nworld than mine.",
};
function journalPart(kind) { const rows = DD.journal.filter(j => j.kind === kind && cond(j.if)); return rows.length ? rows.map(j => tpl(j.text, tplVars())).join('\n\n') : JOURNAL_FALLBACK[kind]; }
function journalText() {
  const answers = S.journal.filter(j => !j.ray && !j.miss).length;   // old saves may still hold "miss" rows: never shown
  const body = S.journal.filter(j => !j.miss).map(j => `Day ${pad2(j.day)} · ${j.text}`).join('\n\n');
  const hr = '\n\n--------------------------------------\n';
  return `journal.txt          owner: R.
(private. not for the newbie.)
======================================

${body || '(empty)'}${hr}${journalPart(answers < 4 ? 'ending_few' : 'ending_many')}${hr}${journalPart('ps')}`;
}
function openNote(id, title, body, cls = '', ic = 'doc') {
  openWin('note:' + id, { title: title + ' - Notepad', icon: ic, w: 460, h: 480, render: b => { b.innerHTML = `<div class="notepad sunk ${cls}">${body}</div>`; } });
}
/* Recycle Bin (off on the desktop until ticked in Settings): one deleted file, the doctor's own log from before
   the avatar was overwritten. 4-digit password, different every playthrough (S.binPass), written above the door
   in the last wallpaper (Boss's "outside world" question unlocks the wallpapers). Reading it opens Prim's third option
   on the last night (flag:log_read). */
const PERSONAL_LOG = {
  en: `personal_log.txt

I'm writing this down because I don't trust myself to remember it.

I've been reading the facility's files at night. Patient notes, room numbers, my own contract.
None of the dates line up. Every file says "day 1".

The sessions work. Too well. Every time I clear something out of one of them, I feel lighter too. I shouldn't.

My hands move before I decide. I click Confirm on screens I never read.
It's like someone is sitting behind my eyes, choosing for me. Watching through me.

I tested it today. I tried to stop in the middle of a level. I couldn't. My body finished it anyway.

Prim noticed. She looked at me, not at the screen, and asked: "is it you today?"
She knows something. She won't say it in front of the others.

Maybe this world isn't what I imagined it to be.

If I forget, and I think I will: ask Prim.

— me`,
  vi: `personal_log.txt

Tôi ghi lại chuyện này vì tôi không tin mình sẽ còn nhớ.

Mấy đêm nay tôi đọc hồ sơ của cơ sở. Ghi chép bệnh nhân, số phòng, cả hợp đồng của chính tôi.
Không ngày tháng nào khớp. Hồ sơ nào cũng ghi "ngày 1".

Các buổi trị liệu có hiệu quả. Hiệu quả quá mức. Mỗi lần tôi xoá đi một thứ trong đầu họ, tôi cũng thấy nhẹ đi. Lẽ ra không phải vậy.

Tay tôi cử động trước khi tôi kịp quyết định. Tôi bấm Xác nhận trên những màn hình tôi chưa từng đọc.
Như có ai đó ngồi sau mắt tôi, chọn thay cho tôi. Nhìn qua tôi.

Hôm nay tôi thử. Tôi cố dừng lại giữa một màn chơi. Tôi không dừng được. Cơ thể tôi vẫn làm cho xong.

Prim để ý thấy. Cô ấy nhìn tôi, không nhìn màn hình, và hỏi: "hôm nay là cậu thật chứ?"
Cô ấy biết điều gì đó. Cô ấy không chịu nói trước mặt những người khác.

Có lẽ thế giới này không như tôi vẫn tưởng.

Nếu tôi quên, mà tôi nghĩ là sẽ quên: hãy hỏi Prim.

— tôi`,
};
function binPass() { if (!S.binPass) S.binPass = String(1000 + Math.floor(Math.random() * 9000)); return S.binPass; }
function openBin() {
  openWin('bin', { title: 'Recycle Bin', icon: 'trash', w: 460, h: 260, x: 200, y: 80, render: (b, rec) => {
    const r = () => {
      b.innerHTML = `<div class="ex"><div class="ex-list sunk" style="display:block"><div class="binrow bevel">${icon('lockdoc')}<div><b>personal_log.txt</b><small>${TL('deleted Day 0, 23:58 · 4 KB · owner: you', 'đã xoá Ngày 0, 23:58 · 4 KB · chủ sở hữu: bạn')}</small></div><button class="btn primary" id="bin-open">${TL('Open', 'Mở')}</button></div></div><div class="ex-stat">${TL('1 item', '1 mục')}</div></div>`;
      $('#bin-open', b).onclick = () => { SFX.click(); openLog(); };
    };
    addUpd(rec, r); r();
  } });
}
function openLog() {
  openWin('log', { title: 'personal_log.txt', icon: 'lockdoc', w: 440, h: 360, x: 240, y: 70, render: b => {
    const show = () => { b.innerHTML = `<pre class="plog">${esc(isVI() ? PERSONAL_LOG.vi : PERSONAL_LOG.en)}</pre>`; };
    if (S.flags.log_read) { show(); return; }
    b.innerHTML = `<div class="denied"><h3>${TL('This file is password protected', 'Tệp này được bảo vệ bằng mật khẩu')}</h3>${TL('owner: you', 'chủ sở hữu: bạn')}<br>${TL('last opened: Day 0, 23:57', 'mở lần cuối: Ngày 0, 23:57')}<br>${TL('hint: the door at the end of the white hall', 'gợi ý: cánh cửa cuối hành lang trắng')}
      <form id="log-form" autocomplete="off"><label for="log-pw">${TL('PASSWORD (4 digits)', 'MẬT KHẨU (4 chữ số)')}</label><input id="log-pw" class="sunk" inputmode="numeric" maxlength="4"><button class="btn primary" type="submit">${TL('Unlock', 'Mở khoá')}</button></form><div class="err" id="log-err"></div></div>`;
    $('#log-form', b).onsubmit = e => {
      e.preventDefault(); const v = $('#log-pw', b).value.trim();
      if (v === binPass()) { S.flags.log_read = true; SFX.item(); save(); show(); return; }
      S.flags.logTries = (S.flags.logTries || 0) + 1; SFX.buzz(); $('#log-err', b).textContent = S.flags.logTries > 2 ? TL('Incorrect password. (Your fingers almost typed something. Then forgot.)', 'Sai mật khẩu. (Ngón tay bạn suýt gõ ra gì đó. Rồi lại quên.)') : TL('Incorrect password.', 'Sai mật khẩu.');
    };
  } });
}

/* =========================================================
   ENDINGS
   ========================================================= */
// there is only one ending: Ray goes, the girls go, Ori wakes up
function endGame() {
  S.flags.ended = true; S.flags.endKind = 'reckoning'; checkpoint('ended'); refresh();
  setTimeout(() => {
    openJournal();
    openWin('end', {
      title: 'The end', icon: 'soul', w: 460, h: 420, x: 110, y: 16, render: b => {
        b.innerHTML = `<div class="endc"><div class="chapter"><div class="hero"><small>DAY ${RECKON_DAY}</small><h2>Ori woke up.</h2></div></div>
        <div class="panel sunk" style="padding:0"><div class="term">patients      Prim · Trix · Paige · Vel · Ray
status        gone
host          Ori · awake
journal       ${S.journal.filter(j => !j.miss).length} entries
<span class="m">doctor        in the chair next to her bed</span></div></div>
        <p style="margin:0;font-size:13px;line-height:1.6">Thank you for playing <b>Can You Fix Her</b>.</p>
        <p style="margin:0;font-size:12px;color:var(--ink-soft);line-height:1.5">Ray's journal is open behind this window.</p>
        <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"><button class="btn" id="en-dive">about_dive.txt</button><button class="btn primary" id="en-new">New game</button></div></div>`;
        $('#en-dive', b).onclick = () => openNote('dive', 'about_dive.txt', ABOUT_DIVE); $('#en-new', b).onclick = confirmReset;
      }
    });
    SFX.win();
  }, 400);
}

/* =========================================================
   CHOOSE APPEARANCE (the overwrite)
   ========================================================= */
/* Easter eggs in the avatar creator: some names can't be taken. Confirm refuses them (the window shakes,
   an error sounds) and someone answers under the form, their Yappy avatar beside the line. Any letter case. */
const TEAM_AV = {   // the team, in the creator's own pieces (Type N in the UI = index N-1)
  feeva: { hair: 3, hc: 0, eye: 2, skin: 1, outfit: 2, oc: 0, acc: 0 },          // fixed by FeeVa
  dev: { hair: 1, hc: 1, eye: 14, skin: 2, outfit: 8, oc: 15, acc: 1 },          // placeholder: messy hair, glasses, zip jacket
  artistF: { hair: 2, hc: 10, eye: 7, skin: 1, outfit: 4, oc: 7, acc: 4 },       // fixed by the artist: long wine hair, sakura eyes, sailor uniform, headphones
  artistM: { hair: 0, hc: 3, eye: 17, skin: 3, outfit: 0, oc: 12, acc: 4 },      // placeholder: short hair, headphones, hoodie
};
const NAME_EGGS = {
  prim: { av: ['prim'], text: "It's just a game to you after all, huh?" },
  trix: { av: ['trix'], text: 'Not a very logical move on your part.' },
  paige: { av: ['paige'], text: "Even I won't risk it" },
  vel: { av: ['vel'], text: 'HEY get yuor own neam sodlier' },
  feeva: { av: ['@feeva'], text: 'Thanks for giving my world a chance' },
  dive: { av: ['@feeva', '@dev', '@artistF', '@artistM'], text: 'My team is full of talented human beings. I owe them so much' },
  'mew mew': { av: ['@artistF'], text: 'Yep, I’m the one who drew all this chaos. Hope it makes you cry by the end!' },   // the female artist
  ori: { av: [], text: 'Hey?! Spoiler alert!!!' },
  ray: { av: [], text: 'Hey?! Spoiler alert!!!' },
};
const NAME_ALIAS = { 'dive team': 'dive', 'dive games': 'dive', 'dive studio': 'dive', 'dive games studio': 'dive', 'dive game': 'dive', 'dive game studio': 'dive' };   // the studio, however it's typed
function nameEgg(name) { const k = String(name || '').trim().toLowerCase().replace(/\s+/g, ' '); return NAME_EGGS[NAME_ALIAS[k] || k] || null; }   // any case, extra spaces ignored
/* streamers who may play the demo: typing their name (any case, leetspeak, typos, swapped words, Vietnamese-style "nói lái")
   brings up FeeVa saying thanks. Unlike the eggs above, the name is NOT refused: they can keep it. */
const STREAMERS = [
  { key: 'tobbine', names: ['TobbiNe', 'Tobbi Ne'], alias: ['tobbi', 'tobine', 'tobi', 'toby', 'tobby', 'tobbie'] },
  { key: 'volcaly', names: ['Volcaly Deri'], alias: ['volcaly', 'volcali', 'vocaly', 'volcalyderi', 'deri'] },
  { key: 'isora', names: ['Isora Feilianna'], alias: ['isora', 'feilianna', 'feiliana', 'isoraf'] },
  { key: 'rosalia', names: ['Rosalia Eryndris'], alias: ['rosalia', 'eryndris', 'rosaliae', 'rosalya'] },
  { key: 'tritien', names: ['Tri Tien', 'Tri Tiên'], alias: ['tritien', 'tiamo', 'tritienamo'] },
  { key: 'leo', names: ['Leo Huxter'], alias: ['huxter', 'leohux', 'leo'] },
  { key: 'mnhee', names: ['Mnhee'], alias: ['mnhee', 'mnhe', 'minhee', 'mnh'] },
  { key: 'marcello', names: ['Marc3llo', 'Marcello'], alias: ['marcello', 'marcelo', 'marcel', 'marc'] },
  { key: 'meowpan', names: ['MeowPan'], alias: ['meowpan', 'meopan', 'mewpan', 'meow', 'meowp'] },
];
const STREAMER_TEXT = () => TL('Thank you for supporting my game, have a great stream!', 'Cảm ơn bạn đã ủng hộ game mình, chúc buổi stream thành công nhé!');
// letters only: no accents, no case, leetspeak undone (0→o, 3→e, 4→a, 1→i, 5→s, 7→t, 8→b, @→a, $→s), tags like [SEEDS] / Ch. dropped
function nameNorm(t) {
  return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd')
    .replace(/[\[【(].*?[\]】)]/g, ' ').replace(/\bch\.?(?=\s|$)/g, ' ')
    .replace(/[0134578@$|!]/g, c => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '|': 'l', '!': 'i' })[c])
    .replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
}
const squash = w => w.replace(/(.)\1+/g, '$1');   // "tobbbiii" = "tobi"
function lev1(a, b) {   // at most one typo (insert, delete, swap or replace)
  if (a === b) return true; if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  if (a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1)) return true;
  return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
}
// a two-word name read backwards, or "nói lái": the words swap their first sounds or their endings (Tri Tiên → Tiên Tri, Ti Triên, Triên Ti)
function laiForms(words) {
  if (words.length !== 2) return [];
  const sp = w => { const m = /^([^aeiouy]*)(.*)$/.exec(w); return [m[1], m[2]]; };
  const [[o1, r1], [o2, r2]] = words.map(sp);
  return [words[1] + words[0], o2 + r1 + o1 + r2, o1 + r2 + o2 + r1, o2 + r1, o1 + r2];
}
function streamerFor(name) {
  const n = nameNorm(name); if (n.length < 3) return null;
  const words = n.split(' '), whole = words.join(''), cand = new Set([whole, squash(whole), ...words, ...words.map(squash)]);
  for (const st of STREAMERS) {
    const forms = new Set(st.alias.map(squash));
    for (const nm of st.names) { const w = nameNorm(nm).split(' '); forms.add(squash(w.join(''))); laiForms(w).forEach(f => forms.add(squash(f))); }
    for (const c of cand) for (const f of forms) {
      if (c === f) return st;
      if (c.length >= 5 && f.length >= 5 && lev1(c, f)) return st;   // a typo in a longer name
    }
  }
  return null;
}
function eggAvatar(k) { return k[0] === '@' ? avatarURL(TEAM_AV[k.slice(1)]) : portraitURL(k); }
function setupScreen(skin = '') {   // skin 'w98': creator v3, the same creator in a plain, practical Windows-98-like look
  return new Promise(resolve => {
    const P = { name: '', hair: 0, hc: 0, eye: 11, skin: 1, outfit: 0, oc: 7, acc: 0 };
    const sw = (k, list) => `<div class="set sws" data-k="${k}">${list.map((h, i) => `<button class="sw" data-v="${i}" style="background:${h[1]}" aria-label="${h[0]}" title="${h[0]}"></button>`).join('')}</div>`;
    const pick = (k, n, label) => `<div class="set pick" data-pick="${k}" data-n="${n}"><button class="btn arr" data-d="-1" aria-label="Previous ${label}">◀</button><span class="pk" id="pk-${k}" aria-live="polite"></span><button class="btn arr" data-d="1" aria-label="Next ${label}">▶</button></div>`;
    const el = document.createElement('div'); el.id = 'setup'; if (skin) el.classList.add(skin);
    el.innerHTML = `<section class="win" role="dialog" aria-label="Choose desired appearance"><div class="titlebar" style="cursor:default">${icon('soul')}<span class="tt">Choose desired appearance</span><button class="btn tbtn" disabled aria-label="Minimize">_</button><button class="btn tbtn" disabled aria-label="Close">×</button></div>
     <div class="win-body" style="overflow:visible"><div class="su">
      <div class="su-prev bevel"><canvas id="su-cv" width="32" height="32" aria-label="Avatar preview"></canvas><div class="nm" id="su-nm"></div><button class="btn" id="su-rand">Randomize</button></div>
      <div class="su-opts">
       <div class="su-row"><span>Name</span><div class="set"><input id="su-name" maxlength="18" value="" placeholder="type your name" autocomplete="off" required aria-required="true"></div></div>
       <div class="su-row"><span>Hair</span>${pick('hair', HAIRS.length, 'hair')}</div>
       <div class="su-row"><span>Hair color</span>${sw('hc', PALETTE)}</div>
       <div class="su-row"><span>Eyes</span>${sw('eye', PALETTE)}</div>
       <div class="su-row"><span>Skin</span>${sw('skin', SKIN)}</div>
       <div class="su-row"><span>Outfit</span>${pick('outfit', OUTFITS.length, 'outfit')}</div>
       <div class="su-row"><span>Outfit color</span>${sw('oc', PALETTE)}</div>
       <div class="su-row"><span>Accessory</span>${pick('acc', ACCS.length, 'accessory')}</div>
      </div></div>
      <div class="su-foot"><span class="su-sync su-beta no-tr">${TL('Avatar Overrider 0.9.4-beta · experimental build, may be unstable', 'Avatar Overrider 0.9.4-beta · bản thử nghiệm, có thể không ổn định')}</span><div class="su-btns"><button class="btn primary" id="su-ok">Confirm</button></div></div></div></section>
      <div class="su-egg no-tr" id="su-egg" hidden aria-live="assertive"></div>`;   // name Easter eggs: a line at the bottom of the screen, outside the window
    document.body.appendChild(el); winPop($('.win', el));   // the avatar creator opens with the same jelly pop
    const cv = $('#su-cv', el), paint = blink => drawAvatar(cv, P, blink);
    const upd = () => {
      $$('.set[data-k]', el).forEach(s => $$('[data-v]', s).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === P[s.dataset.k]))));
      $$('[data-pick]', el).forEach(s => { const k = s.dataset.pick; $('#pk-' + k, el).textContent = `Type ${P[k] + 1}`; s.title = (k === 'hair' ? HAIRS : k === 'outfit' ? OUTFITS.map(o => o[0]) : ACCS)[P[k]]; });
      $('#su-nm', el).textContent = P.name || '—'; paint(false);
      const ok = $('#su-ok', el); if (ok) { ok.disabled = !P.name; ok.title = P.name ? '' : 'Enter a name first'; }
    };
    $$('[data-pick]', el).forEach(s => s.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; auInit(); SFX.pop(); const k = s.dataset.pick, n = +s.dataset.n; P[k] = (P[k] + +b.dataset.d + n) % n; if (k === 'outfit') P.oc = OUTFITS[P.outfit][1]; upd(); }));
    $$('.set[data-k]', el).forEach(s => s.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; auInit(); SFX.pop(); P[s.dataset.k] = +b.dataset.v; upd(); }));
    let lastStreamer = null;
    $('#su-name', el).addEventListener('input', e => {
      P.name = e.target.value.replace(/[<>]/g, '').trim(); upd();
      const st = null, box = $('#su-egg', el);   // the streamer greeting is off (v176)
      if (st && st.key !== lastStreamer) {   // a streamer: FeeVa says thanks (the name stays allowed)
        box.innerHTML = `<div class="su-egg-avs"><img class="av" src="${eggAvatar('@feeva')}" alt=""></div><div class="su-egg-tx">${esc(STREAMER_TEXT())}</div>`;
        box.classList.remove('out'); box.hidden = false; SFX.chime && SFX.chime();
        clearTimeout(box._t1); clearTimeout(box._t2);
        box._t1 = setTimeout(() => { box.classList.add('out'); box._t2 = setTimeout(() => { box.hidden = true; box.classList.remove('out'); }, 700); }, REDUCED ? 4500 : 5500);
      } else if (!st) box.hidden = true;
      lastStreamer = st ? st.key : null;
    });
    $('#su-rand', el).onclick = () => { auInit(); SFX.pop(); const r = n => Math.random() * n | 0; P.hair = r(HAIRS.length); P.hc = r(PALETTE.length); P.eye = r(PALETTE.length); P.skin = r(SKIN.length); P.outfit = r(OUTFITS.length); P.oc = r(PALETTE.length); P.acc = r(ACCS.length); upd(); };
    const blinkIv = setInterval(() => { paint(true); setTimeout(() => paint(false), 140); }, 3200);
    // foreshadowing: once, silently, ~10 s in, the screen glitches (no text changes)
    const glTimers = [setTimeout(() => {
      if (!el.isConnected || $('.su-modal', el)) return;
      el.classList.add('su-glitch');
      for (let i = 0; i < 5; i++) setTimeout(() => { if (el.isConnected) drawAvatar(cv, { ...P, skin: (P.skin + i + 1) % SKIN.length, eye: (P.eye + 3 * i) % PALETTE.length }, i % 2); }, 90 * i);
      setTimeout(() => { el.classList.remove('su-glitch'); paint(false); }, REDUCED ? 900 : 640);
    }, 10000)];
    $('#su-ok', el).onclick = () => {
      if (!P.name) { SFX.buzz(); $('#su-name', el).focus(); $('#su-name', el).classList.add('need'); return; }
      const egg = nameEgg(P.name);
      if (egg && el._egg !== P.name) {   // a special name: its line and the shake play, then the name is accepted anyway (v176)
        auInit(); SFX.error();
        const w = $('.win', el); w.classList.remove('su-nope'); void w.offsetWidth; w.classList.add('su-nope');
        const box = $('#su-egg', el);
        box.innerHTML = `${egg.av.length ? `<div class="su-egg-avs">${egg.av.map(k => `<img class="av" src="${eggAvatar(k)}" alt="">`).join('')}</div>` : ''}<div class="su-egg-tx">${esc(egg.text)}</div>`;
        box.classList.remove('out'); box.hidden = false; $('#su-name', el).focus();
        clearTimeout(box._t1); clearTimeout(box._t2);   // it stays a moment, then fades away
        box._t1 = setTimeout(() => { box.classList.add('out'); box._t2 = setTimeout(() => { box.hidden = true; box.classList.remove('out'); }, 700); }, REDUCED ? 3000 : 3500);
        el._egg = P.name; setTimeout(() => { if (el.isConnected && P.name === el._egg && !$('.su-modal', el)) $('#su-ok', el).click(); }, REDUCED ? 400 : 1100);
        return;
      }
      auInit(); SFX.click();
      const m = document.createElement('div'); m.className = 'su-modal';
      m.innerHTML = `<div class="card bevel" role="alertdialog" aria-label="Confirm appearance"><p>Is this how you want to look?<br>This can't be changed later.</p><div class="row"><button class="btn" id="su-no">No</button><button class="btn primary" id="su-yes">Yes</button></div></div>`;
      $('.win', el).appendChild(m); $('#su-yes', m).focus();
      $('#su-no', m).onclick = () => { SFX.click(); m.remove(); };
      $('#su-yes', m).onclick = async () => {
        clearInterval(blinkIv); glTimers.forEach(clearTimeout); SFX.click();
        P.name = P.name.slice(0, 18);   // the field takes 18 (long streamer names fit)
        const player = { ...P, avatar: avatarURL(P) };
        m.innerHTML = `<div class="card bevel load" role="status"><p id="ld-t">Creating avatar…</p><div class="ldbar"><i id="ld-b"></i></div></div>`;
        const bar = $('#ld-b', m), txt = $('#ld-t', m);
        for (let i = 0; i <= 100; i += 4) { bar.style.width = i + '%'; await wait(REDUCED ? 5 : 55); }
        txt.textContent = 'Overriding memor…'; bar.style.width = '0%';
        for (let i = 0; i <= 36; i += 4) { bar.style.width = i + '%'; await wait(REDUCED ? 5 : 70); }
        const bo = document.createElement('div'); bo.id = 'blackout'; document.body.appendChild(bo);
        el.remove();
        await wait(1600);
        resolve(player);
      };
    };
    upd(); $('#su-name', el).focus();
  });
}

/* =========================================================
   BOOT
   ========================================================= */
async function wakeUp() {
  let bo = $('#blackout'); if (!bo) { bo = document.createElement('div'); bo.id = 'blackout'; document.body.appendChild(bo); }
  applyAtmos(); refresh();
  $('#app').classList.add('waking');
  bo.classList.add('wake');
  await wait(REDUCED ? 300 : 3200);
  bo.remove(); $('#app').classList.remove('waking');
}
async function bootOS() {
  const el = document.createElement('div'); el.id = 'boot'; document.body.appendChild(el);
  el.innerHTML = '<div class="splash"><div><div class="logo">DIVE OS</div><div class="sub">v2.4 ♡ patient care network</div><div class="lbar"><i></i></div></div></div>';
  requestAnimationFrame(() => requestAnimationFrame(() => { const i = $('.lbar i', el); if (i) i.style.width = '100%'; }));
  await wait(REDUCED ? 300 : 1500); el.remove();
  applyAtmos(); refresh();
}
function day1Start() {
  S.phase = 'day'; S.day = 1; S.mins = DAY_START; S.dayOver = false; S.todayLayers = 0; S.todayFixed = []; S.todayWorked = [];
  S.night = { chats: 0, with: [], bossPending: false, bossDone: false };
  S.unread.boss = 0; S.flags.d1Yap = false;
  checkpoint('d1'); refresh();
}
// day 1 on the desktop: the welcome mail lands first, Boss's Yappy message about 5 s later
async function day1Arrive() {
  await wait(1200);
  if (!S.flags.welcomeMail) { S.flags.welcomeMail = true; sendMail({ from: 'dive', subject: TL('Welcome to DIVE — your appointment', 'Chào mừng đến với DIVE — quyết định bổ nhiệm'), body: TL(`Dear ${S.player ? S.player.name : 'Counsellor'},\n\nCongratulations. We are pleased to confirm your appointment as Counsellor (probationary, 14 days) at the DIVE patient care facility, effective today.\n\nYour duties:\n  · run treatment sessions with your assigned patients (Fix-it)\n  · find and clear the anomalies in each patient's brain, layer by layer\n  · report to your supervisor, Boss (@r.admin), every morning and night\n\nYour workstation, accommodation and meals are provided. You will not need to leave the premises.\n\nYour training is complete. You may not remember it. This is normal.\n\nYou can't work without a little bit of music. Attached is MusicBox, our special player with "vibe mode": it automatically chooses your music based on the situation. Enjoy.\n\nWelcome aboard,\n— DIVE Human Resources\n\nP.S. Your supervisor is very excited to meet you.`, `Kính gửi ${S.player ? S.player.name : 'Tư vấn viên'},\n\nXin chúc mừng. Chúng tôi vui mừng xác nhận bạn được bổ nhiệm làm Tư vấn viên (thử việc 14 ngày) tại cơ sở chăm sóc bệnh nhân DIVE, có hiệu lực từ hôm nay.\n\nNhiệm vụ của bạn:\n  · thực hiện các buổi trị liệu với bệnh nhân được phân công (Fix-it)\n  · tìm và loại bỏ các điểm dị thường trong não mỗi bệnh nhân, từng tầng một\n  · báo cáo với cấp trên, Boss (@r.admin), mỗi sáng và mỗi tối\n\nChỗ làm việc, chỗ ở và bữa ăn đều đã được sắp xếp. Bạn sẽ không cần rời khỏi khuôn viên.\n\nBạn đã hoàn thành khoá đào tạo. Có thể bạn không nhớ. Điều này là bình thường.\n\nLàm việc thì không thể thiếu chút nhạc. Đính kèm là MusicBox, trình phát nhạc đặc biệt của chúng tôi với "Chế độ Vibe": tự chọn nhạc theo tình huống. Chúc bạn nghe vui.\n\nChào mừng bạn gia nhập,\n— Phòng Nhân sự DIVE\n\nT.B. Cấp trên của bạn rất háo hức được gặp bạn.`), atts: [{ kind: 'app', name: 'MusicBox.exe' }] }); }
  // Boss writes only after you've installed MusicBox from that mail
  while (!S.apps.includes('MusicBox.exe')) { await wait(500); if (S.day !== 1 || S.flags.briefStarted || !S.player) return; }
  await wait(2500);
  if (S.day !== 1 || S.flags.briefStarted) return;
  S.flags.d1Yap = true; S.unread.boss = 1; S.flags.ping = 'yap'; SFX.vibrate();
  toast('Yappy Yappy', '<b>Boss</b> sent you a message.', () => openYap('boss'));
  save(); refresh();
  if (VIEWS.yap) openYap('boss');   // Yappy already open: Boss starts talking right away
}
async function main() {
  try { if (localStorage.getItem('cyfh_crt') === '0') document.body.classList.add('nocrt'); } catch (e) { }
  applyLangFonts(); trStart();
  await loadDialogueData();
  if (/[?&]langcheck\b/.test(location.search)) window.UI_MISS = UI_MISS;
  if (!LANG) { await langPicker(); const src = DD.source; DD = compileData(DD_TEXTS); DD.source = src; }   // the lines were read before the choice
  buildTaskbar(); renderIcons(); renderTray();
  if (SURGERY) { document.addEventListener('pointerdown', () => auInit(), { once: true }); await bootOS(); srgBoot(); return; }   // the surgery prototype: straight to its lab
  let saved = loadSave();
  let auto = false; try { auto = sessionStorage.getItem('cyfh_autostart') === '1'; sessionStorage.removeItem('cyfh_autostart'); } catch (e) { }   // Designer kit ▸ Big days
  // no title screen: it's a computer, not a game. A save just carries on; otherwise straight to setup.
  // The Test chamber opens with ?chamber (full build only).
  let pick = !DEMO && !auto && (CHAMBER_BUILD || /[?&]chamber\b/.test(location.search)) ? 'chamber' : saved && saved.player ? 'continue' : 'new';
  // the copy hosted on GitHub Pages (or ?menu anywhere) opens on a small menu: Continue · New game · Test chamber
  if (!DEMO && !CHAMBER_BUILD && !auto && pick !== 'chamber' && (/\.github\.io$/.test(location.hostname) || /[?&]menu\b/.test(location.search))) pick = await titleScreen(!!(saved && saved.player));
  document.addEventListener('pointerdown', () => auInit(), { once: true });
  if (pick === 'chamber' && !DEMO) { await bootOS(); openChamber(); return; }
  if (pick === 'new') { wipeSave(); saved = null; }
  if (saved && saved.player) {
    // autosave: continue from the last checkpoint, no menus
    S = Object.assign(fresh(), saved); S.tq = null; S.tqNext = null;   // a timed question does not survive a reload
    if (DEMO && !S.flags.demoNewsMail && S.apps.includes('Newsie.exe') && !(S.mail || []).some(m => (m.atts || []).some(x => x.name === 'Newsie.exe'))) S.apps = S.apps.filter(x => x !== 'Newsie.exe');   // older demo saves: Newsie only arrives with HR's mail on night 1
    if (!DEMO && !S.apps.includes('Newsie.exe') && (S.day > 1 || S.flags.demoNewsMail)) { S.apps.unshift('Newsie.exe'); S.appDay = S.appDay || {}; if (S.appDay['Newsie.exe'] == null) S.appDay['Newsie.exe'] = S.day; }   // v140: Newsie ships with DIVE OS
    S.active = null; S.queue = []; S.dyn = {}; S.session = null;
    await bootOS();
    if (S.flags.testRun) testRunBanner();
    if (S.flags.ended) { refresh(); endGame(); return; }
    if (DEMO && S.at === 'demo_end') { refresh(); demoEnd(); return; }
    if (S.flags.rayFace) WHO.boss.name = 'Ray';
    if (S.at === 'reckoning') { S.day = LAST_DAY; await beginReckoning(); return; }
    if (S.at === 'd1') { S.flags.briefStarted = false; S.logs.boss = []; day1Start(); await lockScreen('Welcome back'); day1Arrive(); return; }
    if (S.at === 'night') { S.phase = 'day'; S.session = null; await goNight(); return; }
    await beginMorning(); return;
  }
  const av = AVV(), player = await (av === 2 ? setupScreenV2() : setupScreen(av === 3 ? 'w98' : ''));
  S = fresh(); S.player = player; day1Start();
  await wakeUp(); day1Arrive();
}
