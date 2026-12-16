/* =========================================================
   AVATAR CREATOR v2 (test): a big pixel bust in a soft anime style (no mouth, heavy-lidded eyes), with colour options.
   On Yes the portrait turns to white light and shrinks, flickering, into a small chibi sprite: the in-game avatar.
   The original creator (setupScreen) is kept. v2 is used for new games only when it's switched on in the Test chamber
   (localStorage cyfh_av2 = '1') or the page is opened with ?av2.
   ========================================================= */
const AV2 = () => { try { return localStorage.getItem('cyfh_av2') === '1' || /[?&]av2\b/.test(location.search); } catch (e) { return false; } };
const HAIR2 = ['Long', 'Bob', 'Twin tails', 'Ponytail', 'Hime'];
const BANGS2 = ['Blunt', 'Side-swept', 'Parted'];
const OUTFIT2 = [['Sailor', 13], ['Blouse', 12], ['Hoodie', 7], ['Cardigan', 1]];
const ACC2 = ['None', 'Hairclip', 'Ribbon bow', 'Headphones', 'Cat ears', 'Star pin'];
const hx = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const mixc = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
function av2Cols(p) {
  const hc = HAIRC[p.hc][1], sk = SKIN[p.skin][1], ec = EYEC[p.eye][1], oc = PALETTE[p.oc][1];
  return { hc, hd: mixc(hc, '#1a0d24', .35), hl: mixc(hc, '#ffffff', .38), sk, sd: mixc(sk, '#c0607a', .22), ec, ed: mixc(ec, '#1a0d24', .55), el: mixc(ec, '#ffffff', .45),
    oc, od: mixc(oc, '#1a0d24', .3), ol: mixc(oc, '#ffffff', .4), wh: '#f6f2fa', wd: '#d9cfe6', ln: '#3a2340', pk: '#ff8cb8', ac: oc === PALETTE[9][1] ? '#ffd86e' : '#d0303c' };
}
// snap every pixel to one of the colours used, drop soft edges and add a dark outline: shapes become pixel art
function av2Pixelize(c, cols) {
  const x = c.getContext('2d'), W = c.width, H = c.height, img = x.getImageData(0, 0, W, H), d = img.data, pal = [...new Set(cols)].map(hx);
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 120) { d[i + 3] = 0; continue; }
    let best = 0, bd = 1e9; pal.forEach((q, k) => { const e = (d[i] - q[0]) ** 2 + (d[i + 1] - q[1]) ** 2 + (d[i + 2] - q[2]) ** 2; if (e < bd) { bd = e; best = k; } });
    d[i] = pal[best][0]; d[i + 1] = pal[best][1]; d[i + 2] = pal[best][2]; d[i + 3] = 255;
  }
  const out = [];
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) {
    const i = (y * W + X) * 4; if (d[i + 3]) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const u = X + a, v = y + b; return u >= 0 && v >= 0 && u < W && v < H && d[(v * W + u) * 4 + 3]; })) out.push(i);
  }
  const L = hx('#3a2340'); out.forEach(i => { d[i] = L[0]; d[i + 1] = L[1]; d[i + 2] = L[2]; d[i + 3] = 255; });
  x.putImageData(img, 0, 0);
}
// the big bust: 64 × 80, shown at 4×
function drawPortrait2(cv, p, blink) {
  const C = av2Cols(p), W = 64, H = 80, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), F = (col, f) => { x.fillStyle = col; x.beginPath(); f(); x.fill(); };
  const ell = (cx, cy, rx, ry) => x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2), poly = pts => { x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.closePath(); };
  // hair behind the head
  if (p.hair === 0 || p.hair === 4) F(C.hc, () => { ell(32, 27, 19, 18); x.rect(13, 27, 38, 53); });
  if (p.hair === 1) F(C.hc, () => { ell(32, 28, 19, 19); poly([13, 28, 51, 28, 50, 50, 44, 53, 20, 53, 14, 50]); });
  if (p.hair === 2) { F(C.hc, () => { ell(32, 28, 19, 18); x.rect(14, 28, 36, 16); }); F(C.hc, () => { ell(9, 52, 6, 22); ell(55, 52, 6, 22); }); F(C.hd, () => { ell(9, 60, 3, 12); ell(55, 60, 3, 12); }); }
  if (p.hair === 3) { F(C.hc, () => { ell(32, 28, 19, 18); x.rect(14, 28, 36, 18); }); F(C.hc, () => { x.moveTo(44, 16); x.quadraticCurveTo(64, 26, 58, 72); x.lineTo(50, 70); x.quadraticCurveTo(54, 36, 42, 24); x.closePath(); }); }
  if (p.hair === 0 || p.hair === 4) F(C.hd, () => { x.rect(15, 46, 3, 34); x.rect(46, 46, 3, 34); });
  // neck and body
  F(C.sk, () => x.rect(28, 44, 8, 16)); F(C.sd, () => x.rect(28, 46, 8, 4));
  const torso = () => { x.moveTo(6, 80); x.quadraticCurveTo(8, 64, 24, 59); x.lineTo(40, 59); x.quadraticCurveTo(56, 64, 58, 80); x.closePath(); };
  const o = p.outfit;
  if (o === 0) { F(C.wh, torso); F(C.oc, () => poly([22, 58, 42, 58, 52, 64, 40, 70, 32, 64, 24, 70, 12, 64])); F(C.wh, () => poly([26, 59, 38, 59, 32, 64])); F(C.ac, () => poly([27, 64, 37, 64, 32, 69])); F(C.ac, () => poly([31, 68, 33, 68, 35, 76, 29, 76])); }
  if (o === 1) { F(C.oc, torso); F(C.wh, () => { ell(26, 61, 6, 3.5); ell(38, 61, 6, 3.5); }); F(C.od, () => poly([29, 63, 35, 63, 34, 80, 30, 80])); F(C.ac, () => { ell(29, 62, 3, 2); ell(35, 62, 3, 2); }); }
  if (o === 2) { F(C.od, () => { ell(32, 59, 13, 4); }); F(C.oc, torso); F(C.od, () => poly([24, 70, 40, 70, 42, 80, 22, 80])); }
  if (o === 3) { F(C.oc, torso); F(C.wh, () => poly([26, 59, 38, 59, 34, 80, 30, 80])); F(C.od, () => poly([26, 59, 30, 59, 31, 80, 28, 80])); F(C.od, () => poly([34, 59, 38, 59, 36, 80, 33, 80])); }
  // face
  F(C.sk, () => { x.moveTo(17, 26); x.bezierCurveTo(17, 41, 25, 47, 32, 48.5); x.bezierCurveTo(39, 47, 47, 41, 47, 26); x.bezierCurveTo(47, 12, 17, 12, 17, 26); });
  F(C.sk, () => { ell(17, 34, 2, 3); ell(47, 34, 2, 3); });
  F(C.sd, () => x.rect(18, 25, 28, 3));
  // cat ears sit on top of the head
  if (p.acc === 4) { F(C.hc, () => { poly([14, 16, 18, 2, 25, 10]); poly([50, 16, 46, 2, 39, 10]); }); F(C.pk, () => { poly([17, 13, 19, 6, 22, 11]); poly([47, 13, 45, 6, 42, 11]); }); }
  // hair over the head: cap, side locks, bangs
  F(C.hc, () => ell(32, 22, 18.5, 12));
  F(C.hc, () => { x.rect(14, 20, 6, p.hair === 4 ? 40 : 26); x.rect(44, 20, 6, p.hair === 4 ? 40 : 26); });
  if (p.hair === 4) F(C.hd, () => { x.rect(14, 58, 6, 2); x.rect(44, 58, 6, 2); });
  if (p.bangs === 0) F(C.hc, () => poly([16, 14, 48, 14, 48, 27, 45, 28.5, 42, 26, 39, 28.5, 36, 26, 33, 28.5, 30, 26, 27, 28.5, 24, 26, 21, 28.5, 18, 26, 16, 28]));
  if (p.bangs === 1) F(C.hc, () => poly([15, 14, 49, 14, 49, 23, 44, 24, 38, 25.5, 31, 27, 25, 28, 20, 30, 16, 32]));
  if (p.bangs === 2) F(C.hc, () => poly([15, 14, 49, 14, 49, 29, 45, 27, 40, 23, 33, 17, 31, 17, 24, 23, 19, 27, 15, 29]));
  F(C.hl, () => { x.rect(20, 17, 8, 1.6); x.rect(36, 17, 8, 1.6); });                               // the light ring on the hair
  F(C.hd, () => { x.rect(16, 30, 1.5, 14); x.rect(46.5, 30, 1.5, 14); });
  if (p.hair === 2) F(C.ac, () => { ell(14, 30, 2.5, 2.5); ell(50, 30, 2.5, 2.5); });
  if (p.hair === 3) F(C.ac, () => ell(46, 19, 2.5, 2.5));
  if (p.acc === 2) F(C.ac, () => { poly([40, 8, 47, 4, 47, 13]); poly([54, 8, 47, 4, 47, 13]); ell(47, 8, 2, 2); });
  if (p.acc === 3) { x.strokeStyle = C.ln; x.lineWidth = 2.5; x.beginPath(); x.ellipse(32, 24, 19, 16, 0, Math.PI, 0); x.stroke(); F(C.ln, () => { x.rect(11, 26, 6, 11); x.rect(47, 26, 6, 11); }); F(C.pk, () => { x.rect(12, 28, 3, 7); x.rect(49, 28, 3, 7); }); }
  av2Pixelize(c, Object.values(C));
  // pixel-exact details on top
  const R = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  const eye = (cx, outer) => {   // big, heavy-lidded: a thick upper lash with a little wing, a tall iris, light pooling at the bottom
    const o = outer < 0 ? cx - 5 : cx + 4;
    if (blink) { R(C.ln, cx - 4, 34, 8, 1); R(C.ln, o, 33, 1, 1); R(C.sd, cx - 2, 35, 4, 1); return; }
    R(C.wh, cx - 4, 31, 8, 6);
    R(C.ln, cx - 3, 29, 6, 1); R(C.ln, cx - 4, 30, 8, 1); R(C.ln, o, 29, 1, 2); R(C.ln, o + outer, 28, 1, 1);
    R(C.ed, cx - 3, 31, 6, 1); R(C.ec, cx - 3, 32, 6, 3); R(C.el, cx - 3, 35, 6, 1); R(C.el, cx - 2, 36, 4, 1); R(C.ec, cx - 3, 36, 1, 1); R(C.ec, cx + 2, 36, 1, 1);
    R(C.ed, cx - 1, 32, 2, 3);
    R('#ffffff', cx, 32, 2, 1); R('#ffffff', cx + 1, 33, 1, 1); R('#ffffff', cx - 2, 35, 1, 1);
    R(C.sd, outer < 0 ? cx - 4 : cx + 1, 37, 3, 1);
  };
  [24, 32, 40].forEach(a => R(C.hd, a, 19, 1, 5));                                                      // strands in the bangs
  eye(25, -1); eye(39, 1);
  R(C.sd, 32, 40, 1, 1);                                                                                // nose
  [[20, 39], [22, 39], [24, 39], [40, 39], [42, 39], [44, 39]].forEach(([a, b]) => R(C.pk, a, b, 1, 1));                      // a little blush
  if (p.acc === 1) { R('#ffd86e', 42, 20, 6, 1); R('#ffd86e', 43, 22, 6, 1); R(C.ln, 41, 20, 1, 1); R(C.ln, 42, 22, 1, 1); }
  if (p.acc === 5) { R('#ffd86e', 21, 18, 3, 1); R('#ffd86e', 22, 17, 1, 3); R('#fff5c0', 22, 18, 1, 1); }
  if (p.outfit === 2) { R(C.wh, 29, 61, 1, 6); R(C.wh, 35, 61, 1, 6); }
  if (p.outfit === 3) { R(C.ol, 29, 66, 1, 1); R(C.ol, 29, 71, 1, 1); R(C.ol, 29, 76, 1, 1); }
  const v = cv.getContext('2d'); v.imageSmoothingEnabled = false; v.clearRect(0, 0, cv.width, cv.height); v.drawImage(c, 0, 0, cv.width, cv.height);
}
// the in-game sprite: a chibi, 32 × 32
function drawChibi2(cv, p, blink) {
  const C = av2Cols(p), x = cv.getContext('2d'); x.clearRect(0, 0, 32, 32);
  const R = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  if (p.hair === 0 || p.hair === 4) { R(C.hc, 6, 8, 20, 20); R(C.hd, 7, 25, 18, 3); }
  if (p.hair === 1) { R(C.hc, 6, 8, 20, 13); R(C.hd, 7, 20, 18, 1); }
  if (p.hair === 2) { R(C.hc, 6, 8, 20, 10); R(C.hc, 2, 10, 5, 14); R(C.hc, 25, 10, 5, 14); R(C.hd, 3, 21, 3, 3); R(C.hd, 26, 21, 3, 3); R(C.ac, 5, 10, 2, 2); R(C.ac, 25, 10, 2, 2); }
  if (p.hair === 3) { R(C.hc, 6, 8, 20, 11); R(C.hc, 24, 6, 5, 15); R(C.hd, 25, 19, 3, 2); R(C.ac, 23, 7, 2, 2); }
  // body
  const o = p.outfit;
  R(C.sk, 14, 21, 4, 2);
  if (o === 0) { R(C.wh, 9, 23, 14, 9); R(C.oc, 9, 23, 14, 2); R(C.oc, 11, 25, 2, 1); R(C.oc, 19, 25, 2, 1); R(C.ac, 15, 25, 2, 3); }
  if (o === 1) { R(C.oc, 9, 23, 14, 9); R(C.wh, 11, 23, 4, 2); R(C.wh, 17, 23, 4, 2); R(C.ac, 15, 24, 2, 2); }
  if (o === 2) { R(C.oc, 9, 23, 14, 9); R(C.od, 11, 22, 10, 2); R(C.wh, 13, 24, 1, 3); R(C.wh, 18, 24, 1, 3); }
  if (o === 3) { R(C.oc, 9, 23, 14, 9); R(C.wh, 14, 23, 4, 9); R(C.ol, 15, 26, 1, 1); R(C.ol, 15, 29, 1, 1); }
  // head: big and round
  R(C.sk, 9, 9, 14, 12); R(C.sk, 10, 21, 12, 1); R(C.sk, 8, 12, 1, 5); R(C.sk, 23, 12, 1, 5);
  if (p.acc === 4) { R(C.hc, 7, 2, 4, 4); R(C.hc, 21, 2, 4, 4); R(C.pk, 8, 3, 2, 2); R(C.pk, 22, 3, 2, 2); }
  R(C.hc, 8, 5, 16, 5); R(C.hc, 9, 4, 14, 1); R(C.hc, 7, 8, 2, 10); R(C.hc, 23, 8, 2, 10);
  if (p.hair === 4) { R(C.hc, 7, 8, 2, 15); R(C.hc, 23, 8, 2, 15); }
  if (p.bangs === 0) { R(C.hc, 9, 9, 14, 2); [9, 13, 17, 21].forEach(a => R(C.hc, a, 11, 2, 1)); }
  if (p.bangs === 1) { R(C.hc, 9, 9, 14, 1); R(C.hc, 9, 10, 10, 1); R(C.hc, 9, 11, 5, 1); }
  if (p.bangs === 2) { R(C.hc, 9, 9, 5, 2); R(C.hc, 18, 9, 5, 2); R(C.hc, 9, 11, 2, 1); R(C.hc, 21, 11, 2, 1); }
  R(C.hl, 11, 6, 3, 1); R(C.hl, 18, 6, 3, 1);
  // tall eyes, no mouth, rosy cheeks (eyes as the patient sprites)
  if (blink) { R(C.ln, 11, 15, 3, 1); R(C.ln, 18, 15, 3, 1); }
  else [11, 18].forEach(a => { R(C.ln, a, 12, 3, 1); R(C.ed, a, 13, 3, 1); R(C.ec, a, 14, 3, 2); R(C.el, a, 16, 3, 1); R('#fff', a + 1, 13, 1, 1); R('#fff', a + 2, 14, 1, 1); });
  R(C.pk, 9, 17, 2, 1); R(C.pk, 21, 17, 2, 1);
  if (p.acc === 1) { R('#ffd86e', 20, 7, 3, 1); R('#ffd86e', 21, 8, 3, 1); }
  if (p.acc === 2) { R(C.ac, 18, 2, 3, 3); R(C.ac, 22, 2, 3, 3); R(C.od, 21, 3, 1, 1); }
  if (p.acc === 3) { R(C.ln, 8, 4, 16, 1); R(C.ln, 5, 9, 3, 6); R(C.ln, 24, 9, 3, 6); R(C.pk, 6, 10, 1, 4); R(C.pk, 25, 10, 1, 4); }
  if (p.acc === 5) { R('#ffd86e', 11, 7, 1, 3); R('#ffd86e', 10, 8, 3, 1); }
  const img = x.getImageData(0, 0, 32, 32), d = img.data, out = [];
  for (let y = 0; y < 32; y++) for (let xx = 0; xx < 32; xx++) {
    const i = (y * 32 + xx) * 4; if (d[i + 3]) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const X = xx + a, Y = y + b; return X >= 0 && Y >= 0 && X < 32 && Y < 32 && d[(Y * 32 + X) * 4 + 3]; })) out.push(i);
  }
  out.forEach(i => { d[i] = 58; d[i + 1] = 35; d[i + 2] = 64; d[i + 3] = 255; });
  x.putImageData(img, 0, 0);
}
const av2White = src => { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return c; };
function sfxMorph() {
  const ctx = AU.ctx; if (!ctx || !AU.on) return;
  const t0 = ctx.currentTime + .02, out = ctx.createGain(); out.gain.value = 1; out.connect(AU.master); out.connect(auVerb());
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(220, t0); o.frequency.exponentialRampToValueAtTime(1760, t0 + 1.8);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.05, t0 + .3); g.gain.exponentialRampToValueAtTime(.0001, t0 + 2); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 2.1);
  [0, .18, .34, .48, .6, .7, .79, .87, .94, 1, 1.05, 1.1].forEach((dt, i) => {   // flicker blips, faster and faster
    const t = t0 + .5 + dt, b = ctx.createOscillator(), bg = ctx.createGain(); b.type = 'square'; b.frequency.value = i % 2 ? 1320 : 990;
    bg.gain.setValueAtTime(.02, t); bg.gain.exponentialRampToValueAtTime(.0001, t + .05); b.connect(bg); bg.connect(out); b.start(t); b.stop(t + .06);
  });
  [72, 76, 79, 84].forEach((m, i) => { const t = t0 + 1.75 + i * .07, b = ctx.createOscillator(), bg = ctx.createGain(); b.type = 'sine'; b.frequency.value = mtof(m);
    bg.gain.setValueAtTime(0, t); bg.gain.linearRampToValueAtTime(.05, t + .01); bg.gain.exponentialRampToValueAtTime(.0001, t + 1.2); b.connect(bg); bg.connect(out); b.start(t); b.stop(t + 1.3); });
}
// the morph: portrait → white light → flickering shrink → white chibi → colour
async function av2Morph(stage, P) {
  const big = document.createElement('canvas'); big.width = 64; big.height = 80; drawPortrait2(big, P, false);
  const small = document.createElement('canvas'); small.width = small.height = 32; drawChibi2(small, P, false);
  const bigW = av2White(big), smallW = av2White(small);
  stage.innerHTML = '<div class="av2-glow"></div><canvas class="av2-fig" width="64" height="80"></canvas>';
  const fig = $('.av2-fig', stage), fx = fig.getContext('2d'); fx.imageSmoothingEnabled = false;
  const show = (src, w, h) => { fig.width = src.width; fig.height = src.height; fx.imageSmoothingEnabled = false; fx.drawImage(src, 0, 0); fig.style.width = w + 'px'; fig.style.height = h + 'px'; };
  show(big, 256, 320); await wait(REDUCED ? 100 : 350); sfxMorph();
  if (REDUCED) { show(smallW, 160, 160); await wait(300); show(small, 160, 160); await wait(500); return small; }
  // 1. turn to light
  stage.classList.add('lit');
  for (let i = 0; i <= 10; i++) { fx.clearRect(0, 0, 64, 80); fx.globalAlpha = 1; fx.drawImage(big, 0, 0); fx.globalAlpha = i / 10; fx.drawImage(bigW, 0, 0); fx.globalAlpha = 1; await wait(45); }
  // 2. flicker between the two shapes, the big one shrinking, faster and faster
  const gaps = [180, 160, 140, 120, 100, 85, 70, 60, 50, 45, 40, 40];
  for (let i = 0; i < gaps.length; i++) {
    const k = 1 - i / gaps.length * .55;
    if (i % 2 === 0) show(bigW, 256 * k, 320 * k); else show(smallW, 160, 160);
    await wait(gaps[i]);
  }
  // 3. settle as the small one, a pop, then the colour comes back
  show(smallW, 160, 160); fig.classList.add('pop'); stage.classList.add('burst'); await wait(380);
  for (let i = 10; i >= 0; i--) { fx.clearRect(0, 0, 32, 32); fx.globalAlpha = 1; fx.drawImage(small, 0, 0); fx.globalAlpha = i / 10; fx.drawImage(smallW, 0, 0); fx.globalAlpha = 1; await wait(50); }
  stage.classList.remove('lit'); await wait(700);
  return small;
}
function setupScreenV2(opts = {}) {
  return new Promise(resolve => {
    const P = { v2: true, name: '', hair: 1, bangs: 0, hc: 2, eye: 8, skin: 1, outfit: 0, oc: 13, acc: 0 };
    const sw = (k, list) => `<div class="set sws" data-k="${k}">${list.map((h, i) => `<button class="sw" data-v="${i}" style="background:${h[1]}" aria-label="${h[0]}" title="${h[0]}"></button>`).join('')}</div>`;
    const pick = (k, n, label) => `<div class="set pick" data-pick="${k}" data-n="${n}"><button class="btn arr" data-d="-1" aria-label="Previous ${label}">◀</button><span class="pk" id="pk-${k}" aria-live="polite"></span><button class="btn arr" data-d="1" aria-label="Next ${label}">▶</button></div>`;
    const el = document.createElement('div'); el.id = 'setup'; el.className = 'av2';
    el.innerHTML = `<section class="win" role="dialog" aria-label="Choose desired appearance"><div class="titlebar" style="cursor:default">${icon('soul')}<span class="tt">Choose desired appearance</span><button class="btn tbtn" disabled aria-label="Minimize">_</button><button class="btn tbtn" disabled aria-label="Close">×</button></div>
     <div class="win-body" style="overflow:visible"><div class="su">
      <div class="su-prev bevel"><canvas id="su-cv" width="256" height="320" aria-label="Avatar preview"></canvas><div class="nm" id="su-nm"></div><button class="btn" id="su-rand">Randomize</button></div>
      <div class="su-opts">
       <div class="su-row"><span>Name</span><div class="set"><input id="su-name" maxlength="18" value="" placeholder="type your name" autocomplete="off" required aria-required="true"></div></div>
       <div class="su-row"><span>Hair</span>${pick('hair', HAIR2.length, 'hair')}</div>
       <div class="su-row"><span>Bangs</span>${pick('bangs', BANGS2.length, 'bangs')}</div>
       <div class="su-row"><span>Hair color</span>${sw('hc', PALETTE)}</div>
       <div class="su-row"><span>Eyes</span>${sw('eye', PALETTE)}</div>
       <div class="su-row"><span>Skin</span>${sw('skin', SKIN)}</div>
       <div class="su-row"><span>Outfit</span>${pick('outfit', OUTFIT2.length, 'outfit')}</div>
       <div class="su-row"><span>Outfit color</span>${sw('oc', PALETTE)}</div>
       <div class="su-row"><span>Accessory</span>${pick('acc', ACC2.length, 'accessory')}</div>
      </div></div>
      <div class="su-foot"><span class="su-sync su-beta no-tr">${TL('Avatar Overrider 1.0.0-rc · experimental build, may be unstable', 'Avatar Overrider 1.0.0-rc · bản thử nghiệm, có thể không ổn định')}</span><div class="su-btns"><button class="btn primary" id="su-ok">Confirm</button></div></div></div></section>
      <div class="su-egg no-tr" id="su-egg" hidden aria-live="assertive"></div>`;
    document.body.appendChild(el); winPop($('.win', el));
    const cv = $('#su-cv', el), paint = blink => drawPortrait2(cv, P, blink);
    const NAMES = { hair: HAIR2, bangs: BANGS2, outfit: OUTFIT2.map(o => o[0]), acc: ACC2 };
    const upd = () => {
      $$('.set[data-k]', el).forEach(s => $$('[data-v]', s).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === P[s.dataset.k]))));
      $$('[data-pick]', el).forEach(s => { const k = s.dataset.pick; $('#pk-' + k, el).textContent = `Type ${P[k] + 1}`; s.title = NAMES[k][P[k]]; });
      $('#su-nm', el).textContent = P.name || '—'; paint(false);
      const ok = $('#su-ok', el); if (ok) { ok.disabled = !P.name; ok.title = P.name ? '' : 'Enter a name first'; }
    };
    $$('[data-pick]', el).forEach(s => s.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; auInit(); SFX.pop(); const k = s.dataset.pick, n = +s.dataset.n; P[k] = (P[k] + +b.dataset.d + n) % n; if (k === 'outfit') P.oc = OUTFIT2[P.outfit][1]; upd(); }));
    $$('.set[data-k]', el).forEach(s => s.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; auInit(); SFX.pop(); P[s.dataset.k] = +b.dataset.v; upd(); }));
    let lastStreamer = null;
    $('#su-name', el).addEventListener('input', e => {
      P.name = e.target.value.replace(/[<>]/g, '').trim(); upd();
      const st = DEMO && !nameEgg(P.name) ? streamerFor(P.name) : null, box = $('#su-egg', el);
      if (st && st.key !== lastStreamer) {
        box.innerHTML = `<div class="su-egg-avs"><img class="av" src="${eggAvatar('@feeva')}" alt=""></div><div class="su-egg-tx">${esc(STREAMER_TEXT())}</div>`;
        box.classList.remove('out'); box.hidden = false; SFX.chime && SFX.chime();
        clearTimeout(box._t1); clearTimeout(box._t2);
        box._t1 = setTimeout(() => { box.classList.add('out'); box._t2 = setTimeout(() => { box.hidden = true; box.classList.remove('out'); }, 700); }, REDUCED ? 4500 : 5500);
      } else if (!st) box.hidden = true;
      lastStreamer = st ? st.key : null;
    });
    $('#su-rand', el).onclick = () => { auInit(); SFX.pop(); const r = n => Math.random() * n | 0; P.hair = r(HAIR2.length); P.bangs = r(BANGS2.length); P.hc = r(PALETTE.length); P.eye = r(PALETTE.length); P.skin = r(SKIN.length); P.outfit = r(OUTFIT2.length); P.oc = r(PALETTE.length); P.acc = r(ACC2.length); upd(); };
    const blinkIv = setInterval(() => { paint(true); setTimeout(() => paint(false), 140); }, 3400);
    const glTimers = [setTimeout(() => {   // the same silent glitch as the original, once, ~10 s in
      if (!el.isConnected || $('.su-modal', el)) return;
      el.classList.add('su-glitch');
      for (let i = 0; i < 5; i++) setTimeout(() => { if (el.isConnected) drawPortrait2(cv, { ...P, skin: (P.skin + i + 1) % SKIN.length, eye: (P.eye + 3 * i) % PALETTE.length }, i % 2); }, 90 * i);
      setTimeout(() => { el.classList.remove('su-glitch'); paint(false); }, REDUCED ? 900 : 640);
    }, 10000)];
    $('#su-ok', el).onclick = () => {
      if (!P.name) { SFX.buzz(); $('#su-name', el).focus(); $('#su-name', el).classList.add('need'); return; }
      const egg = nameEgg(P.name);
      if (egg) {
        auInit(); SFX.error();
        const w = $('.win', el); w.classList.remove('su-nope'); void w.offsetWidth; w.classList.add('su-nope');
        const box = $('#su-egg', el);
        box.innerHTML = `${egg.av.length ? `<div class="su-egg-avs">${egg.av.map(k => `<img class="av" src="${eggAvatar(k)}" alt="">`).join('')}</div>` : ''}<div class="su-egg-tx">${esc(egg.text)}</div>`;
        box.classList.remove('out'); box.hidden = false; $('#su-name', el).focus();
        clearTimeout(box._t1); clearTimeout(box._t2);
        box._t1 = setTimeout(() => { box.classList.add('out'); box._t2 = setTimeout(() => { box.hidden = true; box.classList.remove('out'); }, 700); }, REDUCED ? 3000 : 3500);
        return;
      }
      auInit(); SFX.click();
      const m = document.createElement('div'); m.className = 'su-modal';
      m.innerHTML = `<div class="card bevel" role="alertdialog" aria-label="Confirm appearance"><p>Is this how you want to look?<br>This can't be changed later.</p><div class="row"><button class="btn" id="su-no">No</button><button class="btn primary" id="su-yes">Yes</button></div></div>`;
      $('.win', el).appendChild(m); $('#su-yes', m).focus();
      $('#su-no', m).onclick = () => { SFX.click(); m.remove(); };
      $('#su-yes', m).onclick = async () => {
        clearInterval(blinkIv); glTimers.forEach(clearTimeout); SFX.click();
        P.name = P.name.slice(0, 18);
        m.className = 'su-modal av2-stage'; const small = await av2Morph(m, P);
        const player = { ...P, avatar: small.toDataURL() };
        m.className = 'su-modal';
        m.innerHTML = `<div class="card bevel load" role="status"><p id="ld-t">Creating avatar…</p><div class="ldbar"><i id="ld-b"></i></div></div>`;
        const bar = $('#ld-b', m), txt = $('#ld-t', m);
        for (let i = 0; i <= 100; i += 4) { bar.style.width = i + '%'; await wait(REDUCED ? 5 : 45); }
        txt.textContent = 'Overriding memor…'; bar.style.width = '0%';
        for (let i = 0; i <= 36; i += 4) { bar.style.width = i + '%'; await wait(REDUCED ? 5 : 70); }
        const bo = document.createElement('div'); bo.id = 'blackout'; document.body.appendChild(bo);
        el.remove();
        await wait(opts.preview ? 400 : 1600);
        resolve(player);
      };
    };
    upd(); $('#su-name', el).focus();
  });
}
// Test chamber: run either creator on its own and show what it made, without starting a game
async function avCreatorPreview(v2) {
  const player = await (v2 ? setupScreenV2({ preview: true }) : setupScreen());
  const bo = $('#blackout'); if (bo) bo.remove();
  const box = document.createElement('div'); box.className = 'su-egg av2-result';
  box.innerHTML = `<div class="su-egg-avs"><img class="av" src="${player.avatar}" alt=""></div><div class="su-egg-tx">${esc(player.name)} · ${v2 ? 'creator v2' : 'original creator'}</div>`;
  document.body.appendChild(box); setTimeout(() => { box.classList.add('out'); setTimeout(() => box.remove(), 700); }, 4000);
}
