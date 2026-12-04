const { chromium } = require('playwright'); const fs = require('fs'); const W = ms => new Promise(r => setTimeout(r, ms));
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + require('path').resolve(__dirname, '../../chamber.html') + ''); await p.evaluate(() => localStorage.setItem('cyfh_lang', 'en')); await p.reload(); await W(3000);
  const logo = 'data:image/png;base64,' + fs.readFileSync(require('path').join(__dirname, 'logo.png')).toString('base64');
  await p.evaluate(async (logo) => {
    Object.keys(WINS).forEach(k => closeWin(k)); document.querySelectorAll('.toast').forEach(t => t.remove());
    S.flags.chamber = true; S.apps = ['MusicBox.exe', 'UnitConv.exe', 'Fortune.exe', 'Newsie.exe', 'Pixie.exe', 'Snap.exe']; renderIcons();
    S.player = S.player || {}; S.player.name = 'Mew Mew'; S.player.avatar = avatarURL({ hair: 2, hc: 10, eye: 7, skin: 1, outfit: 4, oc: 7, acc: 4 }); S.player.P = { hair: 2, hc: 10, eye: 7, skin: 1, outfit: 4, oc: 7, acc: 4 };
    // a chat with Prim
    S.logs.prim = [{ who: 'prim', text: 'hi doctor. i waited for you.', t: '' }, { who: 'me', text: 'How are you feeling today?', t: '' }, { who: 'prim', text: 'lighter. thank you, doctor.', t: '' }, { who: 'prim', text: 'can i show you something?', t: '' }];
    S.unread.trix = 2; S.unread.vel = 1;
    openYap('prim');
    openNews();
    openSnap('prim'); SNAP.filter = 'nv'; closeWin('snap'); openSnap();
    openMusicBox(); try { MB.vibe = true; mbPlay('lull'); } catch (e) { }
    openFortune && openFortune();
    pixieOn && pixieOn();
  }, logo);
  await W(3500);
  await p.evaluate((logo) => {
    document.querySelectorAll('.toast,#toasts > *').forEach(t => t.remove());
    const pos = (id, x, y, k = 1, rot = 0) => { const w = WINS[id]; if (w) { w.el.style.left = x + 'px'; w.el.style.top = y + 'px'; w.el.style.transformOrigin = '0 0'; w.el.style.transform = `scale(${k}) rotate(${rot}deg)`; } };
    Object.keys(WINS).forEach(k => { if (k.startsWith('note')) closeWin(k); });
    pos('music', 150, 70, 1, 0); pos('snap', 1330, 60, .9, 0); pos('news', 150, 560, .78, 0); pos('yap', 1280, 520, .9, 0); pos('fortune', 845, 690, .72, 0);
    ['news', 'fortune', 'yap', 'snap', 'music'].forEach((k, i) => { if (WINS[k]) WINS[k].el.style.zIndex = 50 + i; });
    const px = document.getElementById('pixie'); if (px) { px.style.left = '1250px'; px.style.top = '300px'; px.style.zIndex = 100000; }
    document.querySelectorAll('.nz-test').forEach(e => e.remove()); if (typeof pixieOff === 'function' && PIX.on) pixieOff();
    const F = document.createElement('img'); F.src = ICON_ART.pixie; F.style.cssText = 'position:fixed;left:1265px;top:170px;width:150px;z-index:100000;transform:rotate(8deg);filter:drop-shadow(0 6px 0 rgba(60,20,110,.3));image-rendering:auto;pointer-events:none'; document.body.appendChild(F);
    const L = document.createElement('img'); L.src = logo; L.id = 'ka-logo';
    L.style.cssText = 'position:fixed;left:50%;top:43%;transform:translate(-50%,-50%) rotate(-3deg);width:860px;z-index:99999;filter:drop-shadow(0 14px 0 rgba(60,20,110,.35)) drop-shadow(0 0 30px rgba(255,255,255,.7));pointer-events:none';
    document.body.appendChild(L);
  }, logo);
  await W(800);
  const wins = await p.evaluate(() => Object.keys(WINS).map(k => { const r = WINS[k].el.getBoundingClientRect(); return k + ' ' + [r.x, r.y, r.width, r.height].map(Math.round).join(','); }));
  console.log(wins);
  await p.mouse.move(1919, 1079);
  await p.screenshot({ path: require('path').join(__dirname, 'keyart_3840x2160.png') });
  console.log('errors', errs); await b.close(); })();
