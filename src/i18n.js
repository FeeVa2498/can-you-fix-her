/* =========================================================
   LANGUAGE · English / Tiếng Việt
   - LANG is saved in this browser (cyfh_lang). null = not chosen yet: a picker shows on launch.
   - UI text: the "ui" sheet in data/dialogue.xlsx (en → vi). Every text node, title, placeholder and
     aria-label on the page is looked up there (exact match, trimmed), plus UI_RX for text with numbers
     or names in it. Text the table doesn't know stays English (and is listed in UI_MISS, see ?langcheck).
   - Dialogue: each dialogue sheet has a text_vi column; empty = the English line plays.
   - Code-only text (mails, Boss's map voice, system lines) uses TL(en, vi).
   - DotGothic16 and Pixelify Sans have no Vietnamese letters, so in Vietnamese both names point at
     Handjet (SIL OFL, vendor/fonts), packed into the page.
   ========================================================= */
const DEMO = __DEMO__;
const CHAMBER_BUILD = __CHAMBER__;
const SURGERY = __SURGERY__;   // surgery.html: the louder session prototype with Prim (src/surgery.js)   // chamber.html: opens straight into the Test chamber
const LANG_KEY = 'cyfh_lang';
let LANG = (() => { try { const v = localStorage.getItem(LANG_KEY); return v === 'vi' || v === 'en' ? v : null; } catch (e) { return null; } })();
const isVI = () => LANG === 'vi';
const TL = (en, vi) => (LANG === 'vi' && vi != null && vi !== '') ? vi : en;

/* ---------------- how each girl calls you ----------------
   Prim says "doctor" from day one. The others say "doctor" too, until her first gate is open
   (layer 1 faced, you're in layer 2); then each has her own name for you. {doc} / {Doc} in any line. */
const DOC = { prim: ['doctor', 'bác sĩ'], trix: ['newbie', 'tân thủ'], paige: ['player', 'tay chơi'], vel: ['rookie', 'tân binh'] };
function docOf(g) {
  const own = g && DOC[g] && g !== 'prim' && S && S.g && S.g[g] && S.g[g].layer >= 1;
  const d = own ? DOC[g] : DOC.prim;
  return TL(d[0], d[1]);
}
const cap1 = s => s ? s[0].toUpperCase() + s.slice(1) : s;
function docVars(g) { const d = docOf(g); return { doc: d, Doc: cap1(d) }; }

/* ---------------- the UI table ---------------- */
const UI_VI = new Map();
const UI_MISS = new Set();
function uiLoad(text) {
  UI_VI.clear();
  csvObjects('ui', text || '').forEach(r => { const en = (r.en || '').replace(/\s+/g, ' ').trim(); if (en && r.vi) UI_VI.set(en, r.vi); });
}
// text with numbers / names inside (checked after the exact table)
const UI_RX = [
  [/^Day (\d+)$/, 'Ngày $1'],
  [/^Day (\d+) ([☀☾])$/, 'Ngày $1 $2'],
  [/^Day (\d+) of (\d+)$/, 'Ngày $1 / $2'],
  [/^stamina (\d+)%$/, 'thể lực $1%'],
  [/^Layer (\d)$/, 'Tầng $1'], [/^LAYER (\d)$/, 'TẦNG $1'], [/^Layer (\d) · (\d+)\/(\d+)$/, 'Tầng $1 · $2/$3'], [/^Layer (\d) · memory$/, 'Tầng $1 · ký ức'], [/^Layer (\d) · feeling$/, 'Tầng $1 · cảm xúc'], [/^Layer (\d) · self$/, 'Tầng $1 · bản thân'], [/^Layer (\d) · core$/, 'Tầng $1 · lõi'],
  [/^Layer (\d)$/, 'Tầng $1'], [/^Layer (\d) · (.+)$/, 'Tầng $1 · $2'],
  [/^keys · gate (\d+)$/, 'chìa · cổng $1'],
  [/^Memory (\d)·(\d+)$/, 'Ký ức $1·$2'],
  [/^Anomaly (\d)·(\d+)$/, 'Dị thường $1·$2'],
  [/^Return to (.+) ▶$/, 'Quay lại với $1 ▶'],
  [/^DIVE · (.+) ▸$/, 'DIVE · $1 ▸'],
  [/^locked · (\d+)\/(\d+) keys$/, 'đang khoá · $1/$2 chìa'],
  [/^gate (\d) open · layer (\d) faced$/, 'cổng $1 đã mở · đã vượt tầng $2'],
  [/^(\d+) min$/, '$1 phút'], [/^(\d+) mins?$/, '$1 phút'],
  [/^moves (\d+)$/, 'nước $1'], [/^moves: (\d+)$/, 'nước: $1'],
  [/^(\d+) undos? left$/, 'còn $1 lần undo'],
  [/^(.+) sent you a message\.$/, '$1 đã nhắn cho bạn.'],
  [/^New mail from (.+): (.+)$/, 'Thư mới từ $1: $2'],
  [/^(.+)'s profile was updated\.$/, 'Hồ sơ của $1 vừa được cập nhật.'],
  [/^(.+) is waiting for your reply\.$/, '$1 đang chờ bạn trả lời.'],
  [/^session_(\w+)\.tmp deleted\.$/, 'đã xoá session_$1.tmp.'],
  [/^Solution ×(\d+)$/, 'Lời giải ×$1'], [/^✦ Solution ×(\d+)$/, '✦ Lời giải ×$1'],
  [/^(\d+)\/(\d+) known$/, 'biết $1/$2'],
  [/^patient file · (\d+)\/(\d+) known$/, 'hồ sơ bệnh nhân · biết $1/$2'],
  [/^“(.+)”$/, '“$1”'],                                   // Boss's voice on the map
  [/^Type (\d+)$/, 'Kiểu $1'],
  [/^(\d+) new$/, '$1 mới'],
  [/^(.+) is typing$/, '$1 đang gõ'],
  [/^session_(\w+)\.tmp will be deleted in (\d)…$/, 'session_$1.tmp sẽ bị xoá sau $2…'],
  [/^\*\*\* session_(\w+)\.tmp created · (\w+) connected \*\*\*$/, '*** đã tạo session_$1.tmp · đã kết nối $2 ***'],
  [/^REGION · (\w+) · L(\d)$/, 'VÙNG · $1 · T$2'],
  [/^(memory|feeling|self) · (\d+)\/(\d+)$/, '$1 · $2/$3'],
  [/^Room (\d) · (\w+)$/, 'Phòng $1 · $2'],
  [/^Brain scan of (\w+)$/, 'Ảnh quét não của $1'],
  [/^SUBJECT · (\w+)$/, 'ĐỐI TƯỢNG · $1'],
  [/^session_(\w+)\.tmp · temporary · deletes when the session ends$/, 'session_$1.tmp · tạm thời · tự xoá khi hết phiên'],
  [/^\+(\d+) of (.+)'s keys \(layer (\d)\)$/, '+$1 chìa của $2 (tầng $3)'],
  [/^Undo · (\d+) left today$/, 'Undo · còn $1 lần hôm nay'], [/^Undo · (\d+) left today · \+(\d+) min back$/, 'Undo · còn $1 lần hôm nay · +$2 phút'],
  [/^Use 1 of (\d+)\? Click again$/, 'Dùng 1 trong $1? Bấm lần nữa'],
  [/^move (\d+)\/(\d+)$/, 'bước $1/$2'],
  [/^⌛ free reset · (\d+) left in this memory$/, '⌛ chơi lại miễn phí · còn $1 lần ở ký ức này'],
  [/^locked · (\d+)\/(\d+) memories$/, 'đang khoá · $1/$2 ký ức'],
  [/^([A-Z][a-z]+) · (.+)$/, '$1 · $2'],                 // "Prim · ready"
];
function trUI(s) {
  if (LANG !== 'vi' || !s) return s;
  const t = s.replace(/\s+/g, ' ').trim(); if (!t || !/[A-Za-z]/.test(t)) return s;
  let v = UI_VI.get(t);
  if (v == null) for (const [rx, rep] of UI_RX) if (rx.test(t)) { v = t.replace(rx, (...m) => rep.replace(/\$(\d)/g, (_, k) => trUI(m[+k]) )); break; }
  if (v == null) { UI_MISS.add(t); return s; }
  const lead = /^\s*/.exec(s)[0], tail = /\s*$/.exec(s)[0];
  return lead + v + tail;
}

/* ---------------- translating the page as it is drawn ---------------- */
const TR_ATTRS = ['title', 'placeholder', 'aria-label'];
const TR_SKIP = 'script,style,textarea,.no-tr,.bub .tx,.morse-en,.mail-view .body,.postcard,.pc-m,.su-prev .nm';
function trText(n) {
  const p = n.parentElement; if (!p || p.closest(TR_SKIP)) return;
  if (n.__vi != null && n.data === n.__vi) return;           // already ours
  const en = n.data; if (LANG !== 'vi') return;
  const vi = trUI(en); if (vi === en) return;
  n.__en = en; n.__vi = vi; n.data = vi;
}
function trAttrs(el) {
  if (!el.getAttribute || el.closest(TR_SKIP)) return;
  TR_ATTRS.forEach(a => {
    const v = el.getAttribute(a); if (!v) return;
    const st = el.__trA || (el.__trA = {});
    if (st[a] && st[a].vi === v) return;
    if (LANG !== 'vi') return;
    const vi = trUI(v); if (vi === v) return;
    st[a] = { en: v, vi }; el.setAttribute(a, vi);
  });
}
function trTree(root) {
  if (!root) return;
  if (root.nodeType === 3) { trText(root); return; }
  if (root.nodeType !== 1) return;
  trAttrs(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n; while ((n = w.nextNode())) { if (n.nodeType === 3) trText(n); else trAttrs(n); }
}
// back to English: every node we changed gets its own text back
function untrTree(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n; while ((n = w.nextNode())) {
    if (n.nodeType === 3) { if (n.__vi != null && n.data === n.__vi) n.data = n.__en; n.__vi = n.__en = null; }
    else if (n.__trA) { Object.entries(n.__trA).forEach(([a, o]) => { if (n.getAttribute(a) === o.vi) n.setAttribute(a, o.en); }); n.__trA = null; }
  }
}
let TR_OBS = null;
function trStart() {
  if (TR_OBS) return;
  TR_OBS = new MutationObserver(ms => {
    if (LANG !== 'vi') return;
    for (const m of ms) {
      if (m.type === 'childList') m.addedNodes.forEach(trTree);
      else if (m.type === 'characterData') trText(m.target);
      else if (m.type === 'attributes') trAttrs(m.target);
    }
  });
  TR_OBS.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: TR_ATTRS });
  trTree(document.body);
}

/* ---------------- Vietnamese fonts ---------------- */
const VI_FONTS = __VI_FONTS__;   // { 'latin-400': base64, ... } Handjet, SIL OFL 1.1
const VI_RANGE = {
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  'latin-ext': 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF',
  vietnamese: 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB',
};
function viFontCSS() {
  const face = (fam, w, file, adj) => Object.keys(VI_RANGE).map(s => VI_FONTS[`${s}-${file}`] ? `@font-face{font-family:'${fam}';font-style:normal;font-weight:${w};font-display:swap;size-adjust:${adj}%;src:url(data:font/woff2;base64,${VI_FONTS[`${s}-${file}`]}) format('woff2');unicode-range:${VI_RANGE[s]}}` : '').join('');
  return face('DotGothic16', 400, 400, 118) + face('Pixelify Sans', 400, 600, 112) + face('Pixelify Sans', 500, 600, 112) + face('Pixelify Sans', 700, 600, 112) + face('Caveat', 600, 400, 118)
    + 'html[lang=vi] .tt,html[lang=vi] .logo{letter-spacing:.02em}';
}
function applyLangFonts() {
  document.documentElement.lang = LANG === 'vi' ? 'vi' : 'en';
  let st = document.getElementById('vi-fonts');
  if (LANG === 'vi') { if (!st) { st = document.createElement('style'); st.id = 'vi-fonts'; st.textContent = viFontCSS(); document.head.appendChild(st); } }
  else if (st) st.remove();
}

/* ---------------- switching ---------------- */
function setLang(l, opts = {}) {
  if (l !== 'vi' && l !== 'en') return;
  const was = LANG; LANG = l;
  try { localStorage.setItem(LANG_KEY, l); } catch (e) { }
  applyLangFonts();
  if (was === 'vi' && l === 'en') untrTree(document.body);
  trStart(); if (l === 'vi') trTree(document.body);
  if (opts.quiet) return;
  if (typeof DD_TEXTS !== 'undefined' && DD_TEXTS) { const src = DD.source; DD = compileData(DD_TEXTS); DD.source = src; }   // the next lines she says come in the new language
  if (typeof refresh === 'function' && S) { try { refresh(); } catch (e) { } }
}

/* ---------------- the picker on launch ---------------- */
function langPicker() {
  return new Promise(res => {
    const el = document.createElement('div'); el.id = 'langpick'; el.className = 'no-tr';
    el.innerHTML = `<div class="lp-box" role="dialog" aria-label="Language / Ngôn ngữ"><button class="btn" data-l="en">English</button><button class="btn" data-l="vi">Tiếng Việt</button></div>`;
    document.body.appendChild(el); if (typeof winPop === 'function') winPop(el.querySelector('.lp-box'));
    el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { try { auInit(); SFX.click(); } catch (e) { } setLang(b.dataset.l, { quiet: true }); el.classList.add('out'); setTimeout(() => { el.remove(); res(b.dataset.l); }, REDUCED ? 0 : 280); });
    el.querySelector('[data-l]').focus();
  });
}

/* ---------------- Start ▸ Settings ---------------- */
function openSettings() {
  openWin('settings', {
    title: 'Settings', icon: 'drive', w: 440, h: 520, x: 240, y: 30, render: (b, rec) => {
      const draw = () => {
        const crt = !document.body.classList.contains('nocrt'), D = S.desk || (S.desk = { hide: [], bin: false });
        const apps = typeof deskInstalled === 'function' ? deskInstalled() : [];
        b.innerHTML = `<div class="set-win">
          <fieldset class="sunk"><legend>Language</legend>
            <div class="lang-row no-tr"><button class="btn${LANG !== 'vi' ? ' primary' : ''}" data-l="en" aria-pressed="${LANG !== 'vi'}">English</button><button class="btn${LANG === 'vi' ? ' primary' : ''}" data-l="vi" aria-pressed="${LANG === 'vi'}">Tiếng Việt</button></div>
            <p class="hint">New lines come in the new language. What's already on screen stays as it is.</p></fieldset>
          <fieldset class="sunk"><legend>Sound</legend><label><input type="checkbox" id="st-snd" ${AU.on ? 'checked' : ''}> Sound on</label></fieldset>
          <fieldset class="sunk"><legend>Display</legend><label><input type="checkbox" id="st-crt" ${crt ? 'checked' : ''}> CRT scanlines</label><label><input type="checkbox" id="st-rm" ${REDUCED ? 'checked' : ''}> Reduce motion <small>(reload)</small></label></fieldset>
          ${S.flags && S.flags.wallpapers ? `<fieldset class="sunk"><legend>Wallpaper</legend><div class="st-walls">${WALLS.map(([n], i) => `<button class="st-wall${(S.wall || 0) === i ? ' on' : ''}" data-w="${i}" title="${esc(n)}">${i ? `<img src="${wallURL(i)}" alt="">` : '<span class="st-w0">DIVE OS</span>'}</button>`).join('')}</div></fieldset>` : ''}
          <fieldset class="sunk"><legend>Desktop apps</legend><p class="hint">Ticked apps sit on the desktop. Every installed app is in the Start menu.</p>
            <div class="st-apps">${apps.map(d => `<label><input type="checkbox" data-a="${d[0]}" ${D.hide.includes(d[0]) ? '' : 'checked'}> ${icon(d[2])}<span class="no-tr">${esc(d[1])}</span></label>`).join('')}
              <label><input type="checkbox" id="st-bin" ${D.bin ? 'checked' : ''}> ${icon('trash')}<span>Recycle Bin</span></label></div></fieldset></div>`;
        b.querySelectorAll('[data-l]').forEach(x => x.onclick = () => { SFX.click(); setLang(x.dataset.l); draw(); });
        b.querySelector('#st-snd').onchange = e => { if (e.target.checked !== AU.on) $('#soundbtn').click(); };
        b.querySelector('#st-rm').onchange = e => { try { localStorage.setItem('cyfh_rm', e.target.checked ? '1' : '0'); } catch (er) { } toast('Settings', TL('Reload the page to apply.', 'Tải lại trang để áp dụng.')); };
        b.querySelector('#st-crt').onchange = e => { document.body.classList.toggle('nocrt', !e.target.checked); try { localStorage.setItem('cyfh_crt', e.target.checked ? '1' : '0'); } catch (er) { } };
        b.querySelectorAll('[data-w]').forEach(x => x.onclick = () => { SFX.click(); S.wall = +x.dataset.w; save(); applyWall(); draw(); });
        b.querySelectorAll('[data-a]').forEach(x => x.onchange = () => { const k = x.dataset.a; D.hide = D.hide.filter(h => h !== k); if (!x.checked) D.hide.push(k); save(); renderIcons(); });
        b.querySelector('#st-bin').onchange = e => { D.bin = e.target.checked; save(); renderIcons(); };
        if (isVI()) trTree(b);
      };
      addUpd(rec, () => {}); draw();
    }
  });
  focusWin('settings');
}
