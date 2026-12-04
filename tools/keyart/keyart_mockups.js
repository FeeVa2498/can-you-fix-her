// three key-art mockups, built from the game's own art (Test chamber build)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const W = ms => new Promise(r => setTimeout(r, ms));
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../../chamber.html') + ''); await p.evaluate(() => localStorage.setItem('cyfh_lang', 'en')); await p.reload(); await W(3000);
  const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'logo.png')).toString('base64');
  // collect assets from the running game, then wipe the page down to a blank stage
  await p.evaluate(async (logo) => {
    Object.keys(WINS).forEach(k => closeWin(k)); if (typeof PIX !== 'undefined' && PIX.on) pixieOff();
    const dk = getComputedStyle(document.getElementById('desktop'));
    window.KA = { logo, bgImg: dk.backgroundImage, bgCol: dk.backgroundColor, bgSize: dk.backgroundSize, face: {}, body: { prim: ART.prim.body, trix: ART.trix.body } };
    PLAYABLE.forEach(g => KA.face[g] = portraitURL(g));
    document.body.innerHTML = '<div id="stage"></div>';
    const st = document.createElement('style'); st.textContent = `body{margin:0;overflow:hidden;background:#000}#stage{position:fixed;inset:0;overflow:hidden}#stage *{box-sizing:border-box}.px{image-rendering:pixelated}`; document.head.appendChild(st);
    window.load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
    window.desk = el => { el.style.backgroundImage = KA.bgImg; el.style.backgroundColor = KA.bgCol; el.style.backgroundSize = KA.bgSize; };
  }, logo);
  const shots = {
  // 1 · the screen seen from outside: a CRT in a dark room, the four girls smiling out of chat windows, your reflection on the glass
  monitor: async () => {
    const S = document.getElementById('stage'); S.innerHTML = '';
    S.style.background = 'radial-gradient(ellipse at 50% 42%, #3a1f5c 0%, #1a0f2e 45%, #0a0612 100%)';
    S.innerHTML = `<div style="position:absolute;left:50%;top:50px;transform:translateX(-50%);width:1240px;height:900px;border-radius:60px 60px 80px 80px;background:linear-gradient(180deg,#e8def5,#b9a7d6);box-shadow:0 0 140px 30px rgba(255,140,220,.35),inset 0 -20px 40px rgba(60,30,90,.4),0 40px 60px rgba(0,0,0,.6)">
        <div id="scr" style="position:absolute;left:70px;top:60px;right:70px;bottom:150px;border-radius:40px/30px;overflow:hidden;box-shadow:inset 0 0 60px rgba(0,0,0,.45)"></div>
        <div style="position:absolute;left:50%;bottom:40px;transform:translateX(-50%);display:flex;gap:18px;align-items:center"><i style="width:14px;height:14px;border-radius:50%;background:#7cf07c;box-shadow:0 0 12px #7cf07c"></i><b style="font:700 26px var(--display);color:#6a4ea0;letter-spacing:4px">DIVE</b></div></div>
      <div style="position:absolute;left:50%;bottom:-60px;transform:translateX(-50%);width:1500px;height:120px;border-radius:50%;background:radial-gradient(ellipse,rgba(255,120,220,.35),transparent 70%)"></div>`;
    const scr = document.getElementById('scr'); desk(scr);
    const G = [['prim', 'hi doctor. i waited for you.'], ['trix', "you're late. again."], ['paige', "you came back. didn't think you would."], ['vel', 'omg hiii doc 💅']];
    const pos = [[30, 24], [640, 18], [40, 440], [650, 430]];
    G.forEach(([g, t], i) => { const w = document.createElement('div'); w.className = 'win'; w.style.cssText = `position:absolute;left:${pos[i][0]}px;top:${pos[i][1]}px;width:400px;height:220px;z-index:5;transform:rotate(${[-2, 1.5, 1, -1.5][i]}deg)`;
      w.innerHTML = `<div class="titlebar"><span class="tt">Yappy Yappy · ${GIRLS[g].name}</span></div><div style="display:flex;gap:16px;align-items:center;padding:16px;height:calc(100% - 34px);background:#fff8fd"><img class="px" src="${KA.face[g]}" style="width:130px;height:130px;border:3px solid #6a4ea0;border-radius:14px;background:#ffe3f3"><div style="flex:1;background:#fff;border:2px solid #b9a7d6;border-radius:14px;padding:12px;font:17px var(--body,sans-serif);color:#3a2a5a">${t}</div></div>`; scr.appendChild(w); });
    const L = document.createElement('img'); L.src = KA.logo; L.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-3deg);width:700px;z-index:1000;filter:drop-shadow(0 10px 0 rgba(60,20,110,.35)) drop-shadow(0 0 30px #fff)'; scr.appendChild(L);
    // the glass: scanlines, a curved sheen, and the faint reflection of someone sitting in front of it
    const gl = document.createElement('div'); gl.style.cssText = 'position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.06) 0 2px,transparent 2px 4px),radial-gradient(ellipse at 30% 10%,rgba(255,255,255,.35),transparent 40%)'; scr.appendChild(gl);
    const me = document.createElement('div'); me.style.cssText = 'position:absolute;left:50%;bottom:-140px;transform:translateX(-50%);width:560px;height:600px;opacity:.38;z-index:1001;mix-blend-mode:multiply;background:radial-gradient(circle at 50% 32%,#1a0f2e 0 110px,transparent 112px),radial-gradient(ellipse at 50% 100%,#1a0f2e 0 250px,transparent 252px)'; scr.appendChild(me);
  },
  // 2 · the question as a system dialog: Yes / No, a huge cursor over Yes, and Prim behind, half her face already pixelating away
  dialog: async () => {
    const S = document.getElementById('stage'); S.innerHTML = ''; desk(S);
    const im = await load(KA.body.prim), c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(im, 0, 0);
    const hx = Math.round(im.width * .5), hy = 0, hw = im.width - hx, hh = Math.round(im.height * .32);   // her face's right half: coarse blocks and torn rows
    for (let yy = hy; yy < hy + hh; yy += 5) for (let xx = hx; xx < hx + hw; xx += 5) { const d = x.getImageData(xx + 2, yy + 2, 1, 1).data; if (d[3] > 20) { x.fillStyle = `rgba(${d[0]},${d[1]},${d[2]},1)`; x.fillRect(xx, yy, 5, 5); } }
    for (let k = 0; k < 7; k++) { const yy = hy + 4 + k * 7, sl = x.getImageData(0, yy, im.width, 2); x.putImageData(sl, (k % 2 ? 6 : -5), yy); }
    const P = document.createElement('img'); P.src = c.toDataURL(); P.className = 'px'; P.style.cssText = 'position:absolute;right:120px;bottom:-60px;height:1060px;filter:drop-shadow(10px 0 0 rgba(255,60,140,.45)) drop-shadow(-10px 0 0 rgba(80,220,255,.4)) drop-shadow(0 20px 40px rgba(60,20,110,.35))'; S.appendChild(P);
    const D = document.createElement('div'); D.className = 'win'; D.style.cssText = 'position:absolute;left:150px;top:230px;width:880px;transform:rotate(-2deg);box-shadow:12px 14px 0 rgba(60,20,110,.35)';
    D.innerHTML = `<div class="titlebar"><span class="tt">DIVE OS · Fix-it.exe</span></div><div style="padding:36px 40px 40px;background:#fff8fd;text-align:center">
      <img src="${KA.logo}" style="width:620px;display:block;margin:0 auto 22px;filter:drop-shadow(0 8px 0 rgba(60,20,110,.25))">
      <p style="font:20px var(--mono,monospace);color:#6a4ea0;margin:0 0 28px">This will permanently remove 3 anomalies from PRIM_01.</p>
      <div style="display:flex;gap:40px;justify-content:center"><button class="btn primary" style="font-size:30px;padding:14px 70px">Yes</button><button class="btn" style="font-size:30px;padding:14px 70px">No</button></div></div>`;
    S.appendChild(D);
    const cur = document.createElement('div'); cur.style.cssText = 'position:absolute;left:470px;top:780px;transform:rotate(-8deg)';
    cur.innerHTML = '<svg width="170" height="240" viewBox="0 0 17 24" shape-rendering="crispEdges"><path d="M1 1v19l5-5 3 7 3-1-3-7h7z" fill="#fff" stroke="#1b1030" stroke-width="1.2"/></svg>'; cur.style.filter = 'drop-shadow(8px 10px 0 rgba(27,16,48,.35))'; S.appendChild(cur);
  },
  // 3 · the roles and the people: four girls in a row, and behind each, a long shadow of who she really is
  roles: async () => {
    const S = document.getElementById('stage'); S.innerHTML = ''; desk(S);
    const dim = document.createElement('div'); dim.style.cssText = 'position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,.15),rgba(40,15,70,.35))'; S.appendChild(dim);
    const L = document.createElement('img'); L.src = KA.logo; L.style.cssText = 'position:absolute;left:50%;top:40px;transform:translateX(-50%) rotate(-2deg);width:640px;z-index:5;filter:drop-shadow(0 10px 0 rgba(60,20,110,.35)) drop-shadow(0 0 26px #fff)'; S.appendChild(L);
    const G = [['prim', 'body', '♫', 'illustrator?'], ['trix', 'body', '♚', 'streamer?'], ['paige', 'face', '⚄', 'fortune teller?'], ['vel', 'face', '✪', 'fashion queen?']];
    G.forEach(([g, kind, glyph, role], i) => {
      const cx = 280 + i * 455;
      const sh = document.createElement('div'); sh.textContent = glyph; sh.style.cssText = `position:absolute;left:${cx - 230}px;top:330px;width:460px;text-align:center;font:900 430px/1 serif;color:#1b1030;opacity:.5;transform:skewX(-14deg);filter:blur(1px)`; S.appendChild(sh);
      const im = document.createElement('img'); im.className = 'px'; im.src = kind === 'body' ? KA.body[g] : KA.face[g];
      im.style.cssText = kind === 'body' ? `position:absolute;left:${cx}px;bottom:-30px;height:700px;transform:translateX(-50%)${g === 'trix' ? ' scaleX(-1)' : ''};filter:drop-shadow(0 16px 20px rgba(30,10,50,.4))`
        : `position:absolute;left:${cx}px;bottom:130px;width:360px;height:360px;transform:translateX(-50%);border:6px solid #fff;border-radius:28px;background:#ffe3f3;box-shadow:0 16px 30px rgba(30,10,50,.4)`;
      S.appendChild(im);
      const tag = document.createElement('div'); tag.textContent = role; tag.style.cssText = `position:absolute;left:${cx}px;bottom:${kind === 'body' ? 60 : 70}px;transform:translateX(-50%) rotate(${i % 2 ? 3 : -3}deg);background:#fff;border:3px solid #6a4ea0;border-radius:999px;padding:6px 20px;font:700 26px var(--display);color:#6a4ea0;z-index:4`; S.appendChild(tag);
    });
  },
  };
  for (const k of Object.keys(shots)) { await p.evaluate(`(${shots[k].toString()})()`); await W(1200); await p.screenshot({ path: path.join(__dirname, `mock_${k}.png`) }); }
  console.log('errors', errs); await b.close(); })();
