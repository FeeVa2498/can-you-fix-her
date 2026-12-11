/* =========================================================
   APPS 2 · Newsie.exe (Vel's layer-1 gift), Pixie.exe (Prim's layer-1 gift; the apps are ordinary software, not made by the girls),
   Morse code, and two night questions that use them:
     · Prim asks whether you care about the world outside. "Of course" is only there if you opened
       Newsie today; then she asks what's new, and today's headline is the right answer (5 keys).
     · Vel texts you in Morse. The Morse reply is locked until Pixie's "Morse Decypher" has read her
       messages; 30 s on the clock. Answering in Morse: 5 keys.
   Locked answers never say what they need: only "Not enough knowledge".
   ========================================================= */

/* ---------------- Morse ---------------- */
const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
  0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.', '?': '..--..', '!': '-.-.--', '.': '.-.-.-', ',': '--..--', "'": '.----.' };
const MORSE_REV = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
const toMorse = s => String(s).toUpperCase().split(/\s+/).filter(Boolean).map(w => [...w].map(c => MORSE[c] || '').filter(Boolean).join(' ')).join(' / ');
const fromMorse = s => String(s).trim().split(/\s*\/\s*/).map(w => w.split(/\s+/).map(c => MORSE_REV[c] || '?').join('')).join(' ');
const isMorse = s => { const t = String(s || '').trim(); return t.length >= 3 && /^[.\-\/\s]+$/.test(t) && /[.\-]/.test(t); };

/* ---------------- keys won at night ---------------- */
function giveKeys(g, k) {
  if (!S.g[g] || !k) return; const L = Math.min(3, S.g[g].layer + 1);
  S.g[g].bonusKeys = S.g[g].bonusKeys || {}; S.g[g].bonusKeys[L] = (S.g[g].bonusKeys[L] || 0) + k;
  SFX.item(); toast('Keys', `+${k} of ${esc(GIRLS[g].name)}'s keys (layer ${L})`); save();
}

/* ---------------- Newsie.exe ---------------- */
// one silly headline a day (the front page), and what you'd tell Prim about it
const NEWS_DAYS = [
  ['Local man finally finds his other sock', 'After three years, the sock was "in the other drawer the whole time."', 'a guy out there finally found his other sock. after three years.'],
  ['My cat loafed for the first time', 'Witnesses describe the loaf as "perfectly rectangular" and "life-changing".', 'someone out there just got to see their cat loaf for the first time.'],
  ['Pigeon refuses to leave café, now has a regular order', 'Staff say he prefers the corner table and a single crumb of croissant.', 'there\'s a pigeon with a regular order at a café now.'],
  ['Kid names every ant in his backyard', '"Kevin is the fast one," he told reporters. There are 312 Kevins.', 'a kid out there named every single ant in his backyard.'],
  ['Grandma knits a sweater for a goose', 'The goose has reportedly been "much less rude" since.', 'some grandma knitted a sweater for a goose. it\'s less rude now.'],
  ['Office plant survives a year without water', 'Scientists are baffled. The plant has declined to comment.', 'an office plant went a whole year without water. scientists are baffled.'],
  ['Duck elected honorary mayor', 'The new mayor\'s first act: more bread in the park.', 'a small town elected a duck as honorary mayor.'],
  ['World\'s longest nap broken by accident', '"I just meant to rest my eyes," said the new record holder.', 'someone broke the record for the longest nap. by accident.'],
  ['Dog learns to open the fridge', 'The family now keeps the fridge locked. The dog is "working on it".', 'a dog learned to open the fridge. they have to lock it now.'],
  ['Snowman built in July, in a freezer aisle', 'Shoppers were asked not to give him a carrot.', 'someone built a snowman in july. in a supermarket freezer.'],
  ['Bakery bakes bread shaped like a loafing cat', 'Customers keep trying to pet it.', 'a bakery made bread that looks exactly like a loafing cat.'],
  ['Library book returned 40 years late', 'The fine was paid in coins. All of it.', 'a man returned a library book forty years late. paid in coins.'],
  ['Hamster runs 5 km a night, still hasn\'t arrived', 'Destination unknown. Spirit unbroken.', 'a hamster runs five kilometres a night and still hasn\'t gotten anywhere.'],
  ['Cat sits in a box far too small for it', 'The cat refused to elaborate.', 'a cat sat in a box way too small for it. no explanation.'],
];
// the small boxes: mostly filler, sometimes not
const NEWS_BRIEF = [
  'Brain-simulation trial "promising", says hospital board',
  'Research team: DIVE technology successfully developed',
  'Can one brain hold many selves? A new study says yes, for a while',
  'Hospital denies rumours of a "persona reduction" programme',
  'Doctor logs record hours inside a patient simulation',
  'Ethics panel questions the "avatar" feature in clinical simulators',
  'Missing: a counsellor, last seen at a psychiatric institute',
  'DIVE trial: patient\'s condition "critical", sources say',
  'Hospital board vote on "removing the others": details sealed',
  'Simulated worlds "built from the patient\'s own memories"',
  'Experts warn: an avatar may overwrite the user\'s own memories',
  'A doctor resigns. The hospital: "no comment"',
  'Late night: an unauthorised DIVE session is logged',
  'Avatar feature now live: "Be another person"',
];
const NEWS_FILLER = ['Weather: cloudy, with a chance of more cloudy', 'Horoscope: today is a good day to drink water', 'Crossword answers: page 9 (there is no page 9)', 'Ad: Lose weight fast! (Do not)', 'Traffic: a goose is crossing. Please wait.', 'Lost: one umbrella. Found: forty umbrellas.'];
const NEWS_SECTIONS = {
  fashion: [
    ['Gyaru is back', 'The tan, the lashes, the attitude. Street style has gone full 2003, and nobody is apologising.'],
    ['Platform boots: how high is too high?', 'Our answer: there is no too high. Our podiatrist\'s answer has been cut for length.'],
    ['Paris Fashion Week opens under a pink Eiffel Tower', 'The tower was lit pink for opening night. Half of Paris filmed it. The other half was on the runway.'],
    ['Camo goes couture', 'Military prints are all over the runways this season: olive, sand, and one very confident pink camo.'],
    ['Nail art, explained', 'Rhinestones, charms, tiny chains. How to type with them is not our problem.'],
  ],
  military: [
    ['Signals corps still teaches Morse code', 'Dots and dashes still get through when everything else is down. "It never crashes," says one instructor.'],
    ['Training on the roof of the world', 'Inside a high-altitude camp on Everest, on the Nepal–China border, where even breathing is a drill.'],
    ['The rifle that never jams', 'A field review: sand, mud, rain. It kept going. So did our reviewer, eventually.'],
    ['Field rations, ranked', 'By the people who actually have to eat them. Number one surprised everybody.'],
    ['Codes and ciphers, a short history', 'Armies have hidden their messages in hundreds of ways. Some are still in use today.'],
  ],
};
// the sheet "news" (dialogue.xlsx) wins over the lists above; they're only the fallback
function newsRows(txt) {
  if (!txt) return null; const rows = parseCSV(txt); const head = (rows[0] || []).map(h => h.trim().toLowerCase());
  const out = rows.slice(1).map(r => Object.fromEntries(head.map((h, k) => [h, (r[k] || '').trim()]))).filter(r => r.tab && r.title);
  return out.length ? out : null;
}
const newsSheet = () => (DD && DD.news) || null;
function newsFront() { const N = newsSheet(); if (!N) return NEWS_DAYS; const f = N.filter(r => r.tab === 'front').sort((a, b) => (+a.day || 0) - (+b.day || 0)).map(r => [r.title, r.body, r.reply || r.title]); return f.length ? f : NEWS_DAYS; }
function newsBriefs() { const N = newsSheet(); if (!N) return NEWS_BRIEF; const f = N.filter(r => r.tab === 'brief').sort((a, b) => (+a.day || 0) - (+b.day || 0)).map(r => r.title); return f.length ? f : NEWS_BRIEF; }
function newsFiller() { const N = newsSheet(); const f = N ? N.filter(r => r.tab === 'filler').map(r => r.title) : []; return f.length ? f : NEWS_FILLER; }
function newsTab(tab) {   // a section's stories; "day" = it shows up from that day on
  const N = newsSheet(), d = newsDay();
  const rows = N ? N.filter(r => r.tab === tab && (!r.day || +r.day <= d)).map((r, i) => [r.title, r.body || '', +r.day || 1, i]) : (NEWS_SECTIONS[tab] || []).map((r, i) => [...r, 1, i]);
  // every 4 days a section gets a new story: the newest is the cover story, older ones move down
  return tab === 'classifieds' ? rows : rows.sort((a, b) => b[2] - a[2] || a[3] - b[3]);
}
// the magazine's sections: [key, label, sticker, colour, tagline]
const NEWS_TABS = [
  ['front', 'Cover', '★', '#ff3d8f', ''], ['fashion', 'Fashion', '💅', '#ff7ac8', 'what everyone is wearing (and why)'], ['military', 'Military', '🎖', '#6b7a3a', 'gear · drills · field notes'],
  ['music', 'Music', '🎧', '#8a5cff', 'turn it up'], ['games', 'Games', '🎮', '#00b4e6', 'gg, no re'], ['odds', 'Odds', '🎲', '#17a463', 'place your bets'],
  ['travel', 'Travel', '✈', '#ff9a2e', 'go somewhere. anywhere.'], ['health', 'Health', '🩺', '#26b5a8', 'for body and brain'], ['tech', 'Tech', '💾', '#3a6cff', 'have you tried turning it off and on'],
  ['classifieds', 'Classifieds', '✂', '#b8a17a', 'small print, big feelings'],
];
const NEWSIE = { tab: 'front' };
const NEWS_ART = __NEWS_ART__;
// the front-page photo is a cat every day, except one: a real dog (a photo from the team), caught mid-caption
const NEWS_DOG_DAY = DEMO ? 2 : 3;   // the demo is two days long: issue 1 Maxwell (a photo), issue 2 the dog
// Newsie's own calendar: issue #1 is the day it was installed (it's Vel's layer-1 gift, so it can arrive any day).
// The Test chamber's preview bar sets NEWSIE.preview to look at any issue.
function newsStart() { S.appDay = S.appDay || {}; if (S.appDay['Newsie.exe'] == null) S.appDay['Newsie.exe'] = S.day || 1; return S.appDay['Newsie.exe']; }   // older saves: from the first time it's opened
const newsDay = () => clamp(NEWSIE.preview || ((S.day || 1) - newsStart() + 1), 1, newsFront().length);
function openNews() {
  S.used = S.used || {}; S.used['Newsie.exe'] = true; S.newsRead = S.day; save();   // "read today" (Prim asks)
  const dk = $('#desktop');
  openWin('news', { title: 'Newsie.exe', icon: 'news', w: Math.min(760, dk.clientWidth - 30), h: Math.min(580, dk.clientHeight - 20), x: 160, y: 14, skin: true, render: b => newsRender(b) });
}
// Test chamber: a day picker on top, so every issue (cover stories, rotations, classifieds) can be checked
function newsRender(b) {
  if (!S.flags.chamber) return newsRender1(b);
  NEWSIE.day = clamp(NEWSIE.day || 1, 1, newsFront().length); NEWSIE.preview = NEWSIE.day;
  try { newsRender1(b); } finally { NEWSIE.preview = 0; }
  const n = newsFront().length, bar = document.createElement('div'); bar.className = 'nz-test';
  bar.innerHTML = `<b>TEST · preview day</b><button data-d="-1" aria-label="Previous day">◂</button><select aria-label="Day">${Array.from({ length: n }, (_, i) => `<option value="${i + 1}"${i + 1 === NEWSIE.day ? ' selected' : ''}>day ${i + 1}</option>`).join('')}</select><button data-d="1" aria-label="Next day">▸</button><small>only in the Test chamber</small>`;
  b.prepend(bar); b.classList.add('nz-testing');
  const go = d => { NEWSIE.day = clamp(d, 1, n); SFX.click(); newsRender(b); };
  $$('[data-d]', bar).forEach(x => x.onclick = () => go(NEWSIE.day + +x.dataset.d));
  $('select', bar).onchange = e => go(+e.target.value);
}
function newsRender1(b) {
  const d = newsDay(), F = newsFront(), [hl, sub] = F[d - 1], tab = NEWS_TABS.find(t => t[0] === NEWSIE.tab) || NEWS_TABS[0];
  const fill = newsFiller(), ticker = [newsBriefs()[d - 1], fill[d % fill.length], fill[(d + 2) % fill.length], fill[(d + 4) % fill.length]].filter(Boolean);
  const by = '<span class="nz-by">by staff writer R.</span>';
  const tickerHTML = `<div class="nz-ticker"><b>IN BRIEF</b><div class="nz-tk"><span>${ticker.map(esc).join(' ✦ ')} ✦ </span><span>${ticker.map(esc).join(' ✦ ')} ✦ </span></div></div>`;
  let page;
  if (tab[0] === 'front') {
    const picks = ['travel', 'games', 'music', 'odds', 'health', 'tech'].map(k => [k, newsTab(k)[0]])   // each section's current cover story.filter(x => x[1]).slice(d % 2, d % 2 + 4);
    page = `<div class="nz-cover"><div class="nz-mast">Newsie<i>!</i></div><div class="nz-issue">ISSUE #${String(d).padStart(2, '0')} · DAY ${d} · FREE · 100% TRUE*</div>
      ${d === NEWS_DOG_DAY && NEWS_ART.dog_of_the_day ? `<figure class="nz-pola dog"><img src="${NEWS_ART.dog_of_the_day}" alt="a dog, lying on a tiled floor"><figcaption class="no-tr">Cat of the da... <b>WAIT that's a dog?!</b></figcaption><span class="nz-tape"></span></figure>`
        : d === 1 && NEWS_ART.maxwell ? `<figure class="nz-pola photo"><img src="${NEWS_ART.maxwell}" alt="a black and white cat, loafing"><span class="nz-catname no-tr">maxwell</span><figcaption>cat of the day ♡</figcaption><span class="nz-tape"></span></figure>`
        : `<figure class="nz-pola"><canvas width="96" height="64" id="nw-cat"></canvas><span class="nz-catname no-tr">${esc((MEME_CATS[d] || MEME_CATS[1])[0])}</span><figcaption>cat of the day ♡</figcaption><span class="nz-tape"></span></figure>`}
      <div class="nz-hl"><span class="nz-burst">BREAKING!!</span><h2><mark>${esc(hl)}</mark></h2><p>${esc(sub)}</p>${by}</div>
      <ul class="nz-lines">${picks.map(([k, s]) => { const T = NEWS_TABS.find(t => t[0] === k); return `<li><button data-t="${k}" style="--c:${T[3]}"><b>${T[2]} ${esc(T[1].toUpperCase())}</b> ${esc(s[0])} →</button></li>`; }).join('')}</ul>
      <span class="nz-stk s1">NEW!</span><span class="nz-stk s2">*probably</span></div>`;
  } else if (tab[0] === 'classifieds') {
    page = `<div class="nz-sec nz-clas"><header class="nz-sh"><b>${tab[2]} ${esc(tab[1])}</b><small>${esc(tab[4])}</small></header>
      <div class="nz-ads">${newsTab('classifieds').map(([t], i) => `<p class="nz-ad" style="--r:${((i * 7) % 5 - 2) * .5}deg">${esc(t)}</p>`).join('')}</div></div>`;
  } else {
    const rows = newsTab(tab[0]);
    page = `<div class="nz-sec"><header class="nz-sh"><b>${tab[2]} ${esc(tab[1])}</b><small>${esc(tab[4])}</small></header>
      <div class="nz-grid">${rows.map(([t, x, day], i) => `<article class="nz-card${i ? '' : ' lead'}" style="--r:${i ? ((i % 2 ? 1 : -1) * (.4 + (i % 3) * .3)) : 0}deg">${i ? '' : `<span class="nz-rib">${day > 1 && newsDay() - day < 4 ? 'NEW · ' : ''}COVER STORY</span>`}<h3>${esc(t)}</h3><p>${esc(x)}</p>${by}</article>`).join('')}</div></div>`;
  }
  b.innerHTML = `<div class="nz" style="--c:${tab[3]}"><div class="nz-page">${page}${tab[0] === 'front' ? tickerHTML : ''}</div>
    <nav class="nz-tabs">${NEWS_TABS.map(([k, l, ic, c]) => `<button class="nz-tab${k === tab[0] ? ' on' : ''}" data-t="${k}" style="--c:${c}"><span>${ic}</span>${esc(l)}</button>`).join('')}</nav></div>`;
  $$('[data-t]', b).forEach(x => x.onclick = () => { SFX.click(); NEWSIE.tab = x.dataset.t; newsRender(b); const pg = $('.nz-page', b); if (pg) pg.scrollTop = 0; });
  const cv = $('#nw-cat', b); if (cv) (MEME_CATS[d] || MEME_CATS[1])[1](cv);   // a different meme cat every day
}
// a black-and-white cat, loafed (the front-page photo)
function drawLoafCat(cv) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height; x.imageSmoothingEnabled = false;
  x.fillStyle = '#d9d2c4'; x.fillRect(0, 0, W, H); x.fillStyle = '#c7bfae'; x.fillRect(0, 44, W, 20);
  const px = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  px(24, 26, 50, 24, '#1a1a1a'); px(22, 30, 54, 18, '#1a1a1a'); px(20, 36, 58, 12, '#1a1a1a');   // the loaf
  px(56, 14, 26, 22, '#1a1a1a'); px(57, 10, 6, 6, '#1a1a1a'); px(75, 10, 6, 6, '#1a1a1a');       // head and ears
  px(59, 12, 2, 3, '#e8a0a8'); px(77, 12, 2, 3, '#e8a0a8');
  px(62, 24, 14, 10, '#f4f1ea'); px(66, 34, 8, 12, '#f4f1ea');                                     // white muzzle and chest
  px(61, 20, 4, 3, '#cfe36a'); px(73, 20, 4, 3, '#cfe36a'); px(62, 21, 2, 2, '#111'); px(74, 21, 2, 2, '#111');
  px(68, 26, 2, 1, '#e88a98'); px(14, 40, 10, 4, '#1a1a1a'); px(12, 38, 4, 4, '#1a1a1a');          // nose, tail
  for (let i = 0; i < W * H / 40; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * .06})`; x.fillRect(Math.random() * W | 0, Math.random() * H | 0, 1, 1); }
}

/* ---------------- Newsie: the cat of the day (14 days) ----------------
   Pixel homages to famous meme cats, drawn in code on the 96×64 polaroid (no photos, no copied images).
   Day 1 Maxwell (drawLoafCat) · day 3 is the team's dog (a real photo, NEWS_ART). */
const MEME_CATS = {
  1: ['maxwell', c => drawLoafCat(c)],
  2: ['huh cat', c => mcDraw(c, mcHuh)],
  4: ['smudge', c => mcDraw(c, mcSmudge)],
  5: ['vibing cat', c => mcDraw(c, mcVibe)],
  6: ['side-eye cat', c => mcDraw(c, mcSideEye)],
  7: ['banana cat', c => mcDraw(c, mcBanana)],
  8: ['bingus', c => mcDraw(c, mcBingus)],
  9: ['big floppa', c => mcDraw(c, mcFloppa)],
  10: ['chipi chipi', c => mcDraw(c, mcChipi)],
  11: ['polite cat', c => mcDraw(c, mcPolite)],
  12: ['oiia cat', c => mcDraw(c, mcOiia)],
  13: ['longcat', c => mcDraw(c, mcLong)],
  14: ['crying cat 👍', c => mcDraw(c, mcCryThumb)],
};
function mcDraw(cv, f) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height; x.imageSmoothingEnabled = false; x.clearRect(0, 0, W, H);
  const R = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a | 0, b | 0, w | 0, h | 0); };
  const E = (cx, cy, rx, ry, c) => { x.fillStyle = c; for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + .5)) ** 2))); x.fillRect(cx - w, cy + y, w * 2 + 1, 1); } };
  const T = (pts, c) => { x.fillStyle = c; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); };
  f(R, E, T, W, H, x);
  for (let i = 0; i < W * H / 40; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * .06})`; x.fillRect(Math.random() * W | 0, Math.random() * H | 0, 1, 1); }   // photo grain
}
// a cat's head: ears, face, optional white muzzle (used by several)
function mcHead(R, E, T, cx, cy, r, fur, ear = '#e8a0a8', muzzle) {
  T([[cx - r, cy - r * .2], [cx - r * .75, cy - r * 1.35], [cx - r * .2, cy - r * .75]], fur); T([[cx + r, cy - r * .2], [cx + r * .75, cy - r * 1.35], [cx + r * .2, cy - r * .75]], fur);
  T([[cx - r * .8, cy - r * .45], [cx - r * .7, cy - r * 1.05], [cx - r * .4, cy - r * .7]], ear); T([[cx + r * .8, cy - r * .45], [cx + r * .7, cy - r * 1.05], [cx + r * .4, cy - r * .7]], ear);
  E(cx, cy, r, r * .85 | 0, fur); if (muzzle) E(cx, cy + r * .35 | 0, r * .45 | 0, r * .3 | 0, muzzle);
}
// day 2 · huh cat: an orange-and-white face, ears back a little, wide round eyes, "huh?"
function mcHuh(R, E, T) {
  R(0, 0, 96, 64, '#cfc6b8'); R(0, 50, 96, 14, '#b9ae9c');
  mcHead(R, E, T, 48, 36, 24, '#e39b4c', '#f0b8b0', '#f6efe6');
  R(30, 20, 36, 3, '#c97d33'); R(34, 15, 28, 2, '#c97d33');                       // tabby stripes
  E(39, 32, 6, 6, '#f6f2ea'); E(57, 32, 6, 6, '#f6f2ea'); E(39, 32, 2, 2, '#1a1410'); E(57, 32, 2, 2, '#1a1410');   // big eyes, tiny pupils
  R(46, 40, 4, 2, '#d77a8a'); R(46, 45, 4, 3, '#6b2b2b');                         // nose, small open mouth
  R(70, 6, 22, 11, '#fff'); R(72, 8, 18, 7, '#fff'); R(68, 14, 4, 4, '#fff');       // speech bubble "huh?"
  R(73, 9, 1, 5, '#222'); R(75, 11, 1, 3, '#222'); R(74, 11, 1, 1, '#222'); R(77, 11, 1, 3, '#222'); R(78, 13, 1, 1, '#222'); R(79, 11, 1, 3, '#222'); R(81, 9, 1, 5, '#222'); R(83, 11, 1, 3, '#222'); R(82, 11, 1, 1, '#222'); R(85, 9, 3, 1, '#222'); R(87, 10, 1, 2, '#222'); R(86, 12, 1, 1, '#222'); R(86, 14, 1, 1, '#222');
}
// day 4 · smudge: a white cat at the dinner table, very unimpressed by a plate of salad
function mcSmudge(R, E, T) {
  R(0, 0, 96, 64, '#d8cbb4'); R(0, 0, 96, 6, '#c4b59a');
  R(0, 44, 96, 20, '#f4f1ea'); R(0, 44, 96, 2, '#e1dccf');                        // tablecloth
  E(28, 50, 16, 5, '#ffffff'); E(28, 49, 12, 3, '#6fae4a'); R(22, 47, 4, 2, '#d8443c'); R(31, 48, 3, 2, '#e7d35a');   // plate of salad
  mcHead(R, E, T, 64, 28, 17, '#f7f5f0', '#f2b6bf');
  E(64, 46, 18, 8, '#f7f5f0');                                                    // body behind the table edge
  R(55, 25, 7, 2, '#2a2a2a'); R(67, 25, 7, 2, '#2a2a2a'); R(56, 23, 6, 1, '#9a9a9a'); R(67, 23, 6, 1, '#9a9a9a');   // squinting, frowning
  R(62, 31, 4, 2, '#e88a98'); R(60, 35, 2, 1, '#555'); R(62, 34, 4, 1, '#555'); R(66, 35, 2, 1, '#555');           // nose, mouth turned down
  R(46, 30, 9, 1, '#bbb'); R(73, 30, 9, 1, '#bbb');
}
// day 5 · vibing cat: a white cat with its head tilted, eyes shut, nodding to the beat
function mcVibe(R, E, T, W, H, x) {
  R(0, 0, 96, 64, '#5a6b7a'); R(0, 40, 96, 24, '#3e4a55'); R(10, 8, 18, 22, '#6f8090'); R(66, 4, 22, 26, '#6f8090');   // street at dusk
  E(48, 52, 18, 12, '#f2f0ea');
  mcHead(R, E, T, 44, 28, 15, '#f2f0ea', '#f0b6c0');                              // head bobbed to one side
  R(35, 27, 6, 1, '#333'); R(36, 26, 4, 1, '#333'); R(47, 27, 6, 1, '#333'); R(48, 26, 4, 1, '#333');   // eyes shut, content
  R(42, 31, 4, 2, '#e88a98'); R(40, 35, 3, 1, '#666'); R(43, 36, 2, 1, '#666'); R(45, 35, 3, 1, '#666');
  R(26, 22, 2, 1, '#fff'); R(24, 26, 2, 1, '#fff'); R(62, 22, 2, 1, '#fff'); R(64, 26, 2, 1, '#fff');      // bob lines
  const note = (a, b) => { R(a, b, 2, 6, '#ffe98a'); R(a + 2, b, 3, 2, '#ffe98a'); E(a - 1, b + 6, 2, 1, '#ffe98a'); };
  note(16, 14); note(76, 20); note(70, 8);
}
// day 6 · side-eye cat: a grey face, both eyes cut hard to one side, deeply suspicious
function mcSideEye(R, E, T) {
  R(0, 0, 96, 64, '#e9e2d6'); R(0, 52, 96, 12, '#d4ccbd');
  mcHead(R, E, T, 48, 36, 24, '#8a8f99', '#d8a0ab', '#c9ccd2');
  R(30, 22, 36, 2, '#757a84'); R(36, 18, 24, 2, '#757a84');
  E(38, 32, 6, 4, '#e6ec9a'); E(58, 32, 6, 4, '#e6ec9a'); R(31, 28, 15, 3, '#8a8f99'); R(51, 28, 15, 3, '#8a8f99');   // heavy lids
  R(32, 31, 3, 4, '#111'); R(52, 31, 3, 4, '#111');                              // pupils hard left
  R(46, 40, 4, 2, '#d77a8a'); R(44, 44, 3, 1, '#555'); R(47, 45, 4, 1, '#555');
}
// day 7 · banana cat: a cat in a banana costume, crying
function mcBanana(R, E, T) {
  R(0, 0, 96, 64, '#bfe4f2'); R(0, 50, 96, 14, '#a6d0e0');
  E(48, 34, 26, 30, '#f5d43c'); E(48, 34, 22, 26, '#f9e46a'); R(46, 2, 4, 6, '#6b5a2a');   // the peel, with its stem
  T([[22, 40], [10, 62], [30, 56]], '#f5d43c'); T([[74, 40], [86, 62], [66, 56]], '#f5d43c');
  E(48, 38, 15, 14, '#f2ece2');                                                   // face in the opening
  E(41, 36, 4, 4, '#1a1a1a'); E(55, 36, 4, 4, '#1a1a1a'); R(40, 34, 2, 2, '#fff'); R(54, 34, 2, 2, '#fff');
  R(39, 40, 2, 9, '#7fc8ff'); R(55, 40, 2, 9, '#7fc8ff');                         // tears
  R(46, 42, 4, 2, '#e88a98'); R(44, 47, 8, 1, '#555'); R(44, 46, 1, 1, '#555'); R(51, 46, 1, 1, '#555');   // wobbly mouth
}
// day 8 · bingus: a hairless pink cat, all wrinkles and big ears
function mcBingus(R, E, T) {
  R(0, 0, 96, 64, '#cfd8e6'); R(0, 50, 96, 14, '#b8c3d4');
  T([[24, 30], [16, 2], [40, 18]], '#e8b4b0'); T([[72, 30], [80, 2], [56, 18]], '#e8b4b0'); T([[26, 26], [21, 8], [37, 19]], '#d68f92'); T([[70, 26], [75, 8], [59, 19]], '#d68f92');
  E(48, 36, 23, 21, '#eebcb6'); E(48, 54, 26, 8, '#eebcb6');
  R(38, 20, 20, 1, '#d79a98'); R(36, 23, 24, 1, '#d79a98'); R(40, 26, 16, 1, '#d79a98');   // forehead wrinkles
  E(38, 34, 6, 5, '#8fd0a0'); E(58, 34, 6, 5, '#8fd0a0'); R(37, 31, 2, 7, '#1a1a1a'); R(57, 31, 2, 7, '#1a1a1a');
  R(46, 41, 4, 2, '#c96a7a'); R(43, 45, 4, 1, '#a06060'); R(49, 45, 4, 1, '#a06060');
}
// day 9 · big floppa: a caracal, sandy face, long black ear tufts, sitting like it owns the place
function mcFloppa(R, E, T) {
  R(0, 0, 96, 64, '#e7dfcf'); R(0, 50, 96, 14, '#cbbd9f'); R(60, 30, 36, 20, '#9c4e4e'); R(60, 28, 36, 3, '#b86464');   // a sofa
  E(44, 52, 20, 12, '#c79a64');
  T([[26, 28], [20, 2], [38, 20]], '#c79a64'); T([[62, 28], [68, 2], [50, 20]], '#c79a64'); R(19, 0, 3, 6, '#1a1410'); R(67, 0, 3, 6, '#1a1410'); T([[21, 6], [24, 16], [27, 8]], '#1a1410'); T([[67, 6], [64, 16], [61, 8]], '#1a1410');
  E(44, 32, 19, 16, '#c79a64'); E(44, 40, 9, 6, '#efe2c8');
  R(32, 26, 9, 1, '#2a1a10'); R(48, 26, 9, 1, '#2a1a10'); E(36, 30, 3, 2, '#d6b04a'); E(52, 30, 3, 2, '#d6b04a'); R(36, 29, 1, 3, '#111'); R(52, 29, 1, 3, '#111');
  R(42, 36, 4, 2, '#3a2418'); R(38, 42, 12, 1, '#7a5a40'); R(30, 33, 3, 6, '#3a2a20'); R(55, 33, 3, 6, '#3a2a20');   // the dark tear lines
}
// day 10 · chipi chipi chapa chapa: a little white-and-orange cat on two legs, mid-dance
function mcChipi(R, E, T) {
  R(0, 0, 96, 64, '#ffd6e8'); for (let i = 0; i < 8; i++) R(i * 12, 0, 6, 64, '#ffc4de');
  E(48, 42, 10, 13, '#f6f1e8'); R(40, 54, 5, 8, '#f6f1e8'); R(51, 52, 5, 8, '#f6f1e8');   // body, legs
  T([[39, 36], [26, 26], [30, 24]], '#f6f1e8'); T([[57, 36], [70, 26], [66, 24]], '#f6f1e8');   // arms up
  mcHead(R, E, T, 48, 22, 12, '#f6f1e8', '#f0b6c0'); E(52, 18, 6, 5, '#e39b4c'); T([[56, 14], [58, 4], [62, 14]], '#e39b4c');
  R(43, 21, 2, 2, '#222'); R(51, 21, 2, 2, '#222'); R(47, 25, 2, 1, '#e88a98'); R(45, 27, 6, 2, '#b44');
  R(12, 10, 2, 7, '#ff5fa8'); R(14, 10, 3, 2, '#ff5fa8'); E(11, 17, 2, 1, '#ff5fa8'); R(80, 30, 2, 7, '#8a5cff'); R(82, 30, 3, 2, '#8a5cff'); E(79, 37, 2, 1, '#8a5cff');
  R(22, 55, 6, 1, '#c9a'); R(66, 57, 6, 1, '#c9a');
}
// day 11 · polite cat: a brown tabby sitting very straight, mouth shut, eyes wide, waiting nicely
function mcPolite(R, E, T) {
  R(0, 0, 96, 64, '#efe6da'); R(0, 50, 96, 14, '#d9cbb6');
  E(48, 50, 18, 13, '#8c6a4c'); E(48, 52, 8, 10, '#e9dccb');
  mcHead(R, E, T, 48, 28, 17, '#8c6a4c', '#d8a0ab', '#e9dccb');
  R(36, 16, 24, 2, '#6b4e36'); R(40, 12, 16, 2, '#6b4e36'); R(32, 24, 4, 1, '#6b4e36'); R(60, 24, 4, 1, '#6b4e36');
  E(41, 26, 4, 4, '#c9d76a'); E(55, 26, 4, 4, '#c9d76a'); E(41, 26, 2, 3, '#111'); E(55, 26, 2, 3, '#111'); R(40, 24, 1, 1, '#fff'); R(54, 24, 1, 1, '#fff');
  R(46, 32, 4, 2, '#d77a8a'); R(45, 35, 6, 1, '#5a4030');                         // mouth: a perfectly straight line
  E(44, 61, 3, 2, '#e9dccb'); E(52, 61, 3, 2, '#e9dccb');                          // paws together
}
// day 12 · oiia cat: an orange tabby spinning so fast it blurs, mouth open
function mcOiia(R, E, T, W, H, x) {
  R(0, 0, 96, 64, '#2b1f3a'); for (let i = 0; i < 14; i++) R((i * 37) % 96, (i * 23) % 64, 1, 1, '#ffe98a');
  x.globalAlpha = .18; E(30, 34, 14, 13, '#e39b4c'); E(66, 34, 14, 13, '#e39b4c'); x.globalAlpha = 1;   // motion ghosts left and right
  x.strokeStyle = '#ffd6a0'; x.lineWidth = 1; [24, 28].forEach(r => { x.beginPath(); x.arc(48, 34, r, 3.6, 5.6); x.stroke(); x.beginPath(); x.arc(48, 34, r, .5, 2.5); x.stroke(); });
  mcHead(R, E, T, 48, 34, 15, '#e39b4c', '#f0b6c0', '#f6efe6'); R(37, 24, 22, 2, '#c97d33');
  E(42, 31, 3, 3, '#fff'); E(54, 31, 3, 3, '#fff'); R(42, 31, 1, 1, '#111'); R(54, 31, 1, 1, '#111');
  E(48, 41, 3, 3, '#5a1f2a');                                                     // "O"
}
// day 13 · longcat: a white cat that just keeps going, edge to edge
function mcLong(R, E, T) {
  R(0, 0, 96, 64, '#9fc6e8'); R(0, 52, 96, 12, '#86b0d4');
  R(14, 22, 82, 18, '#f7f5f0'); E(14, 31, 6, 9, '#f7f5f0');                        // the body, out of frame on the right
  mcHead(R, E, T, 14, 30, 11, '#f7f5f0', '#f2b6bf');
  R(9, 28, 2, 2, '#222'); R(17, 28, 2, 2, '#222'); R(13, 32, 2, 1, '#e88a98');
  E(30, 38, 4, 3, '#f7f5f0'); E(40, 39, 4, 3, '#f7f5f0');                          // front paws, dangling
  R(80, 4, 14, 8, '#fff'); R(81, 6, 12, 1, '#999'); R(81, 9, 9, 1, '#999');        // a "is long" note
}
// day 14 · crying cat, thumbs up: teary eyes, a brave little smile, one thumb (not his) up
function mcCryThumb(R, E, T) {
  R(0, 0, 96, 64, '#d6e2d0'); R(0, 50, 96, 14, '#c1d0b8');
  mcHead(R, E, T, 42, 34, 22, '#d9d2c4', '#e8a0a8', '#f4f1ea'); R(28, 20, 28, 2, '#bdb4a2');
  E(34, 31, 6, 6, '#3a3a3a'); E(50, 31, 6, 6, '#3a3a3a'); E(35, 29, 3, 3, '#cfe8ff'); E(51, 29, 3, 3, '#cfe8ff'); R(32, 26, 2, 2, '#fff'); R(48, 26, 2, 2, '#fff');   // big wet eyes
  R(31, 37, 2, 6, '#8cc8f0'); R(53, 37, 2, 6, '#8cc8f0');
  R(40, 38, 4, 2, '#d77a8a'); R(37, 43, 2, 1, '#666'); R(39, 44, 6, 1, '#666'); R(45, 43, 2, 1, '#666');
  R(72, 36, 14, 16, '#f2c4a0'); R(75, 22, 7, 16, '#f2c4a0'); R(76, 23, 5, 3, '#ffe0d0'); R(72, 40, 14, 1, '#d9a07a'); R(72, 44, 14, 1, '#d9a07a'); R(72, 48, 14, 1, '#d9a07a'); R(70, 50, 18, 14, '#6a8fd0');   // a human thumbs-up
}

/* ---------------- Pixie.exe: a fairy that lives on the desktop ---------------- */
const PIX = { on: false, el: null, x: 300, y: 200, tx: 300, ty: 200, vx: 0, vy: 0, mode: 'fly', raf: 0, t: 0, until: 0, menu: null };
const PIX_EMOTES = [['wave', '👋', 'Wave'], ['sparkle', '✨', 'Sparkle'], ['twirl', '🌀', 'Twirl'], ['heart', '💖', 'Heart'], ['nap', '💤', 'Nap'], ['morse', '·–', 'Morse Decypher']];
function pixieBounds() { const r = $('#desktop').getBoundingClientRect(); return { l: r.left + 20, t: r.top + 20, r: r.right - 110, b: r.bottom - 120 }; }
function pixieOn() {
  if (PIX.on) return; PIX.on = true;
  const el = document.createElement('div'); el.id = 'pixie'; el.innerHTML = `<canvas width="24" height="24"></canvas><div class="px-say"></div>`; document.body.appendChild(el); PIX.el = el;
  const B = pixieBounds(); PIX.x = (B.l + B.r) / 2; PIX.y = B.b - 40; PIX.tx = PIX.x; PIX.ty = B.t + 80; PIX.mode = 'fly';
  let down = null;
  el.addEventListener('pointerdown', e => { e.preventDefault(); if (PIX.mode === 'script') return; el.setPointerCapture(e.pointerId); down = { x: e.clientX, y: e.clientY, t: performance.now(), drag: false }; });
  el.addEventListener('pointermove', e => { if (!down) return;
    if (!down.drag && (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5 || performance.now() - down.t > 220)) { down.drag = true; pixieMenu(false); PIX.mode = 'held'; el.classList.add('held'); }
    if (down.drag) { PIX.x = e.clientX - 48; PIX.y = e.clientY - 40; } });
  el.addEventListener('pointerup', () => { if (!down) return; const d = down; down = null; el.classList.remove('held');
    if (d.drag) { PIX.mode = 'fly'; PIX.tx = PIX.x; PIX.ty = PIX.y; PIX.until = performance.now() + 1500; SFX.pop(); }
    else pixieMenu(!PIX.menu); });
  toast('Pixie.exe', 'A little fairy is out on your desktop. Click her. Hold to carry her.');
  renderTrayApps();
  pixieSay('✨', 1600); SFX.pop();
  const loop = now => { if (!PIX.on) return; pixieStep(now); PIX.raf = requestAnimationFrame(loop); }; PIX.raf = requestAnimationFrame(loop);
  refresh();
}
function pixieOff() { if (!PIX.on) return; PIX.on = false; setTimeout(renderTrayApps, 0); cancelAnimationFrame(PIX.raf); pixieMenu(false); if (PIX.el) { PIX.el.classList.add('bye'); const e = PIX.el; setTimeout(() => e.remove(), 500); } PIX.el = null; refresh(); }
function pixieStep(now) {
  const B = pixieBounds(), el = PIX.el; if (!el) return;
  if (PIX.mode === 'fly' && !PIX.menu) {
    if (now > PIX.until || Math.hypot(PIX.tx - PIX.x, PIX.ty - PIX.y) < 8) { PIX.tx = B.l + Math.random() * (B.r - B.l); PIX.ty = B.t + Math.random() * (B.b - B.t); PIX.until = now + 3000 + Math.random() * 4000; }
  }
  if (PIX.menu && PIX.mode === 'fly') { PIX.vx = PIX.vy = 0; }   // menu open: she holds still so the bubbles can be clicked
  else if (PIX.mode === 'fly' || PIX.mode === 'go') {
    const acc = PIX.mode === 'go' ? .008 : .0014, ax = (PIX.tx - PIX.x) * acc, ay = (PIX.ty - PIX.y) * acc;
    PIX.vx = (PIX.vx + ax) * .93; PIX.vy = (PIX.vy + ay) * .93;
    const sp = Math.hypot(PIX.vx, PIX.vy), max = PIX.mode === 'go' ? 11 : 1.7; if (sp > max) { PIX.vx *= max / sp; PIX.vy *= max / sp; }
    PIX.x += PIX.vx; PIX.y += PIX.vy;
  }
  if (PIX.mode !== 'held' && PIX.mode !== 'script') { PIX.x = clamp(PIX.x, B.l - 10, B.r + 10); PIX.y = clamp(PIX.y, B.t - 10, B.b + 10); }
  const bob = PIX.mode === 'nap' || PIX.mode === 'script' || PIX.menu ? 0 : Math.sin(now / 320) * 6;
  el.style.transform = `translate(${PIX.x}px,${PIX.y + bob}px) rotate(${PIX.rot || 0}deg)`;   // 'script': the demo's quake moves her (PIX.rot, PIX.face)
  el.classList.toggle('left', PIX.mode === 'script' ? PIX.face < 0 : PIX.vx < -.3);
  if ((now / 110 | 0) !== PIX.t) { PIX.t = now / 110 | 0; pixieDraw($('canvas', el), PIX.t % 2, PIX.mode === 'nap'); }
  if (PIX.mode !== 'nap' && PIX.mode !== 'script' && Math.random() < (PIX.mode === 'go' ? .5 : .08)) pixieDust(PIX.x + 44, PIX.y + 64 + bob, 1);
  if (PIX.menu) PIX.menu.style.transform = `translate(${PIX.x + 48}px,${PIX.y + 46}px)`;
}
function pixieDraw(cv, f, sleep) {
  const x = cv.getContext('2d'); x.clearRect(0, 0, 24, 24); const p = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  const wing = 'rgba(190,235,255,.75)', wy = f ? 6 : 8;
  p(4, wy, 6, 6, wing); p(14, wy, 6, 6, wing); p(5, wy + 6, 4, 3, wing); p(15, wy + 6, 4, 3, wing);   // wings
  p(9, 4, 6, 6, '#ffe2cf'); p(8, 3, 8, 3, '#ff9ccf'); p(8, 5, 2, 5, '#ff9ccf'); p(14, 5, 2, 5, '#ff9ccf');   // head, hair
  if (sleep) { p(10, 7, 2, 1, '#5a3a5a'); p(13, 7, 2, 1, '#5a3a5a'); } else { p(10, 6, 1, 2, '#5a3a5a'); p(13, 6, 1, 2, '#5a3a5a'); }
  p(11, 9, 2, 1, '#ff7aa8'); p(9, 10, 6, 6, '#ffb3d9'); p(8, 14, 8, 3, '#ff8cc6');   // dress
  p(10, 17, 1, 3, '#ffe2cf'); p(13, 17, 1, 3, '#ffe2cf');
  p(16, 10, 1, 6, '#c69cff'); p(15, 9, 3, 2, '#fff6a8');   // wand
}
function pixieDust(cx, cy, n = 6, spread = 14) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i'); s.className = 'px-dust'; s.style.left = (cx + (Math.random() - .5) * spread) + 'px'; s.style.top = (cy + (Math.random() - .5) * spread * .5) + 'px';
    s.style.setProperty('--dx', ((Math.random() - .5) * 30) + 'px'); s.style.setProperty('--dy', (20 + Math.random() * 40) + 'px'); s.style.background = ['#fff6a8', '#ffc2e6', '#c2f0ff', '#ffffff'][Math.random() * 4 | 0];
    document.body.appendChild(s); setTimeout(() => s.remove(), 1200);
  }
}
function pixieSay(t, ms = 1800) { const s = PIX.el && $('.px-say', PIX.el); if (!s) return; s.textContent = t; s.classList.add('on'); clearTimeout(s._t); s._t = setTimeout(() => s.classList.remove('on'), ms); }
function pixieMenu(open) {
  if (PIX.menu) { PIX.menu.remove(); PIX.menu = null; document.removeEventListener('pointerdown', pixieMenuAway, true); }
  if (!open || !PIX.el) return;
  const m = document.createElement('div'); m.id = 'px-menu';
  m.innerHTML = PIX_EMOTES.map(([k, e, name], i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / PIX_EMOTES.length; return `<button class="px-b${k === 'morse' ? ' morse' : ''}" data-e="${k}" style="--x:${Math.cos(a) * 92}px;--y:${Math.sin(a) * 92}px;--d:${i * 40}ms" aria-label="${name}">${e}<span class="px-tip">${name}</span></button>`; }).join('');
  document.body.appendChild(m); PIX.menu = m; SFX.pop();
  $$('.px-b', m).forEach(b => b.onclick = e => { e.stopPropagation(); pixieMenu(false); pixieEmote(b.dataset.e); });
  setTimeout(() => document.addEventListener('pointerdown', pixieMenuAway, true), 0);
}
function pixieMenuAway(e) { if (PIX.menu && !PIX.menu.contains(e.target) && !(PIX.el && PIX.el.contains(e.target))) pixieMenu(false); }
async function pixieEmote(k) {
  const el = PIX.el; if (!el) return; SFX.click();
  el.classList.remove('e-wave', 'e-twirl', 'e-heart');
  if (k === 'wave') { el.classList.add('e-wave'); pixieSay('👋 hi!'); }
  else if (k === 'sparkle') { pixieSay('✨'); for (let i = 0; i < 4; i++) { pixieDust(PIX.x + 48, PIX.y + 40, 12, 90); await wait(120); } }
  else if (k === 'twirl') { el.classList.add('e-twirl'); pixieSay('🌀 wheee'); }
  else if (k === 'heart') { el.classList.add('e-heart'); pixieSay('💖'); for (let i = 0; i < 5; i++) { const h = document.createElement('i'); h.className = 'px-heart'; h.textContent = '♥'; h.style.left = (PIX.x + 24 + Math.random() * 48) + 'px'; h.style.top = (PIX.y) + 'px'; document.body.appendChild(h); setTimeout(() => h.remove(), 1500); await wait(140); } }
  else if (k === 'nap') { PIX.mode = 'nap'; pixieSay('💤 z z z', 4000); await wait(4200); if (PIX.mode === 'nap') { PIX.mode = 'fly'; PIX.until = 0; } }
  else if (k === 'morse') await pixieMorse();
  setTimeout(() => el.classList.remove('e-wave', 'e-twirl', 'e-heart'), 1200);
}
// Morse Decypher: fly to every bit of Morse on screen, dust it, and write the English over it
function morseTargets() {
  const vis = n => { const r = n.getBoundingClientRect(); if (!r.width || !r.height || !n.offsetParent) return false; const w = n.closest('.win'); if (w && w.hidden) return false;
    const log = n.closest('.chat-log'); if (log) { const L = log.getBoundingClientRect(); if (r.bottom < L.top || r.top > L.bottom) return false; }   // scrolled out of the chat
    return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  return $$('.msg .tx, .choice .ch-text, [data-morse]').filter(n => !n.closest('.morse-dec') && isMorse(n.dataset.morse || n.textContent) && vis(n));
}
// a girl's map: her layer-3 ledges spell two letters of Morse; read them over the minimap
function mapMorseTarget() {
  const mini = $('#ow-mini'), g = OW && OW.g; if (!mini || !g || !OW_MORSE[g] || !mini.offsetParent) return null;
  const w = mini.closest('.win'); if (w && w.hidden) return null;
  if (!(S.g[g] && S.g[g].layer >= 2)) return null;   // she has to have reached the part of the map where the letters are
  return { mini, g };
}
function mapMorseText(g) { return OW_MORSE[g].map((c, i) => fromMorse(c) + (OW_WORDGAP[g] === i ? ' ' : '')).join('').trim(); }
function mapMorseShow(g) {
  const view = $('#ow-view'), mini = $('#ow-mini'); if (!view || !mini) return;
  let b = $('.ow-morse', view); if (!b) { b = document.createElement('div'); b.className = 'ow-morse'; view.appendChild(b); }
  const r = mini.getBoundingClientRect(), V = view.getBoundingClientRect(), pad = 10;
  const h = Math.max(r.height + pad * 2, 78), left = Math.max(6, r.left - V.left - pad), right = Math.min(V.width - 6, r.right - V.left + pad);
  const top = Math.max(6, Math.min(V.height - h - 6, r.bottom - V.top + pad - h));   // cover the minimap, stay inside the view
  Object.assign(b.style, { left: left + 'px', top: top + 'px', width: (right - left) + 'px', height: h + 'px' });
  b.innerHTML = `<b>${esc(mapMorseText(g))}</b><small>${esc(OW_MORSE[g].join(OW_WORDGAP[g] === 0 ? ' / ' : ' '))}</small>`;
}
async function pixieMorse() {
  const ts = morseTargets(), mm = mapMorseTarget();
  if (!ts.length && !mm) { pixieSay('? no morse here'); return; }
  if (mm) {
    pixieSay('·–· let me see…', 1200); PIX.mode = 'go';
    const r = mm.mini.getBoundingClientRect(); PIX.tx = r.left + r.width / 2 - 48; PIX.ty = r.top - 92;
    const t0 = performance.now(); while (performance.now() - t0 < 1600 && Math.hypot(PIX.tx - PIX.x, PIX.ty - PIX.y) > 18) await wait(30);
    for (let i = 0; i < 8; i++) { pixieDust(r.left + Math.random() * r.width, r.top + Math.random() * r.height, 6, 24); await wait(60); }
    S.flags['mapmorse_' + mm.g] = true; save(); mapMorseShow(mm.g); SFX.tick();
    if (!ts.length) { PIX.mode = 'fly'; PIX.until = 0; pixieSay('✨ ' + mapMorseText(mm.g)); return; }
  }
  pixieSay('·–· let me see…', 1200); PIX.mode = 'go';
  for (const n of ts) {
    const r = n.getBoundingClientRect(); PIX.tx = r.left + Math.min(r.width - 60, 30); PIX.ty = r.top - 84;
    const t0 = performance.now(); while (performance.now() - t0 < 1400 && Math.hypot(PIX.tx - PIX.x, PIX.ty - PIX.y) > 18) await wait(30);
    for (let i = 0; i < 4; i++) { pixieDust(r.left + Math.random() * r.width, r.top - 6, 6, 20); await wait(60); }
    morseDecode(n); SFX.tick(); await wait(120);
  }
  PIX.mode = 'fly'; PIX.until = 0; pixieSay('✨ there!');
}
function morseDecode(n) {
  const code = n.dataset.morse || n.textContent, en = fromMorse(code);
  const host = n.closest('.bub') || n.closest('.choice') || n;
  host.classList.add('morse-dec');
  if (!$('.morse-en', host)) { const lab = document.createElement('div'); lab.className = 'morse-en'; lab.textContent = en; n.parentNode.insertBefore(lab, n); }
  // remember it on the message, so the chat keeps the translation
  for (const ch in S.logs) { const m = (S.logs[ch] || []).find(m => m.text === code && !m.en); if (m) { m.en = en; if (ch === 'vel') S.flags.vel_morse_read = true; } }
  if (S.flags.vel_morse_read && S.tq && S.tq.kind === 'morse') tqRender();   // Vel's Morse is read: the Morse reply unlocks
  save();
}

/* ---------------- the two questions ---------------- */
const PRIM_NEWS_RIGHT = ['{happy}...huh.', '{happy}that\'s nice. that\'s really nice.', '{shy}tell me tomorrow\'s too. if you want.'];
const PRIM_NEWS_WRONG = ['{neutral}...that was days ago.', '{sad}you don\'t have to pretend. it\'s ok.'];
function newsQuizStart() {
  const F = newsFront(), d = newsDay(), others = F.map((_, i) => i).filter(i => i !== d - 1).sort(() => Math.random() - .5).slice(0, 2);
  S.tq = { kind: 'news', g: 'prim', opts: [d - 1, ...others].sort(() => Math.random() - .5), ans: d - 1 }; save(); tqRender();
}
function newsQuizRender() {
  const T = S.tq; liveViews(T.g).forEach(v => { const box = $('.chat-choices', v.root); if (!box) return;
    box.innerHTML = `<div class="tq"><div class="tq-opts">${T.opts.map((i, k) => `<button class="choice tq-opt" data-o="${i}"><b>${'ABC'[k]}</b> ${esc(newsFront()[i][2])}</button>`).join('')}</div></div>`;
    $$('.tq-opt', box).forEach(x => x.onclick = () => newsQuizAnswer(+x.dataset.o)); });
}
function newsQuizAnswer(i) {
  const T = S.tq; if (!T || T.kind !== 'news') return; S.tq = null;
  liveViews('prim').forEach(v => { const box = $('.chat-choices', v.root); if (box) box.innerHTML = ''; });
  const m = { who: 'me', text: newsFront()[i][2], t: clockStr() }; S.logs.prim.push(m); appendMsg('prim', m);
  const ok = i === T.ans; if (ok) { giveKeys('prim', 5); S.flags.prim_news_right = true; } else SFX.buzz();
  save(); runDialogue(seq('prim', 'prim', [{ lines: ok ? PRIM_NEWS_RIGHT : PRIM_NEWS_WRONG }], 'NONE'));
}
// Vel's Morse: a locked Morse reply and an honest "no idea", 30 s on the clock
const VEL_MORSE_REPLY = 'OF COURSE';
const VEL_MORSE_NO = 'Sorry, I have no idea how to read morse code.';
function morseQuizStart() { S.tq = { kind: 'morse', g: 'vel' }; save(); tqRender(); }
function morseQuizRender() {
  const T = S.tq; if (!T.until) T.until = Date.now() + TQ_SECS * 1000;
  liveViews(T.g).forEach(v => { const box = $('.chat-choices', v.root); if (!box) return;
    const open = !!S.flags.vel_morse_read, code = toMorse(VEL_MORSE_REPLY);
    box.innerHTML = `<div class="tq"><div class="tq-bar"><i></i></div><div class="tq-opts">
      ${open ? `<button class="choice tq-opt" data-o="yes"><span class="ch-text" data-morse="${code}">${code}</span></button>` : `<button class="btn choice locked" disabled aria-label="Locked choice"><span class="k">${LOCK_SVG}</span><span class="lockbar">Not enough knowledge</span></button>`}
      <button class="choice tq-opt" data-o="no">${esc(VEL_MORSE_NO)}</button></div></div>`;
    $$('.tq-opt', box).forEach(x => x.onclick = () => morseQuizAnswer(x.dataset.o === 'yes'));
    const bar = $('.tq-bar i', box);
    const tick = () => { if (!S.tq || S.tq.kind !== 'morse' || !box.isConnected) return;
      const left = Math.max(0, S.tq.until - Date.now()); bar.style.width = (left / (TQ_SECS * 1000) * 100) + '%'; bar.classList.toggle('hot', left < 10000);
      if (left <= 0) { SFX.buzz(); toast('Time\'s up', 'An answer was picked at random.'); morseQuizAnswer(S.flags.vel_morse_read ? Math.random() < .5 : false); return; }
      requestAnimationFrame(tick); };
    requestAnimationFrame(tick); });
}
function morseQuizAnswer(yes) {
  const T = S.tq; if (!T || T.kind !== 'morse') return; S.tq = null;
  liveViews('vel').forEach(v => { const box = $('.chat-choices', v.root); if (box) box.innerHTML = ''; });
  const m = { who: 'me', text: yes ? toMorse(VEL_MORSE_REPLY) : VEL_MORSE_NO, t: clockStr() }; if (yes) m.en = VEL_MORSE_REPLY;
  S.logs.vel.push(m); appendMsg('vel', m);
  if (yes) { giveKeys('vel', 5); S.flags.vel_morse_right = true; } else SFX.buzz();
  save();
  const d = DD.night[yes ? 'vel_morse_yes' : 'vel_morse_no'];
  if (d) runDialogue(seq('vel', 'vel', playSteps(d.steps, { g: 'vel' }), 'NONE'));
}

/* ---------------- Snap.exe (Vel's layer-1 gift, v140) ----------------
   An ordinary selfie/photo editor. Boss gave it to Vel for "more selfies, fashion queen"; Vel only uses its
   Night vision filter. Prim's puzzle: she sends a photo taken in the dark (lastnight.jpg). Night vision shows a
   handwritten music staff, which opens the right answer in her chat (flag:prim_photo_seen). */
const SNAP = { sel: 'selfie', filter: 'none' };
const SNAP_FILTERS = [['none', 'Original'], ['glow', 'Y2K glow'], ['sparkle', 'Sparkle'], ['mono', 'Mono'], ['nv', 'Night vision']];
function snapPhotos() {
  const L = [{ id: 'selfie', name: 'selfie_01.jpg' }, { id: 'room', name: 'vel_room_dark.jpg' }];
  if ((S.snaps || []).includes('prim') || S.flags.chamber) L.push({ id: 'prim', name: 'lastnight.jpg' });
  return L;
}
function snapSource(id, cb) {   // draws a photo at 240×180 into a canvas
  const c = document.createElement('canvas'); c.width = 240; c.height = 180; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  if (id === 'selfie') {
    const g = x.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, '#ffd6ea'); g.addColorStop(1, '#c9b6ff'); x.fillStyle = g; x.fillRect(0, 0, 240, 180);
    for (let i = 0; i < 18; i++) { x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect((i * 53) % 240, (i * 37) % 180, 3, 3); }
    const im = new Image(); im.onload = () => { x.drawImage(im, 60, 30, 120, 120); cb(c); }; im.onerror = () => cb(c);
    im.src = (S.player && S.player.avatar) || ''; if (!im.src) cb(c); return;
  }
  const dark = (draw, k) => { draw(x); const d = x.getImageData(0, 0, 240, 180), p = d.data; for (let i = 0; i < p.length; i += 4) { const n = Math.random() * 6; p[i] = p[i] * k + n; p[i + 1] = p[i + 1] * k + n; p[i + 2] = p[i + 2] * k + n; } x.putImageData(d, 0, 0); };
  if (id === 'room') dark(x => {   // Vel's room at night: bed, window, and a camo poster
    x.fillStyle = '#c8b8a8'; x.fillRect(0, 0, 240, 180); x.fillStyle = '#9a8a78'; x.fillRect(0, 130, 240, 50);
    x.fillStyle = '#7fa0c8'; x.fillRect(150, 26, 60, 50); x.fillStyle = '#c8b8a8'; x.fillRect(178, 26, 4, 50); x.fillRect(150, 49, 60, 4);
    x.fillStyle = '#5b6b3a'; x.fillRect(30, 24, 70, 92); [[36, 30, 22, 16, '#7a8a4a'], [62, 50, 30, 20, '#3e4a28'], [40, 80, 26, 18, '#8a7a50'], [70, 92, 22, 14, '#3e4a28']].forEach(([a, b, w, h, cl]) => { x.fillStyle = cl; x.fillRect(a, b, w, h); });
    x.fillStyle = '#ff8ad8'; x.fillRect(118, 112, 110, 32); x.fillStyle = '#ffd6ea'; x.fillRect(118, 104, 30, 12); x.fillStyle = '#4a3a2a'; x.fillRect(20, 140, 18, 10); x.fillRect(42, 140, 18, 10);   // bed, pillow, boots
  }, .07);
  if (id === 'prim') dark(x => {   // a sheet of paper with a hand-written music staff
    x.fillStyle = '#4a3f38'; x.fillRect(0, 0, 240, 180); x.save(); x.translate(120, 92); x.rotate(-.06); x.translate(-120, -92);
    x.fillStyle = '#f4efe2'; x.fillRect(28, 18, 184, 148); x.fillStyle = '#2a2430';
    for (let row = 0; row < 3; row++) { const y0 = 40 + row * 42; for (let l = 0; l < 5; l++) x.fillRect(40, y0 + l * 5, 160, 1);
      x.font = 'bold 26px serif'; x.fillText('𝄞', 40, y0 + 22);
      for (let n = 0; n < 7; n++) { const nx = 70 + n * 18, ny = y0 + ((n * 3 + row * 2) % 7) * 2.5; x.beginPath(); x.ellipse(nx, ny + 2, 3.2, 2.4, -.4, 0, 7); x.fill(); x.fillRect(nx + 2.5, ny - 12, 1, 14); } }
    x.font = 'italic 10px serif'; x.fillText('for the doctor ♡  — p.', 112, 160); x.restore();
  }, .06);
  cb(c);
}
function snapFilter(c, f) {
  const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), p = d.data, W = c.width;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i], g = p[i + 1], b = p[i + 2], L = r * .3 + g * .59 + b * .11, px = (i / 4) % W, py = (i / 4 / W) | 0;
    if (f === 'mono') { p[i] = p[i + 1] = p[i + 2] = L; }
    else if (f === 'glow') { p[i] = Math.min(255, r * 1.1 + 30); p[i + 1] = Math.min(255, g * .92 + 10); p[i + 2] = Math.min(255, b * 1.15 + 40); }
    else if (f === 'nv') {   // night vision: lift the shadows a lot, paint it green, add grain and scanlines
      const v = Math.min(255, L * 9 + 12 + Math.random() * 26) * (py % 3 ? 1 : .82), dx = px / W - .5, dy = py / c.height - .5, vig = Math.max(.25, 1 - (dx * dx + dy * dy) * 1.8);
      p[i] = v * .22 * vig; p[i + 1] = v * vig; p[i + 2] = v * .3 * vig;
    }
  }
  x.putImageData(d, 0, 0);
  if (f === 'sparkle') { x.fillStyle = '#fff'; for (let k = 0; k < 26; k++) { const a = (k * 97) % W, b = (k * 61) % c.height; x.fillRect(a, b - 2, 1, 5); x.fillRect(a - 2, b, 5, 1); } }
  if (f === 'nv') { x.fillStyle = '#b8ffb0'; x.font = '9px monospace'; x.fillText('NV  ●REC', 8, 14); }
}
function openSnap(sel) {
  S.used = S.used || {}; S.used['Snap.exe'] = true; if (sel) { SNAP.sel = sel; SNAP.filter = 'none'; }
  openWin('snap', { title: 'Snap.exe', icon: 'cam', w: 560, h: 440, x: 180, y: 40, render: (b, rec) => {
    const draw = () => {
      const P = snapPhotos(); if (!P.some(p => p.id === SNAP.sel)) SNAP.sel = P[0].id;
      b.innerHTML = `<div class="snap"><aside class="snap-roll sunk">${P.map(p => `<button class="snap-th${p.id === SNAP.sel ? ' on' : ''}" data-p="${p.id}"><canvas width="60" height="45"></canvas><span class="no-tr">${esc(p.name)}</span></button>`).join('')}</aside>
        <div class="snap-main"><div class="snap-view"><canvas id="snap-cv" width="240" height="180"></canvas></div>
        <div class="snap-fx">${SNAP_FILTERS.map(([k, l]) => `<button class="btn${k === SNAP.filter ? ' primary' : ''}" data-f="${k}">${esc(l)}</button>`).join('')}</div>
        <small class="snap-tip">${TL('selfie mode · filters · share (coming soon)', 'chế độ selfie · bộ lọc · chia sẻ (sắp có)')}</small></div></div>`;
      $$('.snap-th', b).forEach(t => snapSource(t.dataset.p, c => t.querySelector('canvas').getContext('2d').drawImage(c, 0, 0, 60, 45)));
      snapSource(SNAP.sel, c => { snapFilter(c, SNAP.filter); const cv = $('#snap-cv', b); if (cv) cv.getContext('2d').drawImage(c, 0, 0); });
      if (SNAP.sel === 'prim' && SNAP.filter === 'nv' && (S.snaps || []).includes('prim')) primSnapSeen();
      $$('[data-p]', b).forEach(t => t.onclick = () => { SFX.click(); SNAP.sel = t.dataset.p; draw(); });
      $$('[data-f]', b).forEach(t => t.onclick = () => { SFX.click(); SNAP.filter = t.dataset.f; draw(); });
    };
    draw();
  } });
}

/* ---------------- wallpapers (Boss's pack, v140) ----------------
   0 is DIVE OS's own. 1-4 are generic patterns (vaporwave, Y2K). 5 is a white hospital corridor ending in a door,
   with a 4-digit number above it: the password of personal_log.txt in the Recycle Bin (S.binPass, per playthrough). */
const WALLS = [
  ['DIVE OS', null],
  ['Sunset grid', x => { const W = 1280, H = 720, g = x.createLinearGradient(0, 0, 0, H * .6); g.addColorStop(0, '#2b1055'); g.addColorStop(1, '#ff6ec7'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = '#ffd86e'; x.beginPath(); x.arc(W / 2, H * .55, 150, Math.PI, 0); x.fill(); x.fillStyle = '#2b1055'; for (let i = 0; i < 7; i++) x.fillRect(W / 2 - 160, H * .55 - 20 - i * 18, 320, 4 + i);
    x.fillStyle = '#1a0838'; x.fillRect(0, H * .55, W, H * .45); x.strokeStyle = '#ff6ec7'; x.lineWidth = 2;
    for (let i = 0; i < 14; i++) { const y = H * .55 + Math.pow(i / 13, 2) * H * .45; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
    for (let i = -16; i <= 16; i++) { x.beginPath(); x.moveTo(W / 2 + i * 16, H * .55); x.lineTo(W / 2 + i * 140, H); x.stroke(); } }],
  ['Chrome bubbles', x => { const W = 1280, H = 720, g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#8ff4ff'); g.addColorStop(1, '#b693ef'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { const cx = (i * 211) % W, cy = (i * 137) % H, r = 20 + (i * 37) % 70, rg = x.createRadialGradient(cx - r * .3, cy - r * .3, 2, cx, cy, r); rg.addColorStop(0, '#fff'); rg.addColorStop(.4, 'rgba(255,255,255,.5)'); rg.addColorStop(1, 'rgba(160,140,255,.15)'); x.fillStyle = rg; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
    x.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const a = (i * 173) % W, b = (i * 89) % H; x.fillRect(a, b - 6, 2, 14); x.fillRect(a - 6, b, 14, 2); } }],
  ['Heart checker', x => { const W = 1280, H = 720; for (let i = 0; i < W / 40; i++) for (let j = 0; j < H / 40; j++) { x.fillStyle = (i + j) % 2 ? '#ffd6ea' : '#e6dcff'; x.fillRect(i * 40, j * 40, 40, 40); }
    x.fillStyle = '#ff8ac8'; for (let i = 0; i < W / 80; i++) for (let j = 0; j < H / 80; j++) { const a = i * 80 + 40, b = j * 80 + 40; x.beginPath(); x.arc(a - 5, b - 3, 6, 0, 7); x.arc(a + 5, b - 3, 6, 0, 7); x.moveTo(a - 11, b); x.lineTo(a, b + 12); x.lineTo(a + 11, b); x.fill(); } }],
  ['Pastel sky', x => { const W = 1280, H = 720, g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#a8c8ff'); g.addColorStop(.6, '#ffd0ec'); g.addColorStop(1, '#fff0c8'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,.85)'; [[200, 200], [620, 140], [1000, 260], [400, 420], [880, 480]].forEach(([a, b]) => { [0, 40, 80, 30, 60].forEach((o, k) => { x.beginPath(); x.arc(a + o, b + (k % 2 ? -18 : 0), 46 - k * 3, 0, 7); x.fill(); }); }); }],
  ['The hall', x => { const W = 1280, H = 720; x.fillStyle = '#f4f4f2'; x.fillRect(0, 0, W, H);
    const vx = W / 2, vy = H * .46, dw = 150, dh = 260;   // one-point perspective: walls, floor tiles, ceiling lights
    x.fillStyle = '#e6e7e4'; x.beginPath(); x.moveTo(0, 0); x.lineTo(vx - dw, vy - dh / 2 - 30); x.lineTo(vx - dw, vy + dh / 2 + 30); x.lineTo(0, H); x.fill();
    x.beginPath(); x.moveTo(W, 0); x.lineTo(vx + dw, vy - dh / 2 - 30); x.lineTo(vx + dw, vy + dh / 2 + 30); x.lineTo(W, H); x.fill();
    x.fillStyle = '#dcdcd6'; x.beginPath(); x.moveTo(0, H); x.lineTo(vx - dw, vy + dh / 2 + 30); x.lineTo(vx + dw, vy + dh / 2 + 30); x.lineTo(W, H); x.fill();
    x.strokeStyle = '#c9cac4'; x.lineWidth = 2; for (let i = -6; i <= 6; i++) { x.beginPath(); x.moveTo(vx + i * 25, vy + dh / 2 + 30); x.lineTo(vx + i * 220, H); x.stroke(); }
    x.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { const t = i / 4, w = 260 * (1 - t) + 40, y = 30 + t * (vy - dh / 2 - 60); x.fillRect(vx - w / 2, y, w, 10 * (1 - t) + 3); }
    x.fillStyle = '#d8d9d4'; x.fillRect(vx - dw, vy - dh / 2 - 30, dw * 2, dh + 60);
    x.fillStyle = '#eef0ee'; x.fillRect(vx - 62, vy - dh / 2 + 20, 124, dh - 10); x.strokeStyle = '#b8bab4'; x.lineWidth = 3; x.strokeRect(vx - 62, vy - dh / 2 + 20, 124, dh - 10);
    x.fillStyle = '#c4d8e0'; x.fillRect(vx - 22, vy - dh / 2 + 44, 44, 60); x.fillStyle = '#9aa09a'; x.fillRect(vx + 38, vy + 20, 14, 5);   // window, handle
    x.fillStyle = '#ffffff'; x.fillRect(vx - 46, vy - dh / 2 - 14, 92, 26); x.strokeStyle = '#9aa09a'; x.lineWidth = 2; x.strokeRect(vx - 46, vy - dh / 2 - 14, 92, 26);
    x.fillStyle = '#3a3d40'; x.font = 'bold 20px monospace'; x.textAlign = 'center'; x.fillText(binPass(), vx, vy - dh / 2 + 6); x.textAlign = 'left'; }],
];
const WALL_CACHE = {};
function wallURL(i) {
  const k = i === 5 ? i + ':' + binPass() : i; if (WALL_CACHE[k]) return WALL_CACHE[k];
  const c = document.createElement('canvas'); c.width = 1280; c.height = 720; WALLS[i][1](c.getContext('2d')); return WALL_CACHE[k] = c.toDataURL('image/png');
}
function applyWall() {
  const dk = $('#desktop'); if (!dk) return;
  const i = S.flags && S.flags.wallpapers ? (S.wall || 0) : 0;
  if (i > 0 && WALLS[i]) { dk.style.backgroundImage = `url(${wallURL(i)})`; dk.style.backgroundSize = 'cover'; dk.style.backgroundPosition = 'center'; dk.classList.add('walled'); }
  else { dk.style.backgroundImage = ''; dk.style.backgroundSize = ''; dk.style.backgroundPosition = ''; dk.classList.remove('walled'); }
}

/* ---------------- Designer kit ▸ Secrets (v140): try every new path from the Test chamber ---------------- */
function kitSecrets(el) {
  const j = S.jt || (S.jt = { warm: 0, cold: 0, missed: 0 });
  const st = () => `journal: ${j.warm} warm · ${j.cold} cold · ${j.missed} missed nights → ${jtAllWarm() ? 'ALL WARM' : jtAllCold() ? 'ALL COLD' : 'mixed'} · log read: ${S.flags.log_read ? 'yes' : 'no'} · Prim's answer: ${S.flags.prim_truth_yes ? 'keep living' : S.flags.prim_truth_no ? 'what are you talking about' : '—'} · wallpapers: ${S.flags.wallpapers ? 'unlocked' : 'locked'} · log password: ${binPass()}`;
  el.innerHTML = `<p class="kit-p">New in v140. Each button runs one piece on its own; the chat ones play in Yappy.</p>
    <div class="kit-row"><b>Journal tone</b><button class="btn" data-x="warm">Set: all warm, no missed night</button><button class="btn" data-x="cold">Set: all cold, no missed night</button><button class="btn" data-x="mixed">Set: mixed</button></div>
    <div class="kit-row"><b>Boss</b><button class="btn" data-x="bossq">▶ Boss: "the outside world" question</button><button class="btn" data-x="walls">Unlock wallpapers + open Settings</button></div>
    <div class="kit-row"><b>Prim</b><button class="btn" data-x="snap">▶ Prim's dark photo (Snap.exe)</button><button class="btn" data-x="last">▶ Prim's last night (uses the tone above)</button><button class="btn" data-x="lastlog">▶ Prim's last night, log already read</button><button class="btn" data-x="unerase">Bring Prim back</button></div>
    <div class="kit-row"><b>Bin</b><button class="btn" data-x="bin">Recycle Bin on + open it</button><button class="btn" data-x="relog">Lock the log again</button></div>
    <div class="kit-row"><b>Ending</b><button class="btn" data-x="desk">▶ Last desktop (no letter)</button><button class="btn primary" data-x="letter">▶ Last desktop with Prim's letter</button></div>
    <p class="kit-p" id="sx-st">${esc(st())}</p>`;
  const yap = ch => { openYap(ch); setViewCh('yap', ch); };
  const run = (ch, steps) => { if (S.active) { toast('Test chamber', 'Finish the conversation that is running first.'); return; } yap(ch); runDialogue(seq(ch, ch, steps, 'NONE')); };
  const night = id => playSteps(DD.night[id].steps, { g: 'prim' });
  const X = {
    warm: () => Object.assign(j, { warm: 12, cold: 0, missed: 0 }), cold: () => Object.assign(j, { warm: 0, cold: 12, missed: 0 }), mixed: () => Object.assign(j, { warm: 6, cold: 6, missed: 1 }),
    bossq: () => run('boss', bossNewsSteps(true)), walls: () => { S.flags.wallpapers = true; openSettings(); },
    snap: () => { delete S.flags.prim_photo_seen; run('prim', night('prim_snap')); },
    last: () => { delete S.flags.log_read; delete S.flags.prim_truth_yes; delete S.flags.prim_truth_no; run('prim', jtAllCold() ? night('prim_reckoning').slice(0, -1).concat(night('prim_reckoning_cold')) : night('prim_reckoning')); },
    lastlog: () => { S.flags.log_read = true; delete S.flags.prim_truth_yes; delete S.flags.prim_truth_no; run('prim', night('prim_reckoning')); },
    unerase: () => { delete S.flags.prim_erased; refresh(); },
    bin: () => { S.desk = S.desk || { hide: [], bin: false }; S.desk.bin = true; renderIcons(); openBin(); }, relog: () => { delete S.flags.log_read; closeWin('log'); },
    desk: () => finalDesk({ preview: true, letter: false }), letter: () => finalDesk({ preview: true, letter: true }),
  };
  $$('[data-x]', el).forEach(x => x.onclick = () => { SFX.click(); X[x.dataset.x](); const p = $('#sx-st', el); if (p) p.textContent = st(); });
}
