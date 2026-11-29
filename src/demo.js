/* =========================================================
   THE PUBLIC DEMO (demo.html, built with DEMO = true)
   - Days 1-3: Prim (day 1) and Trix (from day 2).
   - Layer 1 only: past each girl's first gate a wall says the rest isn't in the demo.
   - Shutting down on the night of day 3 ends it on a thank-you card.
   - Its own save slot (cyfh_demo_save); no test chamber.
   ========================================================= */
const DEMO_LAST_DAY = 3;
const STEAM_URL = 'https://store.steampowered.com/search/?term=Can+You+Fix+Her';   // TODO: the real store page once it exists
const DEMO_WALL_TEXT = () => TL('NOT AVAILABLE IN THE DEMO', 'KHÔNG CÓ TRONG BẢN DEMO');

function demoEnd() {
  if (document.getElementById('demoend')) return;
  closeWorkWins && closeWorkWins();
  const face = g => ART[g] ? `<img src="${ART[g].face}" alt="">` : '<i aria-hidden="true">?</i>';
  const el = document.createElement('div'); el.id = 'demoend';
  el.innerHTML = `<div class="de-box" role="dialog" aria-labelledby="de-h">
    <div class="de-faces">${['prim', 'trix', 'paige', 'vel'].map(g => `<span class="de-f${ART[g] && met(g) ? '' : ' q'}">${ART[g] && met(g) ? face(g) : '<i aria-hidden="true">?</i>'}</span>`).join('')}</div>
    <h1 id="de-h">${TL('Thanks for playing the demo', 'Cảm ơn bạn đã chơi bản demo')}</h1>
    <a class="btn primary de-steam" href="${STEAM_URL}" target="_blank" rel="noopener">${TL('Wishlist on Steam', 'Thêm vào Wishlist trên Steam')}</a>
    <div class="de-full"><b>${TL('In the full version', 'Trong bản đầy đủ')}</b>
      <ul><li>${TL('4 characters', '4 nhân vật')}</li><li>${TL('Unique applications', 'Những ứng dụng độc đáo')}</li><li>${TL('Uncover the secret to this virtual world', 'Khám phá bí mật của thế giới ảo này')}</li></ul></div>
    <div class="de-row"><button class="btn" id="de-again">${TL('Play the demo again', 'Chơi lại bản demo')}</button></div>
  </div>`;
  el.classList.add('no-tr');
  document.body.appendChild(el);
  $('#de-again', el).onclick = () => { SFX.click(); wipeSave(); location.reload(); };
  SFX.chime && SFX.chime();
  setTimeout(() => { const a = $('.de-steam', el); if (a) a.focus(); }, 50);
}

// the map: in the demo it stops one tile past the first gate, where the wall stands
function demoCutMap(M) {
  if (!DEMO || M.g === 'ray' || M.demoWall) return M;
  const G1 = M.gates[0]; if (!G1) return M;
  const wx = G1.x + 3, W = wx + 4, t = new Uint8Array(W * M.H);   // two tiles past the gate, then the wall; a little empty space so the camera can centre it
  for (let y = 0; y < M.H; y++) for (let x = 0; x <= wx; x++) t[y * W + x] = x < M.W ? M.t[y * M.W + x] : 0;
  for (let x = G1.x + 1; x < wx; x++) t[G1.y * W + x] = 1;
  t[G1.y * W + wx] = 1;   // the floor under the wall
  const nodes = M.nodes.filter(n => n.layer === 1 && n.x < wx);
  return { ...M, W, t, nodes, gates: [G1], seals: M.seals.filter(q => q.x < wx), core: [wx, G1.y], demoWall: { x: wx, y: G1.y }, nodeAt: new Map(nodes.map((n, k) => [n.y * W + n.x, k])) };
}
