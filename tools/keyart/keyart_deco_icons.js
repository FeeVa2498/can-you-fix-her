// props in the desktop-icon style (32×32 flat SVG, outlined with --line), rendered on a transparent page
const { chromium } = require('playwright'); const path = require('path'); const W = ms => new Promise(r => setTimeout(r, ms));
const I = {
  note8: '<rect x="17" y="4" width="3" height="18" fill="#fff"/><path d="M20 4q8 3 6 11q-1-6-6-6z" fill="#fff"/><ellipse cx="13" cy="23" rx="6" ry="4.5" fill="#fff" transform="rotate(-20 13 23)"/>',
  beam: '<rect x="9" y="5" width="16" height="4" fill="#fff"/><rect x="9" y="5" width="3" height="17" fill="#fff"/><rect x="22" y="5" width="3" height="15" fill="#fff"/><ellipse cx="7" cy="23" rx="5" ry="4" fill="#fff" transform="rotate(-20 7 23)"/><ellipse cx="20" cy="21" rx="5" ry="4" fill="#fff" transform="rotate(-20 20 21)"/>',
  quarter: '<rect x="17" y="4" width="3" height="19" fill="#fff"/><ellipse cx="13" cy="24" rx="6" ry="4.5" fill="#fff" transform="rotate(-20 13 24)"/>',
  sharp: '<rect x="10" y="4" width="3" height="24" fill="#fff"/><rect x="19" y="3" width="3" height="24" fill="#fff"/><path d="M5 12l22-4v4L5 16z" fill="#fff"/><path d="M5 21l22-4v4L5 25z" fill="#fff"/>',
  king: '<rect x="15" y="2" width="2" height="8" fill="#fff"/><rect x="12" y="4" width="8" height="2" fill="#fff"/><path d="M9 12h14l-3 10h-8z" fill="#fff"/><rect x="11" y="10" width="10" height="3" fill="#fff"/><rect x="8" y="22" width="16" height="3" fill="#fff"/><rect x="6" y="25" width="20" height="4" fill="#fff"/>',
  queen: '<circle cx="7" cy="8" r="2" fill="#fff"/><circle cx="16" cy="5" r="2" fill="#fff"/><circle cx="25" cy="8" r="2" fill="#fff"/><path d="M7 9l4 13h10l4-13-5 6-4-9-4 9z" fill="#fff"/><rect x="8" y="22" width="16" height="3" fill="#fff"/><rect x="6" y="25" width="20" height="4" fill="#fff"/>',
  knight: '<path d="M10 28V21q4-3 4-7l-6 2-2-3 7-8q6-1 9 4t1 16v3z" fill="#fff"/><rect x="11" y="9" width="2" height="2" fill="#6b4a9e"/><rect x="7" y="25" width="18" height="4" fill="#fff"/>',
  rook: '<rect x="8" y="4" width="4" height="5" fill="#fff"/><rect x="14" y="4" width="4" height="5" fill="#fff"/><rect x="20" y="4" width="4" height="5" fill="#fff"/><rect x="8" y="8" width="16" height="4" fill="#fff"/><rect x="10" y="12" width="12" height="11" fill="#fff"/><rect x="8" y="22" width="16" height="3" fill="#fff"/><rect x="6" y="25" width="20" height="4" fill="#fff"/>',
  pawn: '<circle cx="16" cy="10" r="5" fill="#fff"/><path d="M12 15h8l2 9H10z" fill="#fff"/><rect x="7" y="24" width="18" height="5" fill="#fff"/>',
  palette: '<path d="M16 4c8 0 13 5 13 11s-5 5-8 5-3 3-1 5-2 4-6 4C7 29 3 23 3 16S8 4 16 4z" fill="#f7e2c4"/><circle cx="10" cy="11" r="2.6" fill="#ff8cc6"/><circle cx="17" cy="9" r="2.6" fill="#8fdcf7"/><circle cx="23" cy="12" r="2.6" fill="#ffd86e"/><circle cx="9" cy="19" r="2.6" fill="#8fe0b0"/><circle cx="14" cy="24" r="2.6" fill="#b693ef"/><ellipse cx="21" cy="21" rx="2" ry="1.6" fill="#fff8ef"/>',
  brush: '<path d="M4 28l14-14 3 3-14 14z" fill="#b693ef"/><path d="M18 14l3 3 3-3-3-3z" fill="#d8c6f4"/><path d="M21 11l3 3 5-7-1-1z" fill="#ff8cc6"/>',
  pencil: '<path d="M6 26l16-16 4 4-16 16z" fill="#ffd86e"/><path d="M22 10l4 4 2-2-4-4z" fill="#ff8cc6"/><path d="M6 26l4 4-6 2z" fill="#f7e2c4"/><path d="M4 30l1-2 1 1z" fill="#4a2d6e"/>',
  pad: '<path d="M8 9h16q6 0 7 9t-4 9q-3 0-5-4H10q-2 4-5 4t-4-9 7-9z" fill="#d8c6f4"/><rect x="7" y="15" width="7" height="2" fill="#6b4a9e"/><rect x="9.5" y="12.5" width="2" height="7" fill="#6b4a9e"/><circle cx="21" cy="14" r="1.8" fill="#ff8cc6"/><circle cx="25" cy="17" r="1.8" fill="#8fdcf7"/><circle cx="21" cy="19" r="1.8" fill="#ffd86e"/><circle cx="17" cy="17" r="1.8" fill="#8fe0b0"/>',
};
const WISH = [['beam', 470, 95, 150, -8], ['note8', 185, 85, 130, 10], ['sharp', 565, 270, 110, 6], ['quarter', 130, 290, 120, -12], ['note8', 420, 10, 95, -6],
  ['king', 1335, 130, 150, -6], ['knight', 1755, 90, 140, 8], ['rook', 1795, 320, 125, -10], ['pawn', 1375, 410, 115, 12], ['queen', 1690, 10, 110, 0]];
const GIVEN = [['palette', 540, 730, 170, -10], ['brush', 115, 820, 150, 0], ['pencil', 585, 530, 120, -10], ['pad', 1280, 820, 170, -8]];
const PILLS = [['LIVE', '#eb2846', '#fff', 1270, 600, 6, ''], ['3.2K', '#ff8cc6', '#fff', 1280, 720, 5, '♥'], ['12.4K', '#b693ef', '#fff', 1640, 850, -4, '◉'], ['+1 sub', '#8fdcf7', '#4a2d6e', 1720, 940, 3, '']];
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + path.resolve(__dirname, '../../chamber.html') + ''); await W(2500);
  for (const layer of ['wish', 'given']) {
    await p.evaluate(({ I, items, pills, layer }) => {
      document.body.innerHTML = ''; document.body.style.background = 'transparent'; document.documentElement.style.background = 'transparent';
      const st = document.createElement('style'); st.textContent = '#crt,.crt{display:none!important}body::before,body::after,html::before,html::after{display:none!important}'; document.head.appendChild(st);
      const out = 'drop-shadow(3px 0 0 #6b4a9e) drop-shadow(-3px 0 0 #6b4a9e) drop-shadow(0 3px 0 #6b4a9e) drop-shadow(0 -3px 0 #6b4a9e) drop-shadow(6px 8px 0 rgba(60,20,110,.28))';
      items.forEach(([k, x, y, s, r]) => { const d = document.createElement('div'); d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${s}px;height:${s}px;transform:rotate(${r}deg);filter:${out}`;
        d.innerHTML = `<svg viewBox="0 0 32 32" width="${s}" height="${s}" shape-rendering="crispEdges">${I[k]}</svg>`; document.body.appendChild(d); });
      if (layer === 'given') pills.forEach(([t, bg, fg, x, y, r, ic]) => { const d = document.createElement('div'); d.textContent = (ic ? ic + ' ' : '') + t;
        d.style.cssText = `position:fixed;left:${x}px;top:${y}px;transform:rotate(${r}deg);background:${bg};color:${fg};border:4px solid #6b4a9e;border-radius:999px;padding:6px 22px;font:700 34px var(--display),sans-serif;letter-spacing:1px;box-shadow:6px 8px 0 rgba(60,20,110,.28)`; document.body.appendChild(d); });
    }, { I, items: layer === 'wish' ? WISH : GIVEN, pills: PILLS, layer });
    await W(400); await p.screenshot({ path: path.join(__dirname, `deco_${layer}.png`), omitBackground: true });
  }
  await b.close(); })();
