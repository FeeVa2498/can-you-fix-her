/* =========================================================
   SURGERY PROTOTYPE (surgery.html only: SURGERY = true; every other build ignores this file)
   A louder session with Prim: her lines also come up under the board with her face and the answers,
   a heart monitor that speeds up as her stamina drains, a quake that knocks the desktop icons off
   their shelf when you fail, the live feed thrown around the screen, and the Hint that blows the
   anomaly up into a 5×1 straight line.
   ========================================================= */
const SRG = { spike: 0, bpm: 70, phase: 0, flat: false, raf: 0, last: 0, wave: [], fails: 0, wins: 0, hints: 3, max: true, calm: false, said: {}, notT: 0, bossT: 0, home: null, vitals: [] };
const srgOn = () => SURGERY && S.session && S.session.g !== 'ray';
const srgG = () => (S.session && S.session.g) || 'prim';
// how loud it gets: by her layer (1 → 3), or always 3 with "max chaos" in the lab
const srgLvl = () => SRG.max ? 3 : 1 + Math.min(2, S.g[srgG()].layer);
const srgMotion = () => !REDUCED && !SRG.calm;
const srgStress = () => clamp((1 - staminaPct() / 100) * .75 + SRG.spike / 100, 0, 1);

/* ---------------- her lines (EN / VI) ---------------- */
const SRG_T = (en, vi) => () => TL(en, vi);
const SRG_LINES = {
  boom: [SRG_T('{pain}AH— something just burst in my head.', '{pain}Á— có gì đó vừa nổ tung trong đầu tôi.'), SRG_T('{pain}ow ow ow. what was that?!', '{pain}đau đau đau. cái gì vậy?!'), SRG_T('{wince}that one went off. right behind my eyes.', '{wince}cái đó vừa nổ. ngay sau mắt tôi.')],
  stuck: [SRG_T('{wince}it\'s stuck. everything\'s stuck. i can feel it pressing.', '{wince}kẹt rồi. kẹt hết rồi. tôi thấy nó đang đè xuống.'), SRG_T('{sad}it\'s jammed. like a word i can\'t remember.', '{sad}nó tắc lại. như một chữ tôi không nhớ ra.')],
  limit: [SRG_T('{pain}nothing left... it just stopped.', '{pain}hết rồi... nó dừng lại luôn.')],
  again: [SRG_T('{pain}please... not again. it hurts more every time.', '{pain}làm ơn... đừng nữa. mỗi lần lại đau hơn.'), SRG_T('{angry}stop poking the same spot!!', '{angry}đừng chọc mãi vào một chỗ nữa!!'), SRG_T('{pain}{doc}... i can\'t keep up...', '{pain}{doc}... tôi theo không kịp...')],
  win: [SRG_T('{happy}...oh. that\'s lighter.', '{happy}...ồ. nhẹ hơn rồi.'), SRG_T('{happy}phew. it stopped buzzing.', '{happy}phù. hết ù ù rồi.'), SRG_T('{shy}that felt... nice? is that weird?', '{shy}cảm giác đó... dễ chịu? vậy có lạ không?'), SRG_T('{neutral}okay. okay. i can breathe.', '{neutral}được rồi. được rồi. tôi thở được rồi.')],
  combo: [SRG_T('{happy}you\'re fast today, {doc}. i barely felt it.', '{happy}hôm nay {doc} nhanh thật. tôi gần như không thấy gì.')],
  low50: [SRG_T('{wince}my head is getting heavy.', '{wince}đầu tôi bắt đầu nặng rồi.')],
  low30: [SRG_T('{pain}everything is so loud in here...', '{pain}trong này ồn quá...')],
  low15: [SRG_T('{pain}i-i think i\'m going to pass out...', '{pain}t-tôi nghĩ tôi sắp ngất mất...')],
  hint: [SRG_T('{surprised}woah— everything just went flat? like a straight line.', '{surprised}ơ— mọi thứ phẳng lì rồi? như một đường thẳng.')],
  hintWin: [SRG_T('{shy}that was... too easy. did you cheat? hehe.', '{shy}dễ quá... {doc} ăn gian à? hehe.')],
};
const SRG_ASK = {
  fail: () => [
    { t: TL('Sorry. I\'ll be more careful.', 'Xin lỗi. Tôi sẽ cẩn thận hơn.'), r: [TL('{sad}...okay. please do.', '{sad}...ừ. làm ơn nhé.')], calm: 1 },
    { t: TL('Hang in there, Prim.', 'Cố lên, Prim.'), r: [TL('{shy}i\'m trying...', '{shy}tôi đang cố...')], calm: 1 },
    { t: TL('Hold still.', 'Ngồi yên.'), r: [TL('{wince}easy for you to say.', '{wince}nói thì dễ lắm.')], calm: 0 }],
  win: () => [
    { t: TL('Good job, Prim.', 'Giỏi lắm, Prim.'), r: [TL('{shy}i didn\'t do anything... but thanks.', '{shy}tôi có làm gì đâu... nhưng cảm ơn.')], calm: 1 },
    { t: TL('One more. Stay with me.', 'Thêm một cái nữa. Ở lại với tôi.'), r: [TL('{neutral}mm. okay.', '{neutral}ừm. được.')], calm: 0 }],
};
// level 3: her words start to break up
function srgGlitchText(t) {
  return t.split(' ').map(w => { const c = w[0]; if (c && /\p{L}/u.test(c) && Math.random() < .2) w = `${c}-${w}`; return [...w].map(ch => Math.random() < .05 ? ch.toUpperCase() : ch).join(''); }).join(' ');
}
function srgLine(kind) {
  const pool = SRG_LINES[kind]; if (!pool) return null;
  const raw = pickRnd(pool)(), m = /^\{(\w+)\}\s*/.exec(raw), emo = m ? m[1] : '';
  let body = tpl(m ? raw.slice(m[0].length) : raw, docVars(srgG()));
  if (srgLvl() >= 3 && /boom|stuck|limit|again|low/.test(kind)) body = srgGlitchText(body);
  return (emo ? `{${emo}}` : '') + body;
}
// she reacts in the temp chat (and so under the board). Never piles up: if she's still talking, the new one is dropped.
function srgReact(kind, askKind, force) {
  if (!srgOn()) return;
  const a = S.active, n = a && getDlg(a.id) && getDlg(a.id).nodes[a.node];
  const busy = a && a.ch === 'session' && !(n && n.type === 'ANSWER');
  if (!force && (busy || S.queue.some(isSesDlg) || (a && a.ch !== 'session'))) return;
  const l = srgLine(kind); if (!l) return;
  const st = { lines: [l] };
  const ask = askKind && Math.random() < (askKind === 'fail' ? .45 : .35);
  if (ask) st.choices = SRG_ASK[askKind]().map(c => ({ t: c.t, r: c.r.map(x => { const m = /^\{(\w+)\}\s*/.exec(x); return (m ? m[0] : '') + tpl(m ? x.slice(m[0].length) : x, docVars(srgG())); }), act: c.calm ? [{ action: 'SRG_CALM' }] : [] }));
  sessionTalk([st]);
}

/* ---------------- the line under the board: her face, her words, your answers ---------------- */
const SUB = { el: null, tm: 0, typing: 0 };
const SRG_ASK_SECS = 12;   // how long you have to answer her before she moves on
// the countdown bar in Yappy's answer box (renderChoicesIn rebuilds it, so it's put back after every render)
function srgYapBar() {
  const a = S.active, n = a && a.ch === 'session' && getDlg(a.id) && getDlg(a.id).nodes[a.node];
  liveViews('session').forEach(v => { const el = $('.chat-choices', v.root); if (!el) return; const has = $('.srg-qbar', el);
    if (n && n.type === 'ANSWER' && srgOn()) { if (!has) el.insertAdjacentHTML('afterbegin', '<div class="srg-qbar"><i></i><span></span></div>'); } else if (has) has.remove(); });
}
function srgAskTick() {
  const q = SRG.ask; if (!q) return;
  const a = S.active, n = a && getDlg(a.id) && getDlg(a.id).nodes[a.node];
  if (!a || a.ch !== 'session' || a.id + ':' + a.node !== q.key || !n || n.type !== 'ANSWER') { SRG.ask = null; srgYapBar(); return; }
  const left = Math.max(0, q.dur - (performance.now() - q.t0)), f = left / q.dur;
  $$('.srg-qbar').forEach(b => { b.querySelector('i').style.width = (f * 100) + '%'; b.querySelector('span').textContent = Math.ceil(left / 1000) + 's'; b.classList.toggle('low', f < .3); });
  if (left <= 0) {   // too late: the answers go away in both places and she carries on
    SRG.ask = null; srgYapBar();
    const m = { who: 'sys', text: TL('*** no reply ***', '*** không trả lời ***'), t: clockStr() }; S.logs.session.push(m); appendMsg('session', m);
    sesOverwrite();
  }
}
function srgHost() { return $('#pj-vp') || $('#ow-view'); }
function srgSubEl() {
  const host = srgHost(); if (!host) return null;
  if (SUB.el && SUB.el.parentNode !== host) { host.appendChild(SUB.el); return SUB.el; }   // map ↔ anomaly: the line and its answers come along
  if (!SUB.el) {
    SUB.el = document.createElement('div'); SUB.el.className = 'srg-sub'; SUB.el.setAttribute('aria-live', 'polite');
    SUB.el.innerHTML = '<div class="ss-row"><span class="ss-av"></span><div class="ss-tx"><b class="ss-who"></b><span class="ss-t"></span></div></div><div class="ss-ch"></div>';
    host.appendChild(SUB.el);
  }
  return SUB.el;
}
function srgSub(who, text, emo) {
  if (!srgOn()) return;
  const el = srgSubEl(); if (!el) return;
  clearTimeout(SUB.tm); clearInterval(SUB.typing);
  $('.ss-av', el).innerHTML = avHTML(who, '', emo);
  $('.ss-who', el).textContent = nameOf(who);
  el.classList.toggle('me', who === 'me');
  const t = $('.ss-t', el); t.textContent = '';
  el.classList.remove('out'); el.classList.add('on');
  let i = 0; SUB.typing = setInterval(() => { i += 2; t.textContent = text.slice(0, i); if (i >= text.length) clearInterval(SUB.typing); }, 18);
  if (who !== 'me' && GIRLS[who]) srgFeedFace(emo);
  srgSubHideLater(text.length);
  srgChoices();
}
function srgSubHideLater(len = 20) {
  clearTimeout(SUB.tm);
  SUB.tm = setTimeout(() => { if (SUB.el && !$('.ss-ch', SUB.el).children.length) { SUB.el.classList.add('out'); SUB.el.classList.remove('on'); } }, 4200 + len * 60);
}
// the same answers as in Yappy: picking one here or there answers both (they both call choose)
function srgChoices() {
  if (!SURGERY) return;
  const el = SUB.el && srgOn() ? srgSubEl() : null;
  const a = S.active, n = a && a.ch === 'session' && getDlg(a.id) && getDlg(a.id).nodes[a.node];
  if (!el) { if (n && n.type === 'ANSWER' && srgOn() && srgSubEl()) return srgChoices(); return; }
  const box = $('.ss-ch', el);
  if (!(n && n.type === 'ANSWER') || !srgOn()) { if (box.children.length) { box.innerHTML = ''; srgSubHideLater(); } return; }
  const key = a.id + ':' + a.node;
  if (!SRG.ask || SRG.ask.key !== key) SRG.ask = { key, t0: performance.now(), dur: SRG_ASK_SECS * 1000 };
  box.innerHTML = n.choices.map((c, i) => reqList(c.requirements).some(r => !r.ok) ? '' : `<button class="btn" data-i="${i}"><span class="k">${i + 1}</span>${esc(c.text)}</button>`).join('') + '<div class="srg-qbar"><i></i><span></span></div>';
  $$('button', box).forEach(b => b.onclick = e => { e.stopPropagation(); choose(+b.dataset.i); });
  clearTimeout(SUB.tm); el.classList.remove('out'); el.classList.add('on');
}
document.addEventListener('keydown', e => {
  if (!SURGERY || !SUB.el || !SUB.el.isConnected || !/^[1-4]$/.test(e.key)) return;
  if (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  const b = $(`.ss-ch button[data-i="${+e.key - 1}"]`, SUB.el); if (b) { e.preventDefault(); b.click(); }
});

/* ---------------- heart monitor ---------------- */
function srgEcgMount() {
  if (!srgOn()) return;
  const top = $('.ow-top'); if (!top || $('#srg-ecg', top)) return;
  const st = $('#ow-stam', top);
  const w = document.createElement('span'); w.className = 'srg-ecg'; w.innerHTML = '<canvas id="srg-ecg" width="320" height="56"></canvas><b id="srg-bpm">70</b><small>BPM</small>';
  top.insertBefore(w, st);
}
// one beat of a cardiogram as a function of phase 0..1
function ecgAt(p) {
  const g = (c, w, h) => h * Math.exp(-((p - c) ** 2) / (2 * w * w));
  return g(.12, .025, .12) - g(.30, .008, .18) + g(.33, .01, 1) - g(.36, .01, .32) + g(.62, .05, .22);
}
function srgLoop(t) {
  SRG.raf = requestAnimationFrame(srgLoop);
  if (!srgOn()) { srgVitals(0); document.documentElement.style.setProperty('--srg-st', 0); return; }
  const dt = Math.min(.1, (t - (SRG.last || t)) / 1000); SRG.last = t;
  SRG.spike = Math.max(0, SRG.spike - dt * 6);
  const stress = srgStress(), lvl = srgLvl();
  SRG.bpm = SRG.flat ? 0 : Math.round(68 + stress * (lvl >= 2 ? 100 : 70));
  document.documentElement.style.setProperty('--srg-st', stress.toFixed(3));
  const before = SRG.phase; SRG.phase += dt * SRG.bpm / 60;
  if (Math.floor(SRG.phase) !== Math.floor(before) && !SRG.flat) srgBeat(stress);
  SRG.wave.push(SRG.flat ? 0 : ecgAt(SRG.phase % 1) * (1 + stress * .3) + (stress > .7 ? (Math.random() - .5) * .08 * stress : 0));
  if (SRG.wave.length > 160) SRG.wave.shift();
  srgEcgMount();
  const cv = $('#srg-ecg'); if (cv) {
    const x = cv.getContext('2d'), W = cv.width, H = cv.height, col = stress > .66 ? '#ff4d6d' : stress > .4 ? '#ffd23f' : '#5dffa8';
    x.clearRect(0, 0, W, H); x.fillStyle = 'rgba(8,2,16,.92)'; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 1; for (let i = 0; i < W; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
    x.strokeStyle = col; x.lineWidth = 2.5; x.shadowColor = col; x.shadowBlur = 8; x.beginPath();
    SRG.wave.forEach((v, i) => { const px = i / 159 * W, py = H * .62 - v * H * .5; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); x.shadowBlur = 0;
    const b = $('#srg-bpm'); if (b) { b.textContent = SRG.flat ? '---' : SRG.bpm; b.style.color = col; }
  }
  srgVitals(lvl >= 3 && staminaPct() <= 20 ? Math.min(3, 1 + Math.floor((20 - staminaPct()) / 7)) : 0);
  const fw = WINS.feed && WINS.feed.el; if (fw) { fw.classList.toggle('srg-shiver', srgMotion() && staminaPct() <= 25); fw.classList.toggle('srg-fade', staminaPct() <= 12); }
  srgTremor();
  srgAskTick();
  srgLowLines();
}
// stamina nearly gone: the desktop icons tremble like an earthquake, harder the lower she gets (≤30 %)
function srgTremor() {
  const ic = $('#icons'); if (!ic) return;
  const p = staminaPct(), k = srgMotion() && !SRG.flat && p <= 30 ? (30 - p) / 30 : 0;
  ic.classList.toggle('srg-tremor', k > 0);
  if (k > 0) {
    ic.style.setProperty('--trem', (1.5 + k * 6).toFixed(1) + 'px'); ic.style.setProperty('--tremr', (1 + k * 7).toFixed(1) + 'deg'); ic.style.setProperty('--tremt', (.16 - k * .08).toFixed(3) + 's');
    $$('.dicon', ic).forEach(d => { if (!d.__td) { d.__td = 1; d.style.setProperty('--td', (-Math.random()).toFixed(2) + 's'); } });
    // now and then a deeper rumble under it
    if (AU.ctx && performance.now() - (SRG.rumT || 0) > 5200 - k * 2600) { SRG.rumT = performance.now(); noiseHit(0, .9, 140, .25 + k * .4, null, true); tone(40, 0, .8, .1 + k * .15, 'sine'); }
  }
}
function srgBeat(stress) {
  const v = $('#srg-vig'); if (v) { v.classList.remove('beat'); void v.offsetWidth; v.classList.add('beat'); }
  if (AU.ctx && stress > .2) { const t = AU.ctx.currentTime, vol = .04 + stress * .22; tone(62, t, .13, vol, 'sine'); tone(50, t + .15, .16, vol * .8, 'sine'); }
}
function srgLowLines() {
  const p = staminaPct(), s = SRG.said;
  [[50, 'low50'], [30, 'low30'], [15, 'low15']].forEach(([lim, k]) => { if (p <= lim && !s[k]) { s[k] = true; srgReact(k, null); if (lim <= 30) srgNotify(); } });
}

/* ---------------- the quake ---------------- */
// sev 1: a jolt · 2: the shelf shakes, icons slide and tip · 3: everything falls (out of stamina)
function srgQuake(sev) {
  SRG.spike = Math.min(60, SRG.spike + sev * 14);
  const vig = $('#srg-vig'); if (vig) { vig.classList.remove('hit'); void vig.offsetWidth; vig.classList.add('hit'); }
  if (!srgMotion()) return;
  const app = $('#app'), cls = sev >= 2 ? 'jolt' : 'srg-jolt1';
  app.classList.remove('jolt', 'srg-jolt1'); void app.offsetWidth; app.classList.add(cls); setTimeout(() => app.classList.remove(cls), 700);
  if (sev >= 2) SFX.rumble();
  // desktop icons: knocked off their places like books off a shelf, then they slide back
  const dk = $('#desktop').getBoundingClientRect();
  $$('#icons .dicon').forEach((ic, i) => {
    const r = ic.getBoundingClientRect(), fall = sev >= 3 ? dk.bottom - r.bottom - 40 - Math.random() * 120 : sev * (14 + Math.random() * 46);
    const dx = (Math.random() - .3) * (sev >= 3 ? 160 : 40 * sev), rot = (Math.random() - .5) * (sev >= 3 ? 160 : 50 * sev);
    ic.style.transition = `transform ${.32 + Math.random() * .25}s cubic-bezier(.4,1.6,.6,1) ${i * 25}ms`;
    ic.style.transform = `translate(${dx}px,${Math.max(0, fall)}px) rotate(${rot}deg)`;
    clearTimeout(ic.__srg); ic.__srg = setTimeout(() => { ic.style.transition = 'transform .7s cubic-bezier(.3,.8,.4,1)'; ic.style.transform = ''; }, (sev >= 3 ? 3800 : 1700) + Math.random() * 700);
  });
  // windows wobble
  $$('#desktop > .win').forEach(w => { if (w === (WINS.feed && WINS.feed.el)) return; w.classList.remove('srg-wob'); void w.offsetWidth; w.classList.add('srg-wob'); setTimeout(() => w.classList.remove('srg-wob'), 650); });
  if (srgLvl() >= 2 || sev >= 3) srgFeedFly(sev);
}

/* ---------------- the live feed: thrown around when it hurts, back home when it's lighter ---------------- */
// Fix-it and Yappy side by side, touching, both fully on screen (Fix-it shrinks to make room)
function srgLayout() {
  const fx = WINS.fixit, yp = WINS.yap; if (!fx || !yp) return;
  const dk = $('#desktop'), W = dk.clientWidth, H = dk.clientHeight, cw = Math.min(340, Math.max(280, W * .2)), h = Math.min(H - 16, 720);
  const x = Math.max(8, Math.min(318, W - cw - 14 - 520)), ww = Math.max(420, W - x - cw - 14);
  Object.assign(fx.el.style, { left: x + 'px', top: '8px', width: ww + 'px', height: h + 'px' });
  Object.assign(yp.el.style, { left: (x + ww + 4) + 'px', top: '8px', width: cw + 'px', height: h + 'px' });
  yp.el.hidden = false; if (!DOCK.fixit) dockWins('fixit', 'yap');
  yp.el.style.zIndex = ++zTop; fx.el.style.zIndex = ++zTop;
}
function srgFeedHome() {
  const w = WINS.feed; if (!w) return;
  const fix = WINS.fixit && WINS.fixit.el, dk = $('#desktop');
  const fw = 300, fh = 330, x = fix ? Math.max(6, fix.offsetLeft - fw - 10) : 8, y = Math.max(6, Math.min(dk.clientHeight - fh - 6, 60));
  SRG.home = { x, y, w: fw, h: fh };
  Object.assign(w.el.style, { left: x + 'px', top: y + 'px', width: fw + 'px', height: fh + 'px' });
}
function srgFeedMove(x, y, rot, scale) {
  const w = WINS.feed; if (!w) return; const el = w.el;
  el.classList.add('srg-fly'); el.style.zIndex = ++zTop; el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.transform = rot || scale ? `rotate(${rot || 0}deg) scale(${scale || 1})` : '';
  clearTimeout(el.__fly); el.__fly = setTimeout(() => el.classList.remove('srg-fly'), 700);
}
function srgFeedFly(sev) {
  const w = WINS.feed; if (!w || !srgMotion()) return;
  const dk = $('#desktop'), W = dk.clientWidth, H = dk.clientHeight, fw = w.el.offsetWidth, fh = w.el.offsetHeight;
  const spots = [[10, 10], [10, H - fh - 10], [W - fw - 10, 10], [W - fw - 10, H - fh - 10], [W / 2 - fw / 2, 10], [W / 2 - fw / 2, H - fh - 20], [W * .25, H * .3], [10, H / 2 - fh / 2], [120, H * .15], [120, H * .55]];
  // never over the board itself: it can land on the chat, the desktop, the corners
  const vp = $('#pj-vp') || $('#ow-view'), d0 = dk.getBoundingClientRect(), br = vp && vp.getBoundingClientRect();
  const off = (r, x, y) => !r || x + d0.left >= r.right || x + fw + d0.left <= r.left || y + d0.top >= r.bottom || y + fh + d0.top <= r.top;
  const yr = WINS.yap && !WINS.yap.el.hidden ? WINS.yap.el.getBoundingClientRect() : null;
  const all = spots.map(([x, y]) => [clamp(x, 6, W - fw - 6), clamp(y, 6, H - fh - 6)]).filter(([x, y]) => off(br, x, y));
  const free = all.filter(([x, y]) => off(yr, x, y)).length ? all.filter(([x, y]) => off(yr, x, y)) : all;
  const cur = [w.el.offsetLeft, w.el.offsetTop], pool = free.filter(([x, y]) => Math.abs(x - cur[0]) + Math.abs(y - cur[1]) > 80);
  const [x, y] = pickRnd(pool.length ? pool : free.length ? free : [[SRG.home ? SRG.home.x : 8, SRG.home ? SRG.home.y : 8]]);
  srgFeedMove(x, y, (Math.random() - .5) * 8 * sev, 1 - (sev >= 3 ? .1 : 0));
  w.el.classList.remove('srg-hurt'); void w.el.offsetWidth; w.el.classList.add('srg-hurt');
}
function srgFeedBack() { const h = SRG.home, w = WINS.feed; if (!h || !w) return; srgFeedMove(h.x, h.y, 0, 1); w.el.classList.remove('srg-glow'); void w.el.offsetWidth; w.el.classList.add('srg-glow'); }
// her face in the feed: a colour cast and a motion for each mood, on top of the emote balloon
function srgFeedFace(emo) {
  const w = WINS.feed && WINS.feed.el; if (!w) return;
  w.classList.remove('srg-e-pain', 'srg-e-happy', 'srg-e-sad', 'srg-e-surprised', 'srg-e-wince', 'srg-e-angry', 'srg-e-shy');
  if (emo) { void w.offsetWidth; w.classList.add('srg-e-' + emo); }
}
// level 3, low stamina: extra "vitals" popups with her face, spilling over the desktop
function srgVitals(n) {
  while (SRG.vitals.length > n) SRG.vitals.pop().remove();
  const dk = $('#desktop'); if (!dk) return;
  while (SRG.vitals.length < n) {
    const el = document.createElement('div'); el.className = 'srg-vital';
    el.innerHTML = `<div class="sv-bar">VITALS ▲ ${esc(GIRLS[srgG()].id)}</div><div class="sv-b">${avHTML(srgG(), '', 'pain')}<span>BPM <b class="sv-bpm">--</b><i>NEURAL LOAD ${80 + Math.floor(Math.random() * 19)}%</i></span></div>`;
    // somewhere it doesn't cover the board
    const vp = ($('#pj-vp') || $('#ow-view')), d0 = dk.getBoundingClientRect(), br = vp ? vp.getBoundingClientRect() : null;
    let x = 0, y = 0; for (let k = 0; k < 40; k++) {
      x = 20 + Math.random() * (dk.clientWidth - 240); y = 20 + Math.random() * (dk.clientHeight - 140);
      const hit = br && x + d0.left < br.right && x + 210 + d0.left > br.left && y + d0.top < br.bottom && y + 110 + d0.top > br.top;
      if (!hit && !SRG.vitals.some(v => Math.abs(v.offsetLeft - x) < 220 && Math.abs(v.offsetTop - y) < 120)) break;
    }
    el.style.left = x + 'px'; el.style.top = y + 'px';
    el.style.animationDelay = (-Math.random() * 3) + 's';
    dk.appendChild(el); SRG.vitals.push(el); SFX.buzz();
  }
  SRG.vitals.forEach(v => { const b = $('.sv-bpm', v); if (b) b.textContent = SRG.flat ? '---' : SRG.bpm; });
}
function srgNotify() {
  if (srgLvl() < 2 || performance.now() - SRG.notT < 9000) return; SRG.notT = performance.now();
  toast('DIVE OS', pickRnd([TL(`Patient vitals unstable · BPM ${SRG.bpm}`, `Chỉ số sinh tồn bất ổn · BPM ${SRG.bpm}`), TL(`Neural load ${Math.round(60 + srgStress() * 39)}%`, `Tải thần kinh ${Math.round(60 + srgStress() * 39)}%`), TL('Warning: cortical stress rising', 'Cảnh báo: áp lực vỏ não đang tăng')]));
}
function srgBossPing() {
  if (performance.now() - SRG.bossT < 25000) return; SRG.bossT = performance.now();
  toast('Yappy Yappy · Boss', esc(pickRnd([TL('Easy, rookie. Don\'t break her. lol', 'Từ từ thôi tân binh. Đừng làm hỏng cô ấy. lol'), TL('That sounded expensive.', 'Nghe có vẻ tốn kém đấy.'), TL('Her numbers look spicy right now 👀', 'Chỉ số của cô ấy đang cay đấy 👀')])));
}

/* ---------------- win / lose ---------------- */
function srgFail(kind) {
  if (!srgOn()) return;
  SRG.fails++; SRG.wins = 0;
  srgQuake(kind === 'stuck' ? 1 : 2);
  srgReact(SRG.fails >= 3 && Math.random() < .5 ? 'again' : kind, 'fail');
  srgNotify(); if (SRG.fails % 3 === 0) srgBossPing();
}
function srgWin() {
  if (!srgOn()) return;
  SRG.wins++; SRG.fails = 0; SRG.spike = Math.max(0, SRG.spike - 30);
  const vp = $('#pj-vp');
  if (vp) {
    const fl = document.createElement('div'); fl.className = 'srg-flash'; vp.appendChild(fl); setTimeout(() => fl.remove(), 500);
    vp.classList.remove('srg-pop'); void vp.offsetWidth; vp.classList.add('srg-pop');
    // the key flies from the board into her layer bar in the feed
    const tgt = $('#feed-layers'), r0 = vp.getBoundingClientRect(), r1 = tgt ? tgt.getBoundingClientRect() : { left: 20, top: 20, width: 0, height: 0 };
    const k = document.createElement('div'); k.className = 'srg-key'; k.innerHTML = keyIcon(srgG()); document.body.appendChild(k);
    Object.assign(k.style, { left: (r0.left + r0.width / 2) + 'px', top: (r0.top + r0.height / 2) + 'px' });
    requestAnimationFrame(() => requestAnimationFrame(() => Object.assign(k.style, { left: (r1.left + r1.width / 2) + 'px', top: (r1.top + r1.height / 2) + 'px', transform: 'translate(-50%,-50%) scale(.6) rotate(360deg)', opacity: '.2' })));
    setTimeout(() => k.remove(), 900);
  }
  srgFeedBack();
  if (SRG.hintRun) { SRG.hintRun = false; srgReact('hintWin', null); return; }
  srgReact(SRG.wins >= 3 ? 'combo' : 'win', 'win');
}

/* ---------------- the Hint: the anomaly blows up into a 5×1 straight line, goal at the end ---------------- */
const SRG_LINE_PANEL = g => ({ id: 'hint_line', girl: g, layer: 1, n: 0, w: 4, h: 0, boxes: [{ x: 0, y: 0 }], exit: [[4, 0]], minMoves: 4, solutions: 1, solIn: 'RRRR' });
function srgHintButton(b) {
  if (!srgOn() || !PJ || !PJ_STORY) return;
  const bar = $('.pj-bar', b); if (!bar || $('#srg-hint', bar)) return;
  const sol = $('#pj-sol', bar); if (sol) sol.remove();
  const bt = document.createElement('button'); bt.className = 'btn srg-hintbtn'; bt.id = 'srg-hint';
  const lab = () => { bt.textContent = `✦ Hint ×${SRG.hints}`; bt.disabled = SRG.hints <= 0 || (PJ && PJ.p.id === 'hint_line'); };
  lab(); bt.title = TL('Blow this anomaly up into a straight line', 'Cho nổ tung điểm dị thường này thành một đường thẳng');
  bt.onclick = () => { if (SRG.hints <= 0 || !PJ || PJ.p.id === 'hint_line' || PJ.state === 'win') { SFX.buzz(); return; } SRG.hints--; lab(); srgHint(); };
  bar.insertBefore(bt, $('.sp', bar) ? $('.sp', bar).nextSibling : null);
}
async function srgHint() {
  const orig = PJ.p, story = PJ_STORY, vp = $('#pj-vp'); if (!vp || !story) return;
  // the board blows apart
  SFX.shatter(); glitch('soft'); SRG.spike = Math.min(60, SRG.spike + 10);
  if (PJ.view && PJ.view.winFx) try { PJ.view.winFx(); } catch (e) { }
  const boom = document.createElement('div'); boom.className = 'srg-boom';
  boom.innerHTML = Array.from({ length: 28 }, () => { const a = Math.random() * Math.PI * 2, d = 160 + Math.random() * 340; return `<i style="--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--r:${(Math.random() - .5) * 720}deg;--s:${.5 + Math.random()}"></i>`; }).join('') + '<b>✦</b>';
  vp.appendChild(boom); vp.classList.add('srg-blowing');
  await wait(REDUCED ? 150 : 950);
  if (!PJ_STORY || PJ_STORY !== story) return;
  // …and comes back as five tiles in a row
  const hp = SRG_LINE_PANEL(orig.girl || srgG()), host = $('#ow-main'), w0 = story.win;
  story.win = () => { story.win = w0; SRG.hintRun = true; w0(orig); setTimeout(() => { if (PJ_STORY === story && PJ && PJ.p === hp) owBack(); }, REDUCED ? 600 : 2600); };
  pjNew(hp); renderProjector(host, hp, story.node.i + 1, owBuild(story.g).nodes.filter(m => m.layer === story.node.layer).length);
  const v2 = $('#pj-vp'); if (v2) v2.classList.add('srg-rebuild');
  owHud(); srgReact('hint', null, true);
}

/* ---------------- hooks into the game (only change anything when SURGERY is on) ---------------- */
if (SURGERY) {
  const _say = say;
  say = async function (ch, n, tok) {
    if (ch === 'session' && srgOn() && n.speaker !== 'sys' && GIRLS[n.speaker]) { const t = n.text; setTimeout(() => { if (tok === runToken) srgSub(n.speaker, t, n.emotion); }, 280 + Math.min(750, t.length * 8)); }
    return _say(ch, n, tok);
  };
  const _appendMsg = appendMsg;
  appendMsg = function (ch, m) {   // lines posted straight to the chat (her overload lines)
    if (ch === 'session' && srgOn() && m && GIRLS[m.who] && m.text && m.text !== '…') srgSub(m.who, m.text, m.emo);
    return _appendMsg(ch, m);
  };
  const _choose = choose;
  choose = function (i) {
    const a = S.active, n = a && getDlg(a.id) && getDlg(a.id).nodes[a.node], c = n && n.type === 'ANSWER' && n.choices[i];
    if (c && a.ch === 'session') srgSub('me', c.text);
    return _choose(i);
  };
  const _rac = renderAllChoices;
  renderAllChoices = function () { _rac(); srgChoices(); srgYapBar(); };
  const _ors = owRenderShell;   // back on the map: her line (and its answers) moves to the map view
  owRenderShell = function (b) { _ors(b); if (srgOn() && SUB.el && (SUB.el.classList.contains('on') || $('.ss-ch', SUB.el).children.length)) srgSubEl(); };
  const _rp = renderProjector;
  renderProjector = function (b, p, i, n) { _rp(b, p, i, n); if (srgOn() && SUB.el && (SUB.el.classList.contains('on') || $('.ss-ch', SUB.el).children.length)) srgSubEl(); };
  const _doAction = doAction;
  doAction = function (a) {
    if (a && a.action === 'SRG_CALM') { SRG.spike = Math.max(0, SRG.spike - 25); const w = WINS.feed && WINS.feed.el; if (w) { w.classList.remove('srg-glow'); void w.offsetWidth; w.classList.add('srg-glow'); } return; }
    return _doAction(a);
  };
  const _pjFail = pjFail;
  pjFail = function (kind, girl) { _pjFail(kind, girl); if (PJ_STORY) srgFail(kind); };
  const _owLevelWon = owLevelWon;
  owLevelWon = function (p) { _owLevelWon(p); srgWin(); };
  sessionLevelWon = function () { };   // her usual react/quiz lines are replaced by the ones above in the prototype
  const _overload = overload;
  overload = function () {
    const was = S.dayOver; _overload();
    if (was || !S.session) return;
    SRG.flat = true; srgQuake(3);
    if (AU.ctx) tone(980, AU.ctx.currentTime + .3, 2.2, .05, 'sine');
  };
  const _spc = storyProjectorChrome;
  storyProjectorChrome = function (b, p) { _spc(b, p); srgHintButton(b); };
  const _owHud = owHud;
  owHud = function () { _owHud(); srgEcgMount(); };
  const _owSpend = owSpend;
  owSpend = function (kind) {
    const c = _owSpend(kind);
    if (c && srgOn()) {   // "-1" floats up off the stamina bar
      const st = $('#ow-stam'); if (st) { const f = document.createElement('i'); f.className = 'srg-minus'; f.textContent = '-1'; f.style.left = (20 + Math.random() * 60) + '%'; st.appendChild(f); setTimeout(() => f.remove(), 800); }
    }
    return c;
  };
  const _openWorld = openWorld;
  openWorld = function (g) { _openWorld(g); if (srgOn()) { srgLayout(); srgFeedHome(); document.body.classList.add('srg-on'); } };
  const _closeSession = closeSession;
  closeSession = async function (quick) { await _closeSession(quick); document.body.classList.remove('srg-on'); srgVitals(0); if (SUB.el) SUB.el.remove(); srgLab(); };
  endSessionDay = async function () { await closeSession(); };   // the prototype never goes to the night
}

/* ---------------- boot + the lab panel ---------------- */
function srgBoot() {
  S = fresh(); S.flags.surgery = true;
  S.player = { name: TL('Doctor', 'Bác sĩ'), avatar: avatarURL({ hair: 2, hcol: '#3a2a4a', ecol: '#6b4a9e', scol: '#ffe4d6', ocol: '#b693ef', odet: 'hoodie', extra: [] }) };
  Object.assign(S.flags, { briefed: true, briefStarted: true, welcomeMail: true, d1Yap: true, bossFirstShift: true });
  S.met.prim = true; S.day = 1; S.phase = 'day';
  ['dim', 'vig'].forEach(k => { if (!$('#srg-' + k)) { const d = document.createElement('div'); d.id = 'srg-' + k; (k === 'dim' ? $('#desktop') : document.body).appendChild(d); } });
  cancelAnimationFrame(SRG.raf); SRG.raf = requestAnimationFrame(srgLoop);
  refresh(); srgLab(true);
}
async function srgStart(L) {
  if (S.session) await closeSession(true);
  closeWin('fixit'); closeWin('feed');
  Object.assign(SRG, { spike: 0, flat: false, fails: 0, wins: 0, said: {} });
  S.dayOver = false; S.mins = DAY_START; S.todayWorked = []; S.active = null; S.queue = [];
  S.g.prim.layer = L; S.g.prim.sessions = 0;
  srgLab(false);
  startSession('prim');
}
function srgLab(open) {
  if (!SURGERY) return;
  let el = $('#srg-lab');
  if (!el) { el = document.createElement('div'); el.id = 'srg-lab'; document.body.appendChild(el); }
  if (open == null) open = !S.session;
  el.classList.toggle('min', !open);
  el.innerHTML = `<button class="sl-head" id="sl-tog">🧪 ${TL('Surgery prototype · Prim', 'Bản thử phẫu thuật · Prim')} <span>${open ? '▾' : '▸'}</span></button>
    <div class="sl-body">
      <div class="sl-row"><b>${TL('Start a session', 'Bắt đầu phiên')}</b>${[0, 1, 2].map(L => `<button class="btn" data-lv="${L}">${TL('Layer', 'Tầng')} ${L + 1}</button>`).join('')}</div>
      <div class="sl-row"><b>${TL('Stamina', 'Thể lực')}</b><button class="btn" data-st="100">100%</button><button class="btn" data-st="30">30%</button><button class="btn" data-st="12">12%</button><button class="btn" data-st="2">2%</button></div>
      <div class="sl-row"><b>Hint</b><span>×${SRG.hints}</span><button class="btn" id="sl-hint">+1</button></div>
      <label class="sl-row"><input type="checkbox" id="sl-max" ${SRG.max ? 'checked' : ''}> ${TL('Max chaos (otherwise it grows with her layer)', 'Hỗn loạn tối đa (bỏ chọn: tăng dần theo tầng)')}</label>
      <label class="sl-row"><input type="checkbox" id="sl-calm" ${SRG.calm ? 'checked' : ''}> ${TL('Reduce shaking', 'Giảm rung lắc')}</label>
      <div class="sl-note">${TL('Win and lose to see her react under the board (answer there or in Yappy, 1–3 keys work). In an anomaly, ✦ Hint blows it up into a 5×1 line.', 'Thắng/thua để xem Prim phản ứng ngay dưới bàn chơi (trả lời ở đó hoặc trong Yappy, phím 1–3 cũng được). Trong điểm dị thường, ✦ Hint cho nổ map thành đường thẳng 5×1.')}</div>
    </div>`;
  $('#sl-tog', el).onclick = () => { SFX.click(); srgLab(el.classList.contains('min')); };
  $$('[data-lv]', el).forEach(b => b.onclick = () => { auInit(); SFX.click(); srgStart(+b.dataset.lv); });
  $$('[data-st]', el).forEach(b => b.onclick = () => { SFX.click(); const pc = +b.dataset.st; S.mins = Math.round(DAY_END - pc / 100 * (DAY_END - DAY_START)); SRG.said = {}; if (pc > 15) SRG.flat = false; if (typeof owHud === 'function') owHud(); renderTray(); });
  $('#sl-hint', el).onclick = () => { SFX.click(); SRG.hints++; srgLab(true); const h = $('#srg-hint'); if (h) { h.textContent = `✦ Hint ×${SRG.hints}`; h.disabled = PJ && PJ.p.id === 'hint_line'; } };
  $('#sl-max', el).onchange = e => { SRG.max = e.target.checked; };
  $('#sl-calm', el).onchange = e => { SRG.calm = e.target.checked; };
}
