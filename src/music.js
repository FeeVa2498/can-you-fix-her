/* =========================================================
   SOUND OF THE MACHINE · until MusicBox.exe is installed there is no music at all, only an old PC:
   (v121: silent; the machine makes no ambient sound any more).
   MusicBox.exe (Prim's layer-1 gift): a compact Y2K media-player skin. Two modes:
   Playlist (you pick) and Vibe (it picks a track for what's happening on screen).
   Tracks are composed live with WebAudio, plus the projector theme (audio/projector_bgm.mp3).
   ========================================================= */
const PC = { on: false };
// v121: no machine ambience at all (fan, hum and disk clicks went in v120, the CRT whine now too).
// PC.out stays as a silent node so the code that talks to it keeps working.
function pcAmbience() {
  if (PC.on || !AU.ctx) return; PC.on = true;
  PC.out = AU.ctx.createGain(); PC.out.gain.value = 0;
}
// disk activity used to click here (opening windows, installing); the PC sounds are gone, so it's silent
function pcBusy() { }

/* ---------------- tracks ---------------- */
const mt = m => 440 * Math.pow(2, (m - 69) / 12);
function mbNote(f, t, dur, vol, type = 'triangle', o = {}) {
  const ctx = AU.ctx, os = ctx.createOscillator(), g = ctx.createGain(); os.type = type; os.frequency.value = f; if (o.det) os.detune.value = o.det;
  const a = o.a || .01, rl = o.r || dur * .6;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.setTargetAtTime(0, t + Math.max(a, dur - rl), rl / 3);
  os.connect(g); g.connect(MB.bus); os.start(t); os.stop(t + dur + 1);
}
function mbHat(t, vol = .02, hp = 7000, dur = .03) { noiseHit(t, dur, hp, vol, MB.bus); }
function mbKick(t, vol = .25) { const ctx = AU.ctx, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .18); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g); g.connect(MB.bus); o.start(t); o.stop(t + .35); }
// live fallback for the recorded Holiday-style tracks: 7th-chord stabs, a bass figure and hats over a list of chords
function jazzBar(chs, o = {}) {
  return (t, k, B) => { const ch = chs[k % chs.length], s = B / 8, kit = o.kit ?? 1;
    [0, 3, 6].forEach(i => ch.slice(1).forEach(m => mbNote(mt(m + (m < 60 ? 12 : 0)), t + i * s, s * .8, .022, o.wave || 'triangle', { r: .08 })));
    const r = ch[0] >= 50 ? ch[0] - 12 : ch[0];
    mbNote(mt(r), t, s * 2.5, .08, 'triangle'); mbNote(mt(r + 7), t + s * 3, s * 1.5, .06, 'triangle'); mbNote(mt(r), t + s * 4, s * 2, .07, 'triangle');
    for (let i = 0; i < 8; i++) mbHat(t + i * s, (i % 2 ? .008 : .014) * kit, 6000); };
}
const TRACKS = [
  { id: 'lull', title: 'Desktop Lull', by: 'DIVE OS', bpm: 72,
    bar(t, k, B) { const ch = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]][k % 4];
      ch.forEach((m, i) => mbNote(mt(m), t + i * .03, B, .045, 'triangle', { a: .4, r: 1.2, det: (Math.random() - .5) * 8 }));
      mbNote(mt(ch[0] - 24), t, B * .9, .09, 'sine', { a: .05 });
      [0, 3, 5, 6].forEach(s => { if (Math.random() < .7) mbNote(mt(ch[(s + k) % 4] + 12), t + s * B / 8, .6, .03, 'sine', { r: .5 }); }); } },
  { id: 'lane', title: 'Memory Lane', by: 'DIVE OS', bpm: 104, vibe: 'map',
    bar(t, k, B) { const ch = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]][k % 4], s = B / 8;
      for (let i = 0; i < 8; i++) { mbNote(mt(ch[i % 3] + 12), t + i * s, s * .9, .028, 'square', { r: .05 }); if (i % 2 === 0) mbHat(t + i * s, .012); }
      mbNote(mt(ch[0] - 12), t, s * 3, .07, 'square', { r: .1 }); mbNote(mt(ch[0] - 12), t + 4 * s, s * 3, .06, 'square', { r: .1 });
      if (k % 2) mbNote(mt(ch[2] + 24), t + 6 * s, s * 2, .02, 'triangle'); } },
  { id: 'projector', title: 'Projector Dream', by: 'DIVE·PROJ', file: 'audio/projector_bgm.mp3', vibe: 'level' },
  { id: 'night', title: 'Night Messages', by: 'DIVE OS', bpm: 64,
    bar(t, k, B) { const ch = [[62, 65, 69, 72, 76], [55, 59, 62, 65, 69], [60, 64, 67, 71, 74], [57, 60, 64, 67, 71]][k % 4], s = B / 8;
      ch.forEach((m, i) => { mbNote(mt(m), t + i * .04, B * .7, .03, 'sine', { a: .02, r: 1.4 }); mbNote(mt(m) * 2.005, t + i * .04, .4, .006, 'sine'); });
      mbNote(mt(ch[0] - 24), t, s * 3, .1, 'sine'); mbNote(mt(ch[0] - 24), t + s * 5, s * 2, .07, 'sine');
      [2, 6].forEach(i => mbHat(t + i * s, .015, 3500, .08)); if (Math.random() < .6) mbNote(mt(ch[4] + 12), t + s * 5.5, .5, .02, 'triangle'); } },
  // the daytime track: idle on the desktop and every chat in the day. The arranged recording (4 bars of backing, then the
  // whistle) plays the intro once and loops bars 4–28; the live version below is the fallback if the file can't load.
  { id: 'holiday', title: 'Holiday', by: 'r.admin', bpm: 120, vibe: ['desktop', 'boss'],
    file: 'audio/holiday.mp3', loopStart: 8, loopEnd: 56, gain: .5,
    bar(t, k, B) { const ch = [[62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71], [57, 61, 64, 67]][k % 4], s = B / 8;
      [0, 3, 6].forEach(i => ch.slice(1).forEach(m => mbNote(mt(m), t + i * s, s * .8, .022, 'triangle', { r: .08 })));
      mbNote(mt(ch[0] - 12), t, s * 2.5, .08, 'triangle'); mbNote(mt(ch[0] - 5), t + s * 3, s * 1.5, .06, 'triangle'); mbNote(mt(ch[0] - 12), t + s * 4, s * 2, .07, 'triangle');
      for (let i = 0; i < 8; i++) mbHat(t + i * s, i % 2 ? .008 : .014, 6000); } },
  { id: 'overclock', title: 'Overclock', by: 'DIVE OS', bpm: 136, vibe: 'tired',
    bar(t, k, B) { const ch = [[57, 60, 64, 69], [56, 59, 62, 68], [53, 57, 60, 65], [52, 56, 59, 64]][k % 4], s = B / 16;
      for (let i = 0; i < 16; i++) mbNote(mt(ch[i % 4] + 12), t + i * s, s * .8, .022, 'square', { r: .03 });
      [0, 4, 8, 12].forEach(i => mbKick(t + i * s, .18)); [2, 6, 10, 14].forEach(i => mbHat(t + i * s, .02));
      mbNote(mt(ch[0] - 24), t, B, .06, 'sawtooth', { a: .02 }); } },
  /* four themes Prim wrote, one for each of them. They appear in the playlist the day after the Showcase,
     only listed (never picked by Vibe): you find them if you look. Artist: "p." */
  { id: 'p_ribbon', title: 'ribbon static (for me)', by: 'p.', bpm: 84, prim: 'prim',
    bar(t, k, B) { const ch = [[72, 76, 79], [69, 72, 76], [65, 69, 72], [67, 71, 74]][k % 4], s = B / 6;   // a music-box waltz
      [0, 1, 2, 3, 4, 5].forEach(i => mbNote(mt(ch[i % 3] + (i > 2 ? 12 : 0)), t + i * s, s * 1.6, .035, 'sine', { r: .6 }));
      mbNote(mt(ch[0] - 24), t, s * 2, .06, 'triangle'); [2, 4].forEach(i => mbNote(mt(ch[1] - 12), t + i * s, s, .03, 'triangle')); } },
  { id: 'p_fourteen', title: 'fourteen boards (for trix)', by: 'p.', bpm: 112, prim: 'trix',
    bar(t, k, B) { const ch = [[62, 65, 69, 72], [60, 64, 67, 71], [58, 62, 65, 69], [57, 61, 64, 67]][k % 4], s = B / 8;   // a ticking clock, exact arpeggios
      for (let i = 0; i < 8; i++) { mbNote(mt(ch[i % 4] + 12), t + i * s, s * .7, .025, 'square', { r: .04 }); mbHat(t + i * s, i % 4 ? .006 : .016, 9000, .015); }
      mbNote(mt(ch[0] - 12), t, s * 4, .06, 'triangle'); mbNote(mt(ch[2] - 12), t + 4 * s, s * 4, .05, 'triangle'); } },
  { id: 'p_house', title: 'house edge (for paige)', by: 'p.', bpm: 76, prim: 'paige',
    bar(t, k, B) { const ch = [[57, 60, 64], [53, 57, 60], [52, 56, 59], [57, 60, 64]][k % 4], s = B / 8;   // a slow habanera, low organ
      ch.forEach(m => mbNote(mt(m), t, B * .95, .025, 'sawtooth', { a: .2, r: .8 }));
      [0, 3, 4, 6].forEach(i => mbNote(mt(ch[0] - 12), t + i * s, s * .9, .07, 'triangle'));
      if (k % 2) mbNote(mt(ch[2] + 12), t + s * 5, s * 2, .03, 'sine'); } },
  { id: 'p_gray', title: 'gray day cadence (for vel)', by: 'p.', bpm: 120, prim: 'vel',
    bar(t, k, B) { const minor = k % 8 >= 4, ch = minor ? [[57, 60, 64], [53, 57, 60]][k % 2] : [[60, 64, 67], [65, 69, 72]][k % 2], s = B / 8;   // a bright march that turns gray
      [0, 2, 4, 6].forEach(i => mbNote(mt(ch[i % 3] + 12), t + i * s, s * 1.5, .03, minor ? 'triangle' : 'square', { r: .1 }));
      for (let i = 0; i < 8; i++) if (!minor || i % 2 === 0) mbHat(t + i * s, i % 2 ? .01 : .02, 2500, .05);
      mbKick(t, .14); mbNote(mt(ch[0] - 12), t, s * 3, .05, 'triangle'); } },
  // the night track: idle and chats after the shift (same feel as Holiday, slower, vibraphone lead)
  { id: 'nightshift', title: 'Night Shift', by: 'DIVE OS', bpm: 92, vibe: 'night', file: 'audio/night_shift.mp3', loopStart: 10.4348, loopEnd: 73.0435, gain: .5,
    bar: jazzBar([[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59], [46, 50, 53, 57], [45, 48, 52, 55], [43, 46, 50, 53], [48, 52, 55, 58], [53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59], [46, 50, 53, 57], [45, 48, 52, 55], [43, 46, 50, 53], [48, 52, 55, 58], [46, 50, 53, 57], [48, 52, 55, 58], [45, 48, 52, 55], [50, 53, 57, 60], [43, 46, 50, 53], [48, 52, 55, 58], [53, 57, 60, 64], [48, 52, 55, 58]], { kit: .55 }) },
  /* one theme per girl, in the Holiday style. Never picked by Vibe: listed in the playlist once you've met her, for you to find. */
  { id: 'theme_prim', title: "Prim's Theme", by: 'DIVE OS', bpm: 100, theme: 'prim', file: 'audio/theme_prim.mp3', loopStart: 9.6, loopEnd: 67.2, gain: .5,
    bar: jazzBar([[55, 59, 62, 66], [52, 55, 59, 62], [57, 60, 64, 67], [50, 54, 57, 60], [55, 59, 62, 66], [52, 55, 59, 62], [57, 60, 64, 67], [50, 54, 57, 60], [55, 59, 62, 66], [52, 55, 59, 62], [57, 60, 64, 67], [50, 54, 57, 60], [55, 59, 62, 66], [52, 55, 59, 62], [57, 60, 64, 67], [50, 54, 57, 60], [48, 52, 55, 59], [47, 50, 54, 57], [52, 55, 59, 62], [45, 49, 52, 55], [57, 60, 64, 67], [50, 54, 57, 60], [55, 59, 62, 66], [50, 54, 57, 60]], { kit: .6, wave: 'sine' }) },
  { id: 'theme_trix', title: "Trix's Theme", by: 'DIVE OS', bpm: 128, theme: 'trix', file: 'audio/theme_trix.mp3', loopStart: 7.5, loopEnd: 52.5, gain: .5,
    bar: jazzBar([[50, 53, 57, 60], [46, 50, 53, 57], [43, 46, 50, 53], [45, 49, 52, 55], [50, 53, 57, 60], [46, 50, 53, 57], [43, 46, 50, 53], [45, 49, 52, 55], [50, 53, 57, 60], [46, 50, 53, 57], [43, 46, 50, 53], [45, 49, 52, 55], [50, 53, 57, 60], [46, 50, 53, 57], [43, 46, 50, 53], [45, 49, 52, 55], [41, 45, 48, 52], [48, 52, 55, 58], [46, 50, 53, 57], [45, 49, 52, 55], [50, 53, 57, 60], [43, 46, 50, 53], [40, 43, 46, 50], [45, 49, 52, 55]], { kit: .8, wave: 'square' }) },
  { id: 'theme_paige', title: "Paige's Theme", by: 'DIVE OS', bpm: 108, theme: 'paige', file: 'audio/theme_paige.mp3', loopStart: 8.8889, loopEnd: 62.2222, gain: .5,
    bar: jazzBar([[57, 60, 64, 67], [50, 53, 57, 60], [52, 56, 59, 62], [57, 60, 64, 67], [53, 57, 60, 64], [50, 53, 57, 60], [52, 56, 59, 62], [52, 56, 59, 62], [57, 60, 64, 67], [50, 53, 57, 60], [52, 56, 59, 62], [57, 60, 64, 67], [53, 57, 60, 64], [50, 53, 57, 60], [52, 56, 59, 62], [52, 56, 59, 62], [50, 53, 57, 60], [55, 59, 62, 65], [48, 52, 55, 59], [53, 57, 60, 64], [47, 50, 53, 57], [52, 56, 59, 62], [57, 60, 64, 67], [52, 56, 59, 62]], { kit: .7 }) },
  { id: 'theme_vel', title: "Vel's Theme", by: 'DIVE OS', bpm: 124, theme: 'vel', file: 'audio/theme_vel.mp3', loopStart: 7.7419, loopEnd: 54.1935, gain: .5,
    bar: jazzBar([[58, 62, 65, 69], [55, 58, 62, 65], [48, 51, 55, 58], [53, 57, 60, 63], [58, 62, 65, 69], [55, 58, 62, 65], [48, 51, 55, 58], [53, 57, 60, 63], [58, 62, 65, 69], [55, 58, 62, 65], [48, 51, 55, 58], [53, 57, 60, 63], [58, 62, 65, 69], [55, 58, 62, 65], [48, 51, 55, 58], [53, 57, 60, 63], [51, 55, 58, 62], [50, 54, 57, 60], [55, 58, 62, 65], [48, 52, 55, 58], [48, 51, 55, 58], [53, 57, 60, 63], [58, 62, 65, 69], [53, 57, 60, 63]], { kit: .9 }) },
];
// Prim's themes show up in the playlist the day after the Showcase
const mbTracks = () => TRACKS.filter(t => (!t.prim || S.day > SHOWCASE_DAY) && (!t.theme || (S.met && S.met[t.theme])));
// Vibe mode's pick for what's on screen right now (a track's vibe can be one context or a list)
const mbVibeTrack = () => { const c = mbContext(); return TRACKS.find(t => [].concat(t.vibe || []).includes(c)) || TRACKS[0]; };
/* ---------------- the player ---------------- */
const MB = { cur: null, playing: false, vibe: true, vol: .7, bus: null, an: null, timer: 0, bar: 0, next: 0, el: null, ctxT: null };
const mbInstalled = () => S.apps && S.apps.includes('MusicBox.exe');
function mbInit() {
  if (MB.bus || !AU.ctx) return;
  MB.an = AU.ctx.createAnalyser(); MB.an.fftSize = 64; mbNewBus();
  if (S.music) Object.assign(MB, { vibe: S.music.vibe !== false, vol: S.music.vol ?? .7 });
}
// each live-composed track plays through its own bus, so a switch cuts the old one dead (notes already
// scheduled on it go silent) and the new one starts at full volume: no fades between tracks
function mbNewBus() { const g = AU.ctx.createGain(); g.gain.value = 0; g.connect(MB.an); g.connect(AU.master); MB.bus = g; return g; }
function mbStopTrack() {
  clearInterval(MB.timer); MB.timer = 0;
  if (MB.el) { const el = MB.el; MB.el = null; el.pause(); }
  if (MB.src) { try { MB.src.stop(); } catch (e) { } MB.src = null; }
  if (MB.bus && AU.ctx) { const old = MB.bus; old.gain.cancelScheduledValues(AU.ctx.currentTime); old.gain.setValueAtTime(0, AU.ctx.currentTime); setTimeout(() => { try { old.disconnect(); } catch (e) { } }, 2500); mbNewBus(); }
}
function mbPlay(id) {
  if (typeof FIN_MUSIC !== 'undefined' && FIN_MUSIC.active) return;   // Ray's music keeps playing
  auInit(); mbInit(); if (!AU.ctx) return;
  const T = TRACKS.find(t => t.id === id) || TRACKS[0];
  if (MB.cur === T.id && MB.playing) return;
  mbStopTrack();
  MB.cur = T.id; MB.playing = true; MB.bar = 0;
  if (T.prim) { S.flags['heard_' + T.id] = true; S.flags.heard_prim_song = true; }
  const ctx = AU.ctx;
  if (T.file && T.loopEnd) mbPlayBuffer(T);
  else if (T.file) {
    const el = new Audio(T.file); el.loop = true; el.volume = MB.vol * .55 * (AU.on ? 1 : 0); MB.el = el; el.play().catch(() => { });
  } else mbPlayLive(T);
  mbRender();
}
// a recorded track with an intro: decoded once, played through the track bus with sample-exact loop points.
// The mp3 decoder may add a little silence at the start: the first loud sample (bar 1's kick) marks real 0.
const MB_BUF = {};
function mbLoadBuf(T) {
  return MB_BUF[T.id] = MB_BUF[T.id] || fetch(T.file).then(r => r.arrayBuffer()).then(ab => AU.ctx.decodeAudioData(ab)).then(buf => {
    const d = buf.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .02) i++;
    return { buf, off: Math.max(0, i - 8) / buf.sampleRate };
  }).catch(e => { delete MB_BUF[T.id]; throw e; });
}
function mbPlayBuffer(T) {
  const bus = MB.bus, id = T.id;
  bus.gain.setValueAtTime(MB.vol * (T.gain || .5), AU.ctx.currentTime);
  mbLoadBuf(T).then(({ buf, off }) => {
    if (MB.cur !== id || !MB.playing || MB.bus !== bus) return;
    const src = AU.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    src.loopStart = off + T.loopStart; src.loopEnd = Math.min(buf.duration, off + T.loopEnd);
    src.connect(bus); src.start(AU.ctx.currentTime + .02, off); MB.src = src;
  }).catch(() => { if (MB.cur === id && MB.playing && MB.bus === bus && T.bar) mbPlayLive(T); });   // can't load the recording (e.g. opened as a local file): play the live version
}
function mbPlayLive(T) {
  const ctx = AU.ctx; MB.bus.gain.setValueAtTime(MB.vol * .9, ctx.currentTime);
  const B = 60 / T.bpm * 4; MB.next = ctx.currentTime + .02;
  const sched = () => { while (MB.next < ctx.currentTime + 1.2) { try { T.bar(MB.next, MB.bar, B); } catch (e) { } MB.bar++; MB.next += B; } };
  sched(); MB.timer = setInterval(sched, 300);
}
function mbPause() { MB.playing = false; mbStopTrack(); mbRender(); }
function mbStep(d) { const L = mbTracks(), i = L.findIndex(t => t.id === MB.cur), n = L[(i + d + L.length) % L.length]; MB.vibe = false; mbSave(); MB.playing = false; mbPlay(n.id); }
function mbSave() { S.music = { vibe: MB.vibe, vol: MB.vol }; }
// Vibe mode: what's on screen right now
function mbContext() {
  if (S.phase === 'night') return 'night';
  // a gameplay window on screen (her map, a memory, the test chamber): always the projector theme
  // (in the demo the session starts with a webcam chat: the gameplay music waits until the dive has landed)
  if ((S.session && !DEMO) || (typeof WINS !== 'undefined' && (WINS.fixit || WINS.chamber))) return 'level';
  if (S.active && S.active.ch === 'boss') return 'boss';
  return 'desktop';
}
setInterval(() => {
  if (!mbInstalled() || !MB.vibe || !MB.playing) return;
  const want = mbVibeTrack(); if (want && want.id !== MB.cur) { MB.playing = false; mbPlay(want.id); }
}, 1200);
function mbSetVol(v) { MB.vol = v; mbSave(); if (MB.el) MB.el.volume = v * .55 * (AU.on ? 1 : 0); else if (MB.bus && MB.playing) { const T = TRACKS.find(t => t.id === MB.cur); MB.bus.gain.setTargetAtTime(v * (T && T.loopEnd ? (T.gain || .5) : .9), AU.ctx.currentTime, .1); } }

/* ---------------- MusicBox.exe: the old compact skin (kept; not used since the bunny skin, v118) ---------------- */
function openMusicBoxClassic() {
  S.used = S.used || {}; S.used['MusicBox.exe'] = true;
  auInit(); mbInit(); pcBusy(6);
  if (WINS.music) { WINS.music.tray = false; renderTrayApps(); }
  openWin('music', { title: 'MusicBox.exe', icon: 'note', w: 360, h: 196, x: 40, y: 380, skin: true, tray: true, render: (b, rec) => {
    b.innerHTML = `<div class="mbx">
      <div class="mbx-face">
        <div class="mbx-lcd"><div class="mbx-mq"><span id="mb-title"></span></div><div class="mbx-row"><span id="mb-mode"></span><span id="mb-time">00:00</span></div><canvas id="mb-vis" width="150" height="34"></canvas></div>
        <div class="mbx-orb" aria-hidden="true"><i></i></div>
      </div>
      <div class="mbx-ctl">
        <button class="mbb" id="mb-prev" aria-label="Previous track">⏮</button><button class="mbb big" id="mb-play" aria-label="Play or pause">▶</button><button class="mbb" id="mb-next" aria-label="Next track">⏭</button>
        <button class="mbb pill" id="mb-vibe" aria-pressed="false" title="Vibe mode: MusicBox picks the track for what's happening">VIBE</button>
        <label class="mbx-vol" title="Volume"><span aria-hidden="true">◢</span><input type="range" id="mb-vol" min="0" max="1" step=".05" aria-label="Volume"></label>
      </div>
      <select id="mb-list" class="mbx-list" aria-label="Playlist">${mbTracks().map(t => `<option value="${t.id}">${esc(t.title)} — ${esc(t.by)}</option>`).join('')}</select>
    </div>`;
    $('#mb-play', b).onclick = () => { SFX.click(); if (MB.playing) mbPause(); else mbPlay(MB.vibe ? mbVibeTrack().id : (MB.cur || 'lull')); };
    $('#mb-prev', b).onclick = () => { SFX.click(); mbStep(-1); };
    $('#mb-next', b).onclick = () => { SFX.click(); mbStep(1); };
    $('#mb-vibe', b).onclick = () => { SFX.click(); MB.vibe = !MB.vibe; mbSave(); if (MB.vibe && !MB.playing) mbPlay(mbVibeTrack().id); mbRender(); };
    $('#mb-vol', b).value = MB.vol; $('#mb-vol', b).oninput = e => mbSetVol(+e.target.value);
    $('#mb-list', b).onchange = e => { MB.vibe = false; mbSave(); MB.playing = false; mbPlay(e.target.value); };
    mbRender(); mbVis();
  } });
}
/* ---------------- MusicBox.exe: bunny keychain skin (artist's art, src/art/musicbox) ----------------
   Laid out 1:1 on the artist's 1920×1080 mock (origin = top-left of body.png), then scaled by MBX_SCALE. */
const MBX_ART = __MBX_ART__;
const MBX_SCALE = .6, MBX_W = 645, MBX_H = 628;
function openMusicBox() {
  if (!MBX_ART.body) return openMusicBoxClassic();
  S.used = S.used || {}; S.used['MusicBox.exe'] = true;
  auInit(); mbInit(); pcBusy(6);
  if (WINS.music) { WINS.music.tray = false; renderTrayApps(); }
  const A = k => MBX_ART[k], w = Math.round(MBX_W * MBX_SCALE), h = Math.round(MBX_H * MBX_SCALE), dk = $('#desktop');
  openWin('music', { title: 'MusicBox.exe', icon: 'note', w, h, x: Math.max(6, (dk ? dk.clientWidth : 1200) - w - 40), y: 40, skin: true, cls: 'bunny', tray: true, dragSel: '.mbz-body,.mbz-screen,.mbz-chain',
    render: (b, rec) => {
    b.innerHTML = `<div class="mbz" style="--mbs:${MBX_SCALE}">
      <img class="mbz-chain k1" src="${A('keychain_01')}" alt="" draggable="false"><img class="mbz-chain k2" src="${A('keychain_02')}" alt="" draggable="false">
      <img class="mbz-body" src="${A('body')}" alt="" draggable="false">
      <button class="mbz-vibe no-tr" id="mb-vibe" aria-pressed="false" title="${TL("Vibe mode: MusicBox picks the track for what's happening", "Chế độ Vibe: MusicBox tự chọn bài theo chuyện đang xảy ra")}" style="background-image:url(${A('button_vibe')})">VIBE</button>
      <label class="mbz-vol" title="Volume" style="background-image:url(${A('volume_01')})"><i class="fill" style="background-image:url(${A('volume_02')})"></i><img class="knob" src="${A('volume_03')}" alt="" draggable="false"><input type="range" id="mb-vol" min="0" max="1" step=".05" aria-label="Volume"></label>
      <div class="mbz-screen" style="background-image:url(${A('screen')})">
        <div class="mbx-mq no-tr"><span id="mb-title"></span></div>
        <div class="mbz-row no-tr"><span id="mb-mode"></span><span id="mb-time">00:00</span></div>
        <canvas id="mb-vis" width="300" height="60"></canvas>
        <div class="mbz-hearts" aria-hidden="true">${[1, 2, 3, 4].map(i => `<img src="${A('heart_0' + i)}" alt="" style="--i:${i}">`).join('')}</div>
      </div>
      <div class="mbz-list" style="background-image:url(${A('playlist')})"><select id="mb-list" class="no-tr" aria-label="Playlist">${mbTracks().map(t => `<option value="${t.id}">${esc(t.title)} - ${esc(t.by)}</option>`).join('')}</select><img src="${A('icon_more')}" alt="" draggable="false"></div>
      <button class="mbz-btn prev" id="mb-prev" aria-label="Previous track"><img src="${A('button_pre')}" alt="" draggable="false"></button>
      <button class="mbz-btn play" id="mb-play" aria-label="Play or pause"><img class="pl" src="${A('button_play')}" alt="" draggable="false"><img class="pa" src="${A('button_pause')}" alt="" draggable="false"></button>
      <button class="mbz-btn next" id="mb-next" aria-label="Next track"><img src="${A('button_next')}" alt="" draggable="false"></button>
      <button class="mbz-btn mini" id="mb-mini" aria-label="Minimize"><img src="${A('button_mini')}" alt="" draggable="false"></button>
      <button class="mbz-btn x" id="mb-x" aria-label="Close"><img src="${A('button_x')}" alt="" draggable="false"></button>
    </div>`;
    const el = rec.el;
    $('#mb-mini', b).onclick = () => el.querySelector('.titlebar [data-a=min]').click();
    $('#mb-x', b).onclick = () => el.querySelector('.titlebar [data-a=close]').click();
    $('#mb-play', b).onclick = () => { SFX.click(); if (MB.playing) mbPause(); else mbPlay(MB.vibe ? mbVibeTrack().id : (MB.cur || 'lull')); };
    $('#mb-prev', b).onclick = () => { SFX.click(); mbStep(-1); };
    $('#mb-next', b).onclick = () => { SFX.click(); mbStep(1); };
    $('#mb-vibe', b).onclick = () => { SFX.click(); MB.vibe = !MB.vibe; mbSave(); if (MB.vibe && !MB.playing) mbPlay(mbVibeTrack().id); mbRender(); };
    const vol = $('#mb-vol', b), knob = () => b.querySelector('.mbz-vol').style.setProperty('--v', vol.value);
    vol.value = MB.vol; knob(); vol.oninput = e => { mbSetVol(+e.target.value); knob(); };
    $('#mb-list', b).onchange = e => { MB.vibe = false; mbSave(); MB.playing = false; mbPlay(e.target.value); };
    mbRender(); mbVis();
  } });
}
/* MusicBox booting: a small bunny (same art) whose screen shows the launch text and a loading bar,
   then the real player opens where the bunny stood. Returns false when the art is missing. */
function mbSplash(bid, ms, l1, l2, done) {
  if (!MBX_ART.body) return false;
  const A = k => MBX_ART[k], sc = .34, w = Math.round(MBX_W * sc), h = Math.round(MBX_H * sc), dk = $('#desktop');
  const bw = Math.round(MBX_W * MBX_SCALE), x = Math.max(6, (dk ? dk.clientWidth : 1200) - bw - 40) + Math.round((bw - w) / 2);
  openWin(bid, { title: 'MusicBox.exe', icon: 'note', w, h, x, y: 40 + Math.round((MBX_H * MBX_SCALE - h) / 2), skin: true, cls: 'bunny boot-bunny', dragSel: '.mbz-body', render: b => {
    b.innerHTML = `<div class="mbz" style="--mbs:${sc}"><img class="mbz-chain k1" src="${A('keychain_01')}" alt="" draggable="false"><img class="mbz-chain k2" src="${A('keychain_02')}" alt="" draggable="false">
      <img class="mbz-body" src="${A('body')}" alt="" draggable="false">
      <div class="mbz-screen mbz-boot" style="background-image:url(${A('screen')})"><b class="no-tr">MusicBox</b><p>${esc(l1.replace(/^MusicBox · /, ''))}</p><p class="st">${esc(l2)}</p><div class="bar"><i></i></div>
        <div class="mbz-hearts" aria-hidden="true">${[1, 2, 3, 4].map(i => `<img src="${A('heart_0' + i)}" alt="" style="--i:${i}">`).join('')}</div></div>
      <div class="mbz-boot-btns"><img src="${A('button_pre')}" alt=""><img src="${A('button_play')}" alt="" class="pl"><img src="${A('button_next')}" alt=""></div>
    </div>`;
    const bar = b.querySelector('.bar i'), hs = b.querySelectorAll('.mbz-hearts img'), t0 = performance.now();
    const tick = () => { if (!WINS[bid]) return; const k = Math.min(1, (performance.now() - t0) / ms); bar.style.width = (k * 100) + '%';
      hs.forEach((im, i) => im.style.opacity = k * 4 > i ? 1 : .2);
      if (k < 1) requestAnimationFrame(tick); else { closeWin(bid); done(); } };
    requestAnimationFrame(tick);
  } });
  return true;
}
function mbRender() {
  const t = $('#mb-title'); if (!t) return;
  const T = TRACKS.find(x => x.id === MB.cur);
  t.textContent = T ? `${T.title} · ${T.by}   ✧   ` : 'MusicBox · no track   ✧   ';
  $('#mb-mode').textContent = MB.vibe ? `VIBE · ${({ desktop: TL('desktop', 'màn hình'), map: TL('her map', 'bản đồ'), level: TL('an anomaly', 'dị thường'), night: TL('night', 'đêm'), boss: TL('boss', 'sếp'), tired: TL('running low', 'sắp cạn sức') })[mbContext()]}` : 'PLAYLIST';
  const pb = $('#mb-play'); if (pb.classList.contains('mbz-btn')) pb.classList.toggle('on', MB.playing); else pb.textContent = MB.playing ? '❚❚' : '▶';
  const z = pb.closest('.mbz'); if (z) z.classList.toggle('playing', MB.playing);
  $('#mb-vibe').setAttribute('aria-pressed', String(MB.vibe)); $('#mb-vibe').classList.toggle('on', MB.vibe);
  if (T) $('#mb-list').value = T.id;
}
function mbVis() {
  const cv = $('#mb-vis'); if (!cv) return;
  const x = cv.getContext('2d'), data = new Uint8Array(32), t0 = performance.now();
  const f = () => {
    if (!cv.isConnected) return;
    x.clearRect(0, 0, cv.width, cv.height);
    if (MB.an && !MB.el) MB.an.getByteFrequencyData(data);
    for (let i = 0; i < 18; i++) {
      let v = MB.el ? (MB.playing ? (.3 + .5 * Math.abs(Math.sin(performance.now() / (180 + i * 37) + i))) : 0) : data[i + 1] / 255;
      if (!MB.playing) v *= .1;
      const h = Math.max(1, v * cv.height); x.fillStyle = `hsl(${290 - i * 7},90%,${60 + v * 20}%)`; const st = cv.width / 18; x.fillRect(i * st, cv.height - h, st * .72, h);
    }
    const tm = $('#mb-time'); if (tm && MB.playing) { const s = (performance.now() - t0) / 1000 | 0; tm.textContent = `${pad2(s / 60 | 0)}:${pad2(s % 60)}`; }
    if ((performance.now() / 1000 | 0) % 2 === 0) mbRender();
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
/* installing software from DiveMail: a little setup wizard, then the icon lands on the desktop */
function installApp(name) {
  // an old-school setup wizard: Welcome → Next → copying files → Finish (visual only, no work minutes)
  return new Promise(res => {
    const id = 'setup:' + name, ic = APPICON[name] || 'exe';
    openWin(id, { title: `${name} Setup`, icon: 'exe', w: 420, h: 250, noClose: () => true, closeMsg: 'Setup is still running. Finish it first.', render: b => {
      const page = (body, btns) => { b.innerHTML = `<div class="inst wiz"><div class="inst-ic">${icon(ic)}</div><div>${body}</div></div><div class="wiz-foot">${btns}</div>`; };
      page(`<b>Welcome to the ${esc(name)} Setup Wizard</b><p>This will install ${esc(name)} on your computer.<br>Close other programs before continuing. (or don't.)</p>`, `<button class="btn primary" id="wz-next">Next ▸</button>`);
      $('#wz-next', b).onclick = () => {
        SFX.click(); pcBusy(20);
        page(`<b>Installing ${esc(name)}…</b><p id="in-st">Extracting files</p><div class="ldbar"><i id="in-b"></i></div><p class="wiz-file" id="in-f"></p>`, `<button class="btn" disabled>Next ▸</button>`);
        const steps = ['Extracting files', 'Copying files', 'Registering components', 'Creating shortcuts', 'Finishing'];
        const files = ['setup.cab', 'core.dll', 'skin.bmp', 'readme.txt', name.toLowerCase(), 'msvcrt.dll', 'data.pak', 'icon.ico'];
        let k = 0; const bar = $('#in-b', b), st = $('#in-st', b), f = $('#in-f', b);
        const iv = setInterval(() => {
          k += 1.5 + Math.random() * 3.5; bar.style.width = Math.min(100, k) + '%'; st.textContent = steps[Math.min(4, k / 20 | 0)];
          f.textContent = 'C:\\DIVE\\Apps\\' + name.replace('.exe', '') + '\\' + files[Math.random() * files.length | 0];
          if (Math.random() < .25) pcBusy(4);
          if (k >= 100) {
            clearInterval(iv); SFX.item();
            page(`<b>Setup complete</b><p>${esc(name)} has been installed. A shortcut was placed on your desktop.</p>`, `<button class="btn primary" id="wz-fin">Finish</button>`);
            $('#wz-fin', b).onclick = () => { SFX.click(); closeWin(id); res(); };
          }
        }, REDUCED ? 20 : 150);
      };
    } });
  });
}
