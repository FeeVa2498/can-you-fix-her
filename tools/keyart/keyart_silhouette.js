const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const W = ms => new Promise(r => setTimeout(r, ms));
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../../chamber.html') + ''); await p.evaluate(() => localStorage.setItem('cyfh_lang', 'en')); await p.reload(); await W(3000);
  const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'logo.png')).toString('base64');
  await p.evaluate(async (logo) => {
    Object.keys(WINS).forEach(k => closeWin(k)); if (typeof PIX !== 'undefined' && PIX.on) pixieOff();
    { const st = document.createElement('style'); st.textContent = '#desktop::after{display:none!important}'; document.head.appendChild(st); } document.querySelectorAll('.toast,#icons,#taskbar,#startmenu,#pixie,#watermark,.watermark,#wm').forEach(e => e.style.display = 'none');
    const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
    // a girl's body art, filled solid: a silhouette
    const sil = async (g, flip) => { const im = await load(ART[g].body), c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d');
      if (flip) { x.translate(c.width, 0); x.scale(-1, 1); } x.drawImage(im, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#1b1030'; x.fillRect(0, 0, c.width, c.height); return c.toDataURL(); };
    const add = (src, css) => { const i = document.createElement('img'); i.src = src; i.style.cssText = 'position:fixed;pointer-events:none;image-rendering:pixelated;' + css; document.body.appendChild(i); return i; };
    const H = 780;
    const pr = await sil('prim', false), tr = await sil('trix', true);
    add(pr, `left:70px;bottom:-30px;height:${H}px;z-index:99990;filter:drop-shadow(0 0 0 #fff) drop-shadow(6px 0 0 rgba(255,95,168,.55)) drop-shadow(-6px 0 0 rgba(143,244,255,.45)) drop-shadow(0 0 40px rgba(255,120,200,.45))`);
    add(tr, `right:30px;bottom:-30px;height:${H}px;z-index:99990;filter:drop-shadow(-6px 0 0 rgba(255,95,168,.55)) drop-shadow(6px 0 0 rgba(143,244,255,.45)) drop-shadow(0 0 40px rgba(255,120,200,.45))`);
    const v = document.createElement('div'); v.style.cssText = 'position:fixed;inset:0;z-index:99980;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(255,255,255,.35) 0%,rgba(255,255,255,0) 45%,rgba(60,20,90,.28) 100%)'; document.body.appendChild(v);
    add(logo, 'left:50%;top:46%;transform:translate(-50%,-50%) rotate(-3deg);width:840px;z-index:99999;image-rendering:auto;filter:drop-shadow(0 14px 0 rgba(60,20,110,.35)) drop-shadow(0 0 34px rgba(255,255,255,.8))');
  }, logo);
  await W(800); await p.mouse.move(1919, 1079);
  await p.screenshot({ path: path.join(__dirname, 'keyart2_3840x2160.png') });
  console.log('errors', errs); await b.close(); })();
