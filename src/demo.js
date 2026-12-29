/* =========================================================
   THE PUBLIC DEMO (demo.html, built with DEMO = true) · v147, made for a first stream
   - Two days: Prim on day 1, Trix on day 2 (fixed, no patient select).
   - Fix-it is a webcam: "waiting for patient…", static, her room, she walks in and sits down; a group temp chat
     (you, Boss, her) opens; Boss walks you through it; DIVE turns her into a silhouette, zooms into her head and
     warps you through a tunnel of 0s and 1s into her mind. Her mind is then the desktop wallpaper itself.
   - The session ends when a layer comes off, when she runs out of stamina or with End session: her file goes into
     Profiles (a bed-end file holder), she says bye and leaves, Boss sends you to bed.
   - Night 1: HR mails Newsie.exe, Prim mails Pixie.exe (you can't shut down before installing Pixie).
   - Day 2: MusicBox and Pixie are already out; Boss says good morning; an earthquake throws the icons and windows
     onto the taskbar; Pixie gets dizzy, then puts the icons back and asks for help with the windows.
   - Night 2, shut down: the thank-you card (with a glitching sneak peek).
   - Layer 1 only: past each girl's first gate a wall says the rest isn't in the demo.
   - Its own save slot (cyfh_demo_save); no test chamber.
   ========================================================= */
const DEMO_LAST_DAY = 2;
// days 1–2 play the demo's scripted flow in every story build (demo, main game, test chamber's story), not in the chamber itself
const D12 = () => DEMO || (!!S && !(S.flags && S.flags.chamber) && S.day <= DEMO_LAST_DAY);
const DEMO_PATIENT = { 1: 'prim', 2: 'trix' };
const STEAM_URL = 'https://store.steampowered.com/search/?term=Can+You+Fix+Her';   // TODO: the real store page once it exists
const DEMO_WALL_TEXT = () => TL('NOT AVAILABLE IN THE DEMO', 'KHÔNG CÓ TRONG BẢN DEMO');
const ROOM_ART = __ROOM_ART__;
// where she sits in her room photo (x = centre, 0..1) and how tall she stands in the frame
// close to the webcam: she's ~2× the frame height, so the frame shows her from the chest up (bot = how far her feet sit below the frame)
const ROOM_SPOT = { prim: { x: .5, h: 2.05, bot: '-108%' }, trix: { x: .5, h: 2.0, bot: '-104%' } };
// on her sprite (px): her two eyes (the silhouette keeps them white) and the middle of her head (where the dive zooms in)
const DEMO_EYES = { prim: [[37, 30], [50, 30]], trix: [[55, 37], [67, 37]] }, DEMO_BRAIN = { prim: [44, 15], trix: [60, 17] };
const DCOL = g => SEL_COL[g] || '#ff7eb6';
const dtpl = (t, g) => tpl(t, { ...docVars(g || 'prim'), name: S.player ? S.player.name : 'rookie' });
// a line for seq(): "{emo}text" (the speaker), or [who, "{emo}text"] (someone else in the group chat)
const L_ = (en, vi, who, g) => who ? [who, dtpl(TL(en, vi), g)] : dtpl(TL(en, vi), g);

/* ---------------------------------------------------------
   THE THANK-YOU CARD (after night 2)
   --------------------------------------------------------- */
function demoEnd() {
  if (document.getElementById('demoend')) return;
  closeWorkWins && closeWorkWins();
  const face = g => ART[g] ? `<img src="${ART[g].face}" alt="">` : '<i aria-hidden="true">?</i>';
  const el = document.createElement('div'); el.id = 'demoend';
  const redact = TL('The secret of ', 'Bí mật về ');
  el.innerHTML = `<div class="de-box" role="dialog" aria-labelledby="de-h">
    <div class="de-faces">${['prim', 'trix', 'paige', 'vel'].map(g => `<span class="de-f${ART[g] && met(g) ? '' : ' q'}">${ART[g] && met(g) ? face(g) : '<i aria-hidden="true">?</i>'}</span>`).join('')}</div>
    <h1 id="de-h">${TL('Thanks for trying out the Demo', 'Cảm ơn bạn đã chơi thử bản Demo')}</h1>
    <a class="btn primary de-steam" href="${STEAM_URL}" target="_blank" rel="noopener">${TL('Wishlist on Steam', 'Thêm vào Wishlist trên Steam')}</a>
    <div class="de-full"><b>${TL('Sneak peek: in the full game', 'Hé lộ: trong bản đầy đủ')}</b>
      <ul><li>${TL('4 patients, each with her own mechanic and personality', '4 bệnh nhân, mỗi người một cơ chế và một tính cách riêng')}</li>
        <li>${TL('A whole bunch of new apps to explore', 'Hàng loạt phần mềm mới cho bạn khám phá')}</li>
        <li class="de-redact">${esc(redact)}<span class="de-x" data-t="████ ▓▓▓▓▓ ░░" aria-label="${TL('redacted', 'đã bị xoá')}">████ ▓▓▓▓▓ ░░</span><span class="de-x2" aria-hidden="true">Ǝ̷̢R̶̡ ̵̛O̸̧ ̷R̵I̶</span></li></ul></div>
    <div class="de-row"><button class="btn" id="de-again">${TL('Play the demo again', 'Chơi lại bản demo')}</button></div>
  </div>`;
  // Boss's journal, bottom right: what she wrote down after each of the two nights (from your answers), or nothing
  const jn = d => S.journal.filter(j => j.day === d && !j.ray && j.text).map(j => `<li>${esc(tpl(j.text, tplVars()))}</li>`).join('');
  const page = d => `<div class="de-jpage"><b>${TL('Night', 'Đêm')} ${d}</b>${jn(d) ? `<ul>${jn(d)}</ul>` : `<p class="de-jempty">${TL('— empty —', '— trống —')}</p>`}</div>`;
  el.insertAdjacentHTML('beforeend', `<aside class="de-journal" aria-label="${TL("Boss's journal", 'Nhật ký của Boss')}"><h2>${TL("Boss's journal", 'Nhật ký của Boss')}</h2>${page(1)}${page(2)}</aside>`);
  el.classList.add('no-tr');
  document.body.appendChild(el);
  $('#de-again', el).onclick = () => { SFX.click(); wipeSave(); location.reload(); };
  SFX.chime && SFX.chime();
  // the redacted line never settles
  const glyphs = '█▓▒░#@%&?!¿ΞΔ01', x = $('.de-x', el);
  const scr = setInterval(() => { if (!el.isConnected) return clearInterval(scr); x.textContent = [...x.dataset.t].map(c => c === ' ' ? ' ' : Math.random() < .35 ? glyphs[Math.random() * glyphs.length | 0] : c).join(''); }, 140);
  // once, 10 s in: the whole screen and the girls' faces glitch hard. It never happens again.
  setTimeout(() => {
    if (!el.isConnected || REDUCED) return;
    el.classList.add('de-big'); SFX.glitch && SFX.glitch(.9); setTimeout(() => SFX.glitch && SFX.glitch(.35), 420);
    if (typeof glitch === 'function') glitch('hard');
    setTimeout(() => el.classList.remove('de-big'), 1400);
  }, 10000);
  // hovering the secret: the screen twitches, the edges close in, and something hums
  const li = $('.de-redact', el);
  li.addEventListener('pointerenter', () => { el.classList.add('de-dark'); demoHum(true); });
  li.addEventListener('pointerleave', () => { el.classList.remove('de-dark'); demoHum(false); });
  $('#de-again', el).addEventListener('click', () => demoHum(false), true);
  setTimeout(() => { const a = $('.de-steam', el); if (a) a.focus(); }, 50);
}

// a low electrical hum that stutters (mains buzz through a broken speaker)
const HUM = { nodes: null, tm: 0 };
function demoHum(on) {
  const ctx = AU.ctx;
  if (!on) { if (HUM.nodes) { const { g, os } = HUM.nodes, t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .05); os.forEach(o => o.stop(t + .3)); HUM.nodes = null; } clearInterval(HUM.tm); return; }
  if (!ctx || !AU.on || HUM.nodes) return;
  const t = ctx.currentTime, g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
  const os = [[55, 'sawtooth', .5], [110, 'square', .18], [57.5, 'sawtooth', .3]].map(([f, ty, v]) => { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = ty; o.frequency.value = f; og.gain.value = v; o.connect(og); og.connect(lp); o.start(t); return o; });
  lp.connect(g); g.connect(AU.master); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .15);
  HUM.nodes = { g, os };
  clearInterval(HUM.tm); HUM.tm = setInterval(() => {   // the stutter: the hum drops out and jerks back
    if (!HUM.nodes) return; const n = ctx.currentTime, v = Math.random() < .35 ? .01 : .06 + Math.random() * .07;
    g.gain.setValueAtTime(v, n); lp.frequency.setValueAtTime(400 + Math.random() * 1400, n);
  }, 70);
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

/* ---------------------------------------------------------
   WHAT THEY SAY (EN / VI)
   --------------------------------------------------------- */
function demoIntro(g) {
  const me = S.player ? S.player.name : 'rookie';
  if (g === 'trix') return [
    { lines: [L_("{neutral}i'm here.", '{neutral}tôi tới rồi.', 0, g),
      L_('Go easy on this one, okay, Trix?', 'Nhẹ tay với người này nhé, Trix?', 'boss')],
      choices: [
        { t: TL("Hi, Trix. ...You're not going to say anything about what just happened?", 'Chào Trix. ...Cô không định nói gì về chuyện vừa xảy ra à?'), r: [L_('{neutral}oh, that?', '{neutral}à, vụ đó hả?', 0, g)] },
        { t: TL('So we\'re all just ignoring the earthquake? Cool. Love the vibe here.', 'Vậy là cả nhà mình lơ luôn vụ động đất à? Hay. Không khí ở đây tuyệt thật.'), r: [L_('{neutral}the vibe was about a 5 on the richter scale. but yes.', '{neutral}không khí khoảng 5 độ richter. nhưng đúng vậy.', 0, g)] }] },
    { lines: [L_('{neutral}just another day here in this facility.', '{neutral}chỉ là một ngày bình thường ở cơ sở này thôi.', 0, g), L_("{happy}you'll get used to it.", '{happy}rồi {doc} sẽ quen thôi.', 0, g),
      L_('Told you she\'s a pro. Same drill as yesterday, rookie.', 'Đã bảo cô ấy chuyên nghiệp mà. Làm y như hôm qua nhé, tân binh.', 'boss'),
      L_("{neutral}let's just get this over with.", '{neutral}làm cho xong đi.', 0, g),
      L_("When you're ready, hit DIVE.", 'Khi nào sẵn sàng thì bấm DIVE.', 'boss')] },
  ];
  return [
    { lines: [L_('Speak of the devil.', 'Nhắc tào tháo là tào tháo tới.', 'boss'), L_("She's here!", 'Cô ấy tới rồi!', 'boss'), L_('Good morning, Prim. \\(^o^)/', 'Chào buổi sáng, Prim. \\(^o^)/', 'boss'),
      L_('{surprised}oh. a new counsellor...', '{surprised}ồ. một tư vấn viên mới...', 0, g),
      L_("{shy}sorry. i hope i'm not too late. (._.)", '{shy}xin lỗi. mong là tôi không đến quá muộn. (._.)', 0, g),
      L_('{wince}i hardly got any sleep last night... might have overslept a bit.', '{wince}tối qua tôi gần như không ngủ được... chắc là ngủ quên mất một chút.', 0, g),
      L_(`Prim, meet ${me}. Your new counsellor. Be nice.`, `Prim, đây là ${me}. Tư vấn viên mới. Hiền thôi nhé.`, 'boss'),
      L_(`${me}, this is Prim. PRIM_01. Our future illustrator!`, `${me}, đây là Prim. PRIM_01. Hoạ sĩ minh hoạ tương lai của chúng ta!`, 'boss')],
      choices: [
        { t: TL('Hi, Prim. Nice to meet you. Take your time.', 'Chào Prim. Rất vui được gặp cô. Cứ từ từ thôi.'), r: [L_('{shy}...nice to meet you too, {doc}. ^^', '{shy}...tôi cũng rất vui được gặp {doc}. ^^', 0, g)] },
        { t: TL('Overslept? Same. I think I overslept my entire memory.', 'Ngủ quên á? Tôi cũng thế. Hình như tôi ngủ quên luôn cả trí nhớ.'), r: [L_('{surprised}...', '{surprised}...', 0, g), L_('{happy}heh.', '{happy}hì.', 0, g), L_("Ha! See, Prim? They're funny. Sometimes. xD", 'Ha! Thấy chưa Prim? Người này vui tính đấy. Thỉnh thoảng thôi. xD', 'boss')] }] },
    { lines: [L_('Okay. Quick rundown, since your memory is on vacation. :P', 'Rồi. Tóm tắt nhanh, vì trí nhớ của cậu đang đi nghỉ phép. :P', 'boss'),
      L_('Our DIVE technology is pretty advanced by now.', 'Công nghệ DIVE của tụi mình giờ cũng tiên tiến lắm rồi.', 'boss'),
      L_('You can literally "dive" into the subject\'s conscious mind to remove the anomalies.', 'Cậu có thể "lặn" thẳng vào tâm trí của đối tượng để gỡ bỏ các điểm dị thường.', 'boss'),
      L_("And boy oh boy, are there a lot of anomalies in there, I'm telling you.", 'Mà trời ơi, trong đó dị thường nhiều lắm, tôi nói thật đấy.', 'boss'),
      L_("In there you'll find glowing anomalies. Fix one, get a key. Enough keys open the next layer of her.", 'Trong đó có những điểm dị thường phát sáng. Sửa một cái, nhận một chìa. Đủ chìa thì mở được tầng tiếp theo.', 'boss'),
      L_('But be careful, everything has its cost.', 'Nhưng cẩn thận, cái gì cũng có cái giá của nó.', 'boss'),
      L_("When you're using DIVE, both your mind and the subject's are strained.", 'Khi dùng DIVE, cả tâm trí cậu lẫn của đối tượng đều bị căng thẳng.', 'boss'),
      L_("You can't be in there forever.", 'Cậu không thể ở trong đó mãi được.', 'boss'),
      L_('The more you poke around in there, the more tired you both get.', 'Cậu càng lục lọi trong đó lâu thì cả hai càng mệt.', 'boss'),
      L_('So make it count.', 'Nên hãy tận dụng cho đáng.', 'boss'),
      L_("I'll guide you along the way, since you're an amnesiac and all at the moment.", 'Tôi sẽ hướng dẫn cậu dọc đường, vì hiện giờ cậu đang mất trí nhớ các thứ mà.', 'boss'),
      L_('Damn jet lag.', 'Cái jet lag chết tiệt.', 'boss')],
      choices: [
        { t: TL('Inside her mind? Is that... safe for her?', 'Vào trong tâm trí cô ấy? Như vậy có... an toàn cho cô ấy không?'), r: [L_("Safe-ish! She's done this before. Right, Prim?", 'Tương đối an toàn! Cô ấy quen rồi. Đúng không Prim?', 'boss'), L_('{neutral}...many times.', '{neutral}...nhiều lần rồi.', 0, g)] },
        { t: TL('Cool. Cool cool cool. Totally normal first day at work. ^^;', 'Ok. Ok ok ok. Ngày đi làm đầu tiên hoàn toàn bình thường. ^^;'), r: [L_("That's the spirit!", 'Tinh thần đấy!', 'boss'), L_("{shy}...i'll try to sit still. (..)", '{shy}...tôi sẽ cố ngồi yên. (..)', 0, g)] }] },
    { lines: [L_("When you're ready, hit DIVE.", 'Khi nào sẵn sàng thì bấm DIVE.', 'boss')] },
  ];
}
function demoOutro(g, why) {
  const first = {
    prim: { tired: ['{pain}...my head is so full. i think that\'s all i can do today. T_T', '{pain}...đầu tôi đầy quá rồi. chắc hôm nay tôi chỉ làm được đến đây thôi. T_T'],
      done: ['{surprised}...oh. something just came off. it feels lighter.', '{surprised}...ồ. có gì đó vừa bong ra. nhẹ hơn hẳn.'], early: ['{neutral}we\'re stopping? okay.', '{neutral}dừng rồi à? vâng.'] },
    trix: { tired: ['{wince}cognitive load exceeded. we stop here. not a suggestion.', '{wince}quá tải nhận thức. dừng ở đây. không phải gợi ý đâu.'],
      done: ['{surprised}a layer came off. noted.', '{surprised}một tầng vừa bong ra. đã ghi nhận.'], early: ['{neutral}ending early. efficient. i approve.', '{neutral}kết thúc sớm. hiệu quả. tôi duyệt.'] },
  }[g][why] || ['{neutral}...', '{neutral}...'];
  if (g === 'trix') return [{ lines: [['{neutral}hmmm.', '{neutral}hmmm.'], ['{neutral}interesting.', '{neutral}thú vị đấy.'], ["{neutral}let's call it a day here.", '{neutral}hôm nay dừng ở đây thôi.'], ['{neutral}goodbye.', '{neutral}tạm biệt.']].map(([en, vi]) => L_(en, vi, 0, g)) }];
  const bye = [['{shy}thank you for today, {doc}.', '{shy}cảm ơn {doc} vì hôm nay.'], ['{happy}it was... less scary than i thought.', '{happy}nó... không đáng sợ như tôi nghĩ.'], ['{shy}see you tomorrow. bye bye. (^^)/', '{shy}mai gặp lại nhé. tạm biệt. (^^)/']];
  return [{ lines: [first, ...bye].map(([en, vi]) => L_(en, vi, 0, g)) }];
}
function demoBossBye(g) {
  if (g === 'trix') return [
    { lines: [L_('She was friendlier today, I see.', 'Hôm nay cô ấy thân thiện hơn rồi đấy.', 'boss'),
      L_('Anyway, two sessions with zero casualties.', 'Dù sao thì, hai phiên mà không có thương vong.', 'boss'),
      L_("That's a success in my book.", 'Với tôi thế là thành công rồi.', 'boss')],
      choices: [
        { t: TL('Thank... you? I guess.', 'Cảm... ơn? Chắc vậy.'), r: [L_('Great!', 'Tốt!', 'boss')] },
        { t: TL('Friendlier? She said "goodbye" like a vending machine.', 'Thân thiện hơn á? Cô ấy nói "tạm biệt" như cái máy bán hàng tự động.'), r: [L_("Trust me, for Trix that's practically a hug. xD", 'Tin tôi đi, với Trix thế là gần như ôm cậu rồi đấy. xD', 'boss')] }] },
    { lines: [L_('Get some rest, rookie.', 'Nghỉ ngơi đi, tân binh.', 'boss'), L_('Same time tomorrow, okay?', 'Mai giờ này nhé?', 'boss')] },
  ];
  return [
    { lines: [L_("Not bad for an amnesiac's first day.", 'Ngày đầu tiên của một người mất trí nhớ mà vậy là không tệ đâu.', 'boss'),
      L_("When you're ready, just shut down the computer and go to bed.", 'Khi nào xong thì cứ tắt máy rồi đi ngủ.', 'boss')],
      choices: [
        { t: TL('Shut... down?', 'Tắt... máy á?'), r: [] },
        { t: TL('Ah yes. The computer. The thing I definitely remember how to use.', 'À vâng. Cái máy tính. Thứ mà tôi chắc chắn vẫn nhớ cách dùng.'), r: [] }] },
    { lines: [L_("Don't tell me that temporary amnesia also made you forget the GIANT Start button in the bottom left corner of your screen. -_-", 'Đừng nói với tôi là cái chứng mất trí nhớ tạm thời kia làm cậu quên luôn cả cái nút Start TO ĐÙNG ở góc dưới bên trái màn hình nhé. -_-', 'boss'),
      L_('Night, rookie!', 'Ngủ ngon, tân binh!', 'boss')] },
  ];
}
// the demo's own night chats (day 1 Prim, day 2 Trix). Funny options get a small reaction and rejoin the same conversation.
function demoNightPrim1() {
  const g = 'prim', P = (en, vi) => L_(en, vi, 0, g), C = (en, vi, r = []) => ({ t: TL(en, vi), r });
  return [
    { lines: [P('{shy}hey, {doc}. are you awake? (._.)', '{shy}{doc} ơi. {doc} còn thức không? (._.)'),
      P("{neutral}we didn't really get a chance to get to know each other this morning.", '{neutral}sáng nay mình chưa có dịp làm quen với nhau.'),
      P('{shy}we went straight into the session without a proper introduction.', '{shy}vào thẳng phiên luôn mà chưa giới thiệu cho đàng hoàng.'),
      P("{happy}so... i'm prim. again. nice to meet you. ^^", '{happy}nên là... tôi là prim. lần nữa. rất vui được gặp {doc}. ^^')],
      choices: [C("Hi, Prim. Hope I wasn't too lousy today. It was my first day, after all.", 'Chào Prim. Mong là hôm nay tôi không tệ quá. Dù sao cũng là ngày đầu tiên mà.'),
        C("Nice to meet you again, Prim. I'd introduce myself too, but honestly, I'm still working on that part.", 'Rất vui được gặp lại, Prim. Tôi cũng muốn tự giới thiệu lắm, nhưng thật ra tôi vẫn đang tìm hiểu xem mình là ai.',
          [P('{surprised}...oh. (._.)', '{surprised}...ồ. (._.)'), P("{happy}heh. that's okay.", '{happy}hì. không sao đâu.')])] },
    { lines: [P('{happy}trust me, {doc}.', '{happy}tin tôi đi, {doc}.'), P('{happy}you were MUCH better than you think.', '{happy}{doc} làm tốt hơn {doc} nghĩ NHIỀU lắm.'),
      P('{shy}you should give yourself more credit. ^^', '{shy}{doc} nên tin vào bản thân hơn một chút. ^^')],
      choices: [C("That's very kind of you to say. Thank you.", 'Cô nói vậy tốt bụng quá. Cảm ơn nhé.'),
        C('Careful, I might actually start believing you.', 'Cẩn thận, tôi tin thật đấy.', [P('{happy}you should. ^^', '{happy}{doc} nên tin mà. ^^')])] },
    { lines: [P("{neutral}but it's weird, though.", '{neutral}nhưng mà lạ lắm.')],
      choices: [C('What is?', 'Lạ gì cơ?'),
        C('What, me being competent? Yeah, that surprised me too.', 'Gì cơ, tôi làm được việc á? Ừ, tôi cũng bất ngờ.', [P('{happy}heh. no, not that.', '{happy}hì. không, không phải chuyện đó.')])] },
    { lines: [P('{neutral}boss really liked the previous counsellor.', '{neutral}boss quý tư vấn viên trước lắm.'), P('{shy}i mean...', '{shy}ý tôi là...'),
      P('{shy}we all did.', '{shy}tụi tôi ai cũng quý.'), P('{wince}i wonder why they suddenly left...', '{wince}không biết sao tự nhiên họ lại rời đi...')],
      choices: [C('They... left?', 'Họ... rời đi?')] },
    { lines: [P("{neutral}that's what boss told us.", '{neutral}boss bảo tụi tôi vậy.'), P('{wince}that they just... disappeared one day.', '{wince}rằng một ngày họ cứ thế... biến mất.'),
      P('{neutral}boss was pretty close to them.', '{neutral}boss thân với họ lắm.'), P('{wince}i wonder why they never told her why...', '{wince}không hiểu sao họ không nói cho boss biết lý do...')],
      choices: [C("I'm sure you'll find out soon enough.", 'Tôi chắc rồi cô sẽ sớm biết thôi.', [P('{shy}hope so, {doc}.', '{shy}mong là vậy, {doc}.')]),
        C('Maybe they finally read the fine print on the dental plan.', 'Có khi họ cuối cùng cũng đọc kỹ điều khoản gói nha khoa rồi.',
          [P('{happy}heh. maybe. ^^', '{happy}hì. có thể lắm. ^^'), P("{shy}i hope it's something that simple.", '{shy}mong là chỉ đơn giản vậy thôi.')])] },
    { lines: [P("{neutral}it's late now.", '{neutral}muộn rồi.'), P('{shy}i should go.', '{shy}tôi phải đi đây.'),
      P('{shy}you should get some rest too, {doc}.', '{shy}{doc} cũng nên nghỉ ngơi đi.')],
      choices: [C('Good night, Prim.', 'Ngủ ngon, Prim.'),
        C('Good night, Prim. Try to actually sleep this time.', 'Ngủ ngon, Prim. Lần này ngủ thật đấy nhé.', [P("{shy}...i'll try. (._.)", '{shy}...tôi sẽ cố. (._.)')])] },
    { lines: [P('{shy}see you around.', '{shy}hẹn gặp lại nhé.'), P("{neutral}oh, and don't forget to try out the app i emailed you.", '{neutral}à, đừng quên thử cái app tôi gửi qua mail nhé.'),
      P('{happy}pretty cute app, if you ask me. (^^)/', '{happy}app dễ thương lắm, theo tôi thấy là vậy. (^^)/')] },
  ];
}
function demoNightTrix2() {   // Trix is stoic: no emoticons
  const g = 'trix', T = (en, vi) => L_(en, vi, 0, g), C = (en, vi, r = []) => ({ t: TL(en, vi), r });
  return [
    { lines: [T('{neutral}...', '{neutral}...')], choices: [C('...Yes?', '...Sao thế?')] },
    { lines: [T('{neutral}...', '{neutral}...')], choices: [C("Aren't you going to say anything?", 'Cô không định nói gì à?')] },
    { lines: [T("{neutral}wait. i'm trying to focus.", '{neutral}đợi đã. tôi đang tập trung.')], choices: [C('...On what?', '...Vào cái gì?')] },
    { lines: [T('{neutral}on you. what else?', '{neutral}vào {doc}. còn gì nữa.')], choices: [C('Why me??', 'Sao lại là tôi??')] },
    { lines: [T("{neutral}i'm analysing your behaviour and reactions.", '{neutral}tôi đang phân tích hành vi và phản ứng của {doc}.'),
      T("{neutral}it's something i do when i meet new people.", '{neutral}tôi hay làm vậy khi gặp người mới.')],
      choices: [C('...The previous counsellor must have been under a lot of pressure, I presume.', '...Tôi đoán tư vấn viên trước chắc chịu áp lực lắm.')] },
    { lines: [T('{neutral}they were surprisingly cooperative.', '{neutral}họ hợp tác đến bất ngờ.'), T('{neutral}...and understanding, at that.', '{neutral}...và cũng rất thấu hiểu nữa.')],
      choices: [C('You guys seem to get along with them.', 'Có vẻ mọi người hợp với họ lắm.')] },
    { lines: [T('{neutral}you have no idea.', '{neutral}{doc} không tưởng tượng được đâu.'), T('{neutral}they were VERY patient with us.', '{neutral}họ RẤT kiên nhẫn với tụi tôi.')],
      choices: [C('I... see.', 'Tôi... hiểu rồi.')] },
    { lines: [T('{neutral}all right.', '{neutral}được rồi.'), T('{neutral}i got what i came for.', '{neutral}tôi có được thứ tôi cần rồi.'),
      T('{neutral}you can go to bed now, {doc}.', '{neutral}{doc} đi ngủ được rồi.')], choices: [C('What about you?', 'Còn cô thì sao?')] },
    { lines: [T("{neutral}oh, it's my gaming time now.", '{neutral}à, giờ là giờ chơi game của tôi.')],
      choices: [C('Oh, that explains the look. You must be a pretty famous streamer or something.', 'À, hèn gì trông vậy. Chắc cô là streamer nổi tiếng lắm nhỉ.')] },
    { lines: [T("{neutral}oh boy, you couldn't be more wrong.", '{neutral}trời ạ, {doc} sai bét rồi.')], choices: [C('Huh?', 'Hả?')] },
    { lines: [T("{neutral}maybe you'll find out in due time.", '{neutral}có lẽ rồi {doc} sẽ biết thôi.'), T('{neutral}bye for now, {doc}.', '{neutral}tạm biệt nhé, {doc}.')] },
  ];
}
// day 2, after the earthquake
function demoQuakeTalk() {
  const B = (en, vi) => L_(en, vi);
  return [
    { lines: [B('Whew.', 'Phù.'), B('That just happened. (O_O)', 'Vừa có chuyện xảy ra đấy. (O_O)')],
      choices: [{ t: TL('Care to explain?', 'Giải thích giúp tôi được không?'), r: [B('Oh, that? Aftershock.', 'À, cái đó hả? Dư chấn thôi.')] },
        { t: TL('WHAT THE LIVING HELL WAS THAT?', 'CÁI QUÁI QUỶ GÌ VỪA XẢY RA VẬY?'), r: [B('Language! lol', 'Ăn nói cho đàng hoàng! lol'), B('Aftershock.', 'Dư chấn thôi.')] }] },
    { lines: [B("We've been getting a few lately lmao", 'Dạo này hay có dư chấn lắm lmao'), B('Totally normal. Nothing to worry about. ^_^b', 'Bình thường thôi. Không có gì phải lo đâu. ^_^b')],
      choices: [{ t: TL("Okay... but if they're this frequent, shouldn't we have an evacuation plan?", 'Được thôi... nhưng nếu dạo này xảy ra thường xuyên vậy thì không phải chúng ta nên có phương án sơ tán sao?'), r: [] },
        { t: TL("THE HELL DO YOU MEAN DON'T WORRY??! YOU KNOW WHAT, I'M GETTING MYSELF OUT OF HERE. I WANNA LIVE.", 'KHÔNG CÓ GÌ PHẢI LO LÀ SAO??! BIẾT GÌ KHÔNG, TÔI SẼ TỰ CHUỒN KHỎI ĐÂY. TÔI MUỐN SỐNG.'), r: [] }] },
    { lines: [B('...', '...'), B('You can\'t.', 'Cậu không đi được đâu.'), B('The facility is sealed until every patient is fully fixed.', 'Cơ sở này bị niêm phong cho đến khi mọi bệnh nhân được sửa xong hoàn toàn.'), B('Nobody gets in. Nobody gets out.', 'Không ai vào. Không ai ra.')],
      choices: [{ t: TL('W-wait. Sealed? As in... locked in? With the earthquakes?', 'K-khoan. Niêm phong? Tức là... bị nhốt á? Cùng với mấy trận động đất?'), r: [B('"Locked" is a strong word. Let\'s say... very committed to staying. :P', '"Nhốt" nghe nặng nề quá. Cứ gọi là... rất quyết tâm ở lại đi. :P')] },
        { t: TL('Ah yes. Locked in a shaking building. My favourite kind of team building.', 'À vâng. Bị nhốt trong một toà nhà đang rung lắc. Kiểu team building tôi thích nhất.'), r: [B('See? You get it! Team building!', 'Thấy chưa? Cậu hiểu mà! Team building!')] }] },
    { lines: [B('Look. The sooner they\'re fixed, the sooner the doors open. For everyone.', 'Nghe này. Họ được sửa càng sớm thì cửa mở càng sớm. Cho tất cả mọi người.')],
      choices: [{ t: TL('...Then I guess I\'d better get to work.', '...Vậy chắc tôi nên bắt tay vào làm thôi.'), r: [B("That's the spirit!", 'Tinh thần đấy!')] },
        { t: TL('So the emergency exit is just... me doing my job really fast. Great. Love that for me.', 'Vậy lối thoát hiểm chính là... tôi làm việc thật nhanh. Tuyệt. Thích ghê.'), r: [B('Love that for you too!', 'Tôi cũng thích thế cho cậu!')] }] },
    { lines: [B('Speaking of which: today\'s session starts any minute now.', 'Nhân tiện: phiên hôm nay sắp bắt đầu rồi đấy.'), B('New patient. Get ready, rookie. o7', 'Bệnh nhân mới. Chuẩn bị đi, tân binh. o7')] },
  ];
}

/* ---------------------------------------------------------
   FIX-IT = THE WEBCAM
   --------------------------------------------------------- */
const DCAM = { busy: false, g: null, noise: 0, walk: 0 };
function demoReady() {
  if (S.phase !== 'day' || !S.flags.briefed || S.dayOver || (S.todayWorked || []).length) return false;
  return S.day === 1 || !!S.flags.demoD2Ready;
}
// close-up: once she's seated the camera pushes in to chest-up, so she feels right in front of the webcam.
// The stage is transformed as  screen = t + s·p  (origin 0 0); DCAM.cam = { s, tx, ty } is the current frame.
function demoGirlBox() {
  const stage = $('#dcam-stage'), girl = $('#dcam-girl'); if (!stage || !girl || girl.hidden) return null;
  const W = stage.clientWidth, H = stage.clientHeight, gw = girl.offsetWidth, gh = girl.offsetHeight;
  const spot = ROOM_SPOT[DCAM.g] || ROOM_SPOT.prim;
  return { stage, W, H, gw, gh, left: spot.x * W - gw / 2, top: girl.offsetTop };
}
function demoCamFrame(on, ms = 900) {
  const b = demoGirlBox(); if (!b) return;
  const st = b.stage; st.style.transformOrigin = '0 0'; st.style.transition = ms ? `transform ${ms}ms cubic-bezier(.3,.7,.3,1)` : 'none';
  let s = 1, tx = 0, ty = 0;
  if (on) {
    const crop = .5 * b.gh;                        // top of her head down to the chest
    s = Math.max(1, b.H / crop); const cx = b.left + b.gw / 2, cy = b.top + crop / 2;
    tx = b.W / 2 - s * cx; ty = b.H / 2 - s * cy;
    tx = Math.min(0, Math.max(b.W - s * b.W, tx)); ty = Math.min(0, Math.max(b.H - s * b.H, ty));   // never show past the room's edges
  }
  DCAM.cam = { s, tx, ty }; st.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
  if (!ms) void st.offsetWidth;
}
function demoCamOpen(g, big = true) {
  const dk = $('#desktop'), W = dk.clientWidth, H = dk.clientHeight, w = Math.min(560, W - 380), h = Math.round(w * .75) + 92;
  const x = Math.max(110, Math.round((W - w - 360) / 2)), y = Math.max(8, Math.round((H - h) / 2) - 20);
  openWin('feed', { title: TL('Fix-it · patient webcam', 'Fix-it · webcam bệnh nhân'), icon: 'feed', w, h, x, y, noClose: () => !!S.session || DCAM.busy, closeMsg: TL('The webcam stays on during a session.', 'Webcam vẫn bật trong suốt phiên.'),
    onClose: () => { cancelAnimationFrame(DCAM.noise); DCAM.noise = 0; },
    render: b => {
      const room = ROOM_ART[g + '_room'], A = ART[g] || {}, spot = ROOM_SPOT[g] || ROOM_SPOT.prim;
      b.innerHTML = `<div class="dcam${big ? '' : ' small'}" style="--c:${DCOL(g)}">
        <div class="dcam-bar"><span class="dcam-rec">● REC</span><span class="dcam-t">${TL('ROOM', 'PHÒNG')} · ${esc(GIRLS[g].id)}</span><span class="dcam-icons" aria-hidden="true">◐ ⚙ ▣</span></div>
        <div class="dcam-scr" id="dcam-scr">
          <div class="dcam-stage" id="dcam-stage">
            ${room ? `<img class="dcam-room" src="${room}" alt="">` : '<div class="dcam-room blank"></div>'}
            <div class="dcam-girl" id="dcam-girl" style="--x:${spot.x};--h:${spot.h};--bot:${spot.bot || '-6%'};aspect-ratio:${(A.w || 82)}/${(A.h || 170)}" hidden><img src="${A.body || ''}" alt="${esc(GIRLS[g].name)}"><canvas class="dcam-sil" width="${A.w || 82}" height="${A.h || 170}"></canvas><div class="emote" id="feed-emote" aria-live="polite"></div></div>
          </div>
          <canvas class="dcam-noise" id="dcam-noise" width="160" height="120"></canvas>
          <div class="dcam-diving" aria-live="polite"><b>DIVE</b><span>${TL('in process', 'đang tiến hành')}</span><i></i></div><div class="dcam-wait" id="dcam-wait">${TL('Waiting for patient', 'Đang chờ bệnh nhân')}<span class="dw-dots"></span></div>
          <div class="dcam-scan" aria-hidden="true"></div>
        </div>
        <div class="layers sunk" id="feed-layers"></div>
        <div class="dcam-foot"><span class="dcam-hint" id="dcam-hint"></span><button class="btn primary dcam-dive" id="dcam-dive" hidden disabled>DIVE ▶</button></div>
      </div>`;
      $('#dcam-dive', b).onclick = () => { if (!S.session || DCAM.diving) return; SFX.click(); demoDive(S.session.g); };
      renderFeed();
    } });
  DCAM.g = g;
  if (!big) demoCamSmall();
}
function demoCamNoise(on) {
  cancelAnimationFrame(DCAM.noise); DCAM.noise = 0;
  const cv = $('#dcam-noise'); if (!cv) return;
  cv.classList.toggle('on', !!on); if (!on) return;
  const x = cv.getContext('2d'), img = x.createImageData(160, 120);
  const f = () => { if (!cv.isConnected) return; for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255 | 0; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; } x.putImageData(img, 0, 0); DCAM.noise = requestAnimationFrame(f); };
  f();
}
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
// she walks in from one side and sits down (or gets up and walks out): a bobbing walk, then a little drop + squash onto the seat
function demoWalk(dir = 'in') {
  return new Promise(res => {
    const el = $('#dcam-girl'); if (!el) return res(); el.hidden = false; el.classList.remove('idle');
    const ms = REDUCED ? 200 : 2400, t0 = performance.now(), from = dir === 'in' ? 1.45 : 0, to = dir === 'in' ? 0 : -1.5;
    if (dir === 'out') { el.style.transition = 'transform .4s'; el.style.setProperty('--sit', '0'); }
    const f = now => {
      if (!el.isConnected) return res();
      const k = Math.min(1, (now - t0) / ms), e = dir === 'in' ? 1 - Math.pow(1 - k, 2) : k * k, off = from + (to - from) * e, ph = (now - t0) / 140;
      el.style.setProperty('--wx', off); el.style.setProperty('--wy', (k < 1 ? Math.abs(Math.sin(ph)) * -2.4 : 0) + '%'); el.style.setProperty('--wr', (k < 1 ? Math.sin(ph) * 2.2 : 0) + 'deg');
      if (k < 1) DCAM.walk = requestAnimationFrame(f);
      else if (dir === 'in') { el.style.setProperty('--sit', '1'); el.classList.add('sitting'); setTimeout(() => { el.classList.remove('sitting'); el.classList.add('idle'); res(); }, REDUCED ? 50 : 650); }
      else { el.hidden = true; res(); }
    };
    DCAM.walk = requestAnimationFrame(f);
  });
}
function demoCamSay(t) { const w = $('#dcam-wait'); if (!w) return; w.innerHTML = t; w.hidden = false; }
async function demoFixit() {
  if (S.flags.ping === 'brain') { S.flags.ping = null; renderIcons(); }
  if (S.session) { focusWin('feed'); focusSessionChat(); return; }
  const g = DEMO_PATIENT[S.day] || 'prim';
  if (WINS.feed) { focusWin('feed'); return; }
  demoCamOpen(g);
  demoCamNoise(false);
  if (S.phase === 'night') { demoCamSay(TL('No sessions at night.<br><small>See you tomorrow.</small>', 'Ban đêm không có phiên nào.<br><small>Hẹn mai gặp lại.</small>')); return; }
  if ((S.todayWorked || []).length || S.dayOver) { demoCamSay(TL('Session over for today.<br><small>Start ▸ Shut down to rest.</small>', 'Hôm nay đã xong phiên.<br><small>Start ▸ Shut down để nghỉ.</small>')); return; }
  if (!demoReady()) return;   // "waiting for patient…" until it's time
  DCAM.busy = true;
  if (S.day === 1 && !S.flags.demoAppt) {   // day 1: Boss, beside the webcam, while you wait
    S.flags.demoAppt = true; demoChatBeside('boss');
    runDialogue(seq('boss', 'boss', [{ lines: [TL('Your patient will come in at her appointment time.', 'Bệnh nhân sẽ tới đúng giờ hẹn.'), TL('Preferably.', 'Mong là vậy.')] }], 'DEMO_APPT'));
    return;   // carries on in demoArrive
  }
  demoArrive(g);
}
// the chat window sits docked to the right of the webcam
function demoChatBeside(ch) {
  openYap(ch);
  const cam = WINS.feed && WINS.feed.el, dk = $('#desktop');
  if (cam && WINS.yap) { const cw = Math.min(360, dk.clientWidth - cam.offsetLeft - cam.offsetWidth - 14); placeWin('yap', cam.offsetLeft + cam.offsetWidth + 6, cam.offsetTop, Math.max(300, cw), cam.offsetHeight); dockWins('feed', 'yap'); }
}
async function demoArrive(g) {
  DCAM.busy = true;
  await wait(REDUCED ? 300 : 2600); if (!WINS.feed) { DCAM.busy = false; return; }
  demoCamNoise(true); SFX.glitch && SFX.glitch(.35);
  await wait(REDUCED ? 100 : 650);
  $('#dcam-wait').hidden = true; demoCamNoise(false); $('#dcam-scr').classList.add('live');
  await wait(REDUCED ? 100 : 1000);
  await demoWalk('in');
  DCAM.busy = false;
  demoStartSession(g);
}
function demoStartSession(g) {
  if (S.session) return;
  S.met = S.met || {}; S.met[g] = true;
  const st = S.g[g]; st.sessions++;
  S.metDay = S.metDay || {}; if (S.metDay[g] == null) S.metDay[g] = S.day;
  S.session = { g, emo: 'neutral', scanned: true, demo: true };
  if (!S.todayWorked.includes(g)) S.todayWorked.push(g);
  S.logs.session = [{ who: 'sys', text: TL(`*** session_${g}.tmp created · group chat: you, Boss, ${GIRLS[g].name} ***`, `*** đã tạo session_${g}.tmp · nhóm chat: bạn, Boss, ${GIRLS[g].name} ***`), t: clockStr() }];
  openYap('session');
  // the chat gets docked beside the webcam: straighten it if the quake left it tilted
  if (WINS.yap) { const y = WINS.yap.el; y.classList.remove('qk-fallen'); y.style.transform = ''; y.style.marginTop = '';
    if (y.animate && !REDUCED) y.animate([{ transform: 'rotate(-3deg)' }, { transform: 'rotate(1deg)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); }
  const cam = WINS.feed && WINS.feed.el, dk = $('#desktop');
  if (cam) { const cw = Math.min(360, dk.clientWidth - cam.offsetLeft - cam.offsetWidth - 14); placeWin('yap', cam.offsetLeft + cam.offsetWidth + 6, cam.offsetTop, Math.max(300, cw), cam.offsetHeight); dockWins('feed', 'yap'); }
  refresh(); renderFeed();
  runDialogue(seq('session', g, demoIntro(g), 'DEMO_DIVE_READY'));
}
function demoDiveReady() {
  const b = $('#dcam-dive'); if (!b) return;
  b.hidden = false; b.disabled = false; b.classList.add('ready');
  const h = $('#dcam-hint'); if (h) h.textContent = TL('Ready when you are.', 'Sẵn sàng thì bấm.');
  SFX.pop && SFX.pop();
}
// the webcam, small, top right (during the dive)
function demoCamSmall() {
  const cam = WINS.feed, dk = $('#desktop'); if (!cam) return;
  undock('feed');
  const W = dk.clientWidth, H = dk.clientHeight, w = Math.min(300, Math.round(W * .2)), h = Math.round(w * .75) + 72;
  cam.el.querySelector('.dcam') && cam.el.querySelector('.dcam').classList.add('small');
  Object.assign(cam.el.style, { left: (W - w - 8) + 'px', top: '8px', width: w + 'px', height: h + 'px' });
  if (WINS.yap) Object.assign(WINS.yap.el.style, { left: (W - Math.max(w, 300) - 8) + 'px', top: (h + 16) + 'px', width: Math.max(w, 300) + 'px', height: Math.max(220, H - h - 24) + 'px' });
}

/* ---------------------------------------------------------
   THE DIVE: silhouette → zoom into her head → a warp of 0s and 1s → her mind is the wallpaper
   --------------------------------------------------------- */
function demoSilhouette(g) {
  const cv = $('.dcam-sil'); if (!cv) return;
  const img = $('#dcam-girl img'), x = cv.getContext('2d'), W = cv.width, H = cv.height;
  x.clearRect(0, 0, W, H); x.imageSmoothingEnabled = false; x.drawImage(img, 0, 0, W, H);
  x.globalCompositeOperation = 'source-in'; x.fillStyle = DCOL(g); x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'source-over';
  (DEMO_EYES[g] || []).forEach(([ex, ey]) => { x.fillStyle = '#fff'; x.fillRect(ex - 2, ey - 1, 5, 3); x.fillRect(ex - 1, ey - 2, 3, 5); });
}
// the tunnel: 0s and 1s rush past from the centre, faster and faster, then a flash
/* ---------- dive sounds ---------- */
function sfxNoiseBuf(sec) {
  const ctx = AU.ctx, n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
  return b;
}
// being pulled in: a vacuum whoosh that rises and tightens, over a low rumble
function sfxSuck(dur = 1.5) {
  const ctx = AU.ctx; if (!ctx || !AU.on) return;
  const t = ctx.currentTime + .02, out = ctx.createGain(); out.gain.value = 1; out.connect(AU.master);
  const ns = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); ns.buffer = sfxNoiseBuf(dur + .3);
  bp.type = 'bandpass'; bp.Q.value = 3; bp.frequency.setValueAtTime(220, t); bp.frequency.exponentialRampToValueAtTime(3800, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.32, t + dur * .85); g.gain.exponentialRampToValueAtTime(.0001, t + dur + .2);
  ns.connect(bp); bp.connect(g); g.connect(out); ns.start(t); ns.stop(t + dur + .3);
  const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(38, t); o.frequency.exponentialRampToValueAtTime(110, t + dur);
  og.gain.setValueAtTime(.0001, t); og.gain.exponentialRampToValueAtTime(.18, t + dur * .7); og.gain.exponentialRampToValueAtTime(.0001, t + dur + .1);
  o.connect(og); og.connect(out); o.start(t); o.stop(t + dur + .2);
}
// the flash: a soft white-out hit (a thump and a bright burst)
function sfxFlash() {
  const ctx = AU.ctx; if (!ctx || !AU.on) return;
  const t = ctx.currentTime + .01, out = ctx.createGain(); out.gain.value = 1; out.connect(AU.master);
  const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(40, t + .35);
  og.gain.setValueAtTime(.35, t); og.gain.exponentialRampToValueAtTime(.0001, t + .5); o.connect(og); og.connect(out); o.start(t); o.stop(t + .55);
  const ns = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), ng = ctx.createGain(); ns.buffer = sfxNoiseBuf(.8);
  hp.type = 'highpass'; hp.frequency.value = 2500; ng.gain.setValueAtTime(.22, t); ng.gain.exponentialRampToValueAtTime(.0001, t + .7);
  ns.connect(hp); hp.connect(ng); ng.connect(out); ng.connect(auVerb()); ns.start(t); ns.stop(t + .8);
}
// the warp: a tunnel of wind that rushes past, a riser that climbs, a sub drone, and binary chatter (bleeps)
// flickering by in stereo; ends in a bright landing (or, reversed, falls back down to a thud)
function sfxWarp(dur, reverse) {
  const ctx = AU.ctx; if (!ctx || !AU.on) return;
  const t = ctx.currentTime + .02, end = t + dur, out = ctx.createGain(); out.gain.value = 1; out.connect(AU.master);
  const lo = reverse ? 6000 : 300, hi = reverse ? 300 : 6000;
  // wind tunnel
  const ns = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain(); ns.buffer = sfxNoiseBuf(dur + .5);
  bp.type = 'bandpass'; bp.Q.value = 1.6; bp.frequency.setValueAtTime(lo, t); bp.frequency.exponentialRampToValueAtTime(hi, end);
  ng.gain.setValueAtTime(.0001, t); ng.gain.exponentialRampToValueAtTime(.3, t + .25); ng.gain.setValueAtTime(.3, end - .3); ng.gain.exponentialRampToValueAtTime(.0001, end + .3);
  ns.connect(bp); bp.connect(ng); ng.connect(out); ns.start(t); ns.stop(end + .4);
  // riser: three detuned saws, phasing, through an opening lowpass
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 6; lp.frequency.setValueAtTime(reverse ? 4000 : 400, t); lp.frequency.exponentialRampToValueAtTime(reverse ? 300 : 5000, end);
  const rg = ctx.createGain(); rg.gain.setValueAtTime(.0001, t); rg.gain.exponentialRampToValueAtTime(.06, t + .4); rg.gain.setValueAtTime(.06, end - .2); rg.gain.exponentialRampToValueAtTime(.0001, end + .2);
  lp.connect(rg); rg.connect(out);
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.setValueAtTime(2, t); lfo.frequency.linearRampToValueAtTime(14, end); lg.gain.value = 22; lfo.connect(lg); lfo.start(t); lfo.stop(end + .3);
  [-9, 0, 11].forEach(d => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.detune.value = d; lg.connect(o.detune);
    o.frequency.setValueAtTime(reverse ? 700 : 70, t); o.frequency.exponentialRampToValueAtTime(reverse ? 60 : 900, end); o.connect(lp); o.start(t); o.stop(end + .3); });
  // sub drone
  const sub = ctx.createOscillator(), sg = ctx.createGain(); sub.frequency.setValueAtTime(reverse ? 70 : 36, t); sub.frequency.exponentialRampToValueAtTime(reverse ? 32 : 72, end);
  sg.gain.setValueAtTime(.0001, t); sg.gain.exponentialRampToValueAtTime(.22, t + .3); sg.gain.exponentialRampToValueAtTime(.0001, end + .2); sub.connect(sg); sg.connect(out); sub.start(t); sub.stop(end + .3);
  // binary chatter: little square bleeps, two pitches (0 and 1), denser as it speeds up
  for (let k = t + .15; k < end - .1;) {
    const p = (k - t) / dur, prog = reverse ? 1 - p : p, o = ctx.createOscillator(), g = ctx.createGain(), pn = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    o.type = 'square'; o.frequency.value = (Math.random() < .5 ? 1200 : 1800) * (1 + prog * .8);
    g.gain.setValueAtTime(.0001, k); g.gain.linearRampToValueAtTime(.022, k + .004); g.gain.exponentialRampToValueAtTime(.0001, k + .035);
    o.connect(g); if (pn) { pn.pan.value = Math.random() * 1.6 - .8; g.connect(pn); pn.connect(out); } else g.connect(out);
    o.start(k); o.stop(k + .05);
    k += .11 - .08 * prog + Math.random() * .03;
  }
  // landing
  if (!reverse) {
    [[84, 0], [91, .05], [96, .1]].forEach(([m, d]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
      g.gain.setValueAtTime(.0001, end + d); g.gain.linearRampToValueAtTime(.05, end + d + .01); g.gain.exponentialRampToValueAtTime(.0001, end + d + 1.4);
      o.connect(g); g.connect(out); g.connect(auVerb()); o.start(end + d); o.stop(end + d + 1.5); });
  } else { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(90, end); o.frequency.exponentialRampToValueAtTime(35, end + .4);
    g.gain.setValueAtTime(.3, end); g.gain.exponentialRampToValueAtTime(.0001, end + .5); o.connect(g); g.connect(out); o.start(end); o.stop(end + .55); }
}
function demoWarp(g, ms = 2600, reverse = false) {
  return new Promise(res => {
    const cv = document.createElement('canvas'); cv.id = 'dwarp'; document.body.appendChild(cv);
    const W = cv.width = innerWidth, H = cv.height = innerHeight, x = cv.getContext('2d'), cx = W / 2, cy = H / 2, col = DCOL(g);
    const glyph = (ch, c) => { const s = document.createElement('canvas'); s.width = 48; s.height = 64; const y = s.getContext('2d'); y.font = 'bold 52px "Courier New", monospace'; y.textAlign = 'center'; y.textBaseline = 'middle'; y.shadowColor = c; y.shadowBlur = 10; y.fillStyle = c; y.fillText(ch, 24, 34); return s; };
    const G = [glyph('0', col), glyph('1', col), glyph('0', '#ffffff'), glyph('1', '#ffffff'), glyph('1', '#8fdcf7')];
    const P = Array.from({ length: 520 }, () => ({ x: (Math.random() - .5) * W * 2, y: (Math.random() - .5) * H * 2, z: Math.random() * 1 + .05, g: G[Math.random() * G.length | 0] }));
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    const t0 = performance.now(); let last = t0;
    if (AU.ctx && !REDUCED) { try { sfxWarp(ms / 1000, reverse); } catch (e) { } }
    const f = now => {
      const k = Math.min(1, (now - t0) / ms), dt = Math.min(.05, (now - last) / 1000); last = now;
      const sp = reverse ? .5 + (1 - k) * 2.6 : .4 + k * k * 4.2;
      x.fillStyle = `rgba(0,0,0,${.32 - k * .2})`; x.fillRect(0, 0, W, H);
      const gl = x.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W, H) * (.15 + k * .3)); gl.addColorStop(0, col + 'aa'); gl.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gl; x.fillRect(0, 0, W, H);
      P.forEach(p => {
        p.z += (reverse ? 1 : -1) * sp * dt; if (p.z <= .02 || p.z > 1.1) { p.z = reverse ? .03 : 1.05; p.x = (Math.random() - .5) * W * 2; p.y = (Math.random() - .5) * H * 2; }
        const sx = cx + p.x / p.z * .35, sy = cy + p.y / p.z * .35, s = Math.min(90, 10 / p.z); if (sx < -60 || sy < -60 || sx > W + 60 || sy > H + 60) return;
        x.globalAlpha = Math.min(1, (1.1 - p.z) * 1.6); x.drawImage(p.g, sx - s * .375, sy - s * .5, s * .75, s);
      });
      x.globalAlpha = 1;
      if (k > .86) { x.fillStyle = `rgba(255,255,255,${(k - .86) / .14})`; x.fillRect(0, 0, W, H); }
      if (k < 1) requestAnimationFrame(f);
      else { cv.classList.add('out'); setTimeout(() => cv.remove(), 600); res(); }
    };
    requestAnimationFrame(f);
  });
}
async function demoDive(g) {
  if (DCAM.diving) return; DCAM.diving = true;
  const b = $('#dcam-dive'); if (b) { b.disabled = true; b.classList.remove('ready'); }
  const girl = $('#dcam-girl'), stage = $('#dcam-stage'), A = ART[g] || { w: 82, h: 170 };
  const [bx, by] = DEMO_BRAIN[g] || [40, 16];
  // where her brain is on screen (before the camera moves)
  let brain = null;
  if (girl) { const r = girl.getBoundingClientRect(); brain = { x: r.left + bx / A.w * r.width, y: r.top + by / A.h * r.height }; }
  // 1. she becomes a shadow in her colour, with white eyes; the desktop starts to shake
  demoSilhouette(g); if (girl) girl.classList.add('sil'); if (stage) stage.classList.add('dim');
  SFX.glitch && SFX.glitch(.3);
  const loose = REDUCED ? [] : demoLooseThings();
  loose.forEach(el => el.classList.add('dv-shake'));
  SFX.rumble && SFX.rumble(.5);
  await wait(REDUCED ? 100 : 1300);
  // 2. the camera pushes into her head while everything on the desktop is pulled into it
  if (girl && stage) {
    const bx0 = demoGirlBox(), c = DCAM.cam || { s: 1, tx: 0, ty: 0 };
    if (bx0) {
      const px = bx0.left + bx / A.w * bx0.gw, py = bx0.top + by / A.h * bx0.gh, qx = c.tx + c.s * px, qy = c.ty + c.s * py, s2 = c.s * 6;
      stage.style.transformOrigin = '0 0'; stage.style.transition = '';
      stage.style.transform = `translate(${qx - s2 * px}px,${qy - s2 * py}px) scale(${s2})`; stage.classList.add('zoomfx');
    }
  }
  if (brain) demoSuck(loose, brain);
  if (!REDUCED) sfxSuck(1.5);
  await wait(REDUCED ? 100 : 1500);
  // 3. a flash, then the warp
  sfxFlash(); await demoFlash();
  await demoWarp(g, REDUCED ? 300 : 2600);
  // 4. her mind is the desktop now
  if (stage) { stage.classList.remove('zoomfx', 'dim'); demoCamFrame(false, 0); stage.style.transition = ''; }
  if (girl) girl.classList.remove('sil');
  { const ic = $('#icons'); if (ic) ic.style.zIndex = ''; }
  loose.forEach(el => { el.classList.remove('dv-shake'); if (el.classList.contains('win')) el.style.zIndex = ++zTop; else if (el === PIX.el) el.style.zIndex = ''; (el._suck || []).forEach(a => a.cancel()); el._suck = null; if (el.classList.contains('win')) el.hidden = true; });
  openWorld(g);
  demoFloatIcons(true);
  if (g !== 'ray' && S.day === 1) bossTip('map');
  DCAM.diving = false;
}
// desktop icons + every open window except the webcam
function demoLooseThings() {
  const ws = Object.keys(WINS).filter(k => k !== 'feed' && !WINS[k].el.hidden).map(k => WINS[k].el);
  return [...$$('#icons .dicon'), ...ws, ...(PIX.on && PIX.el ? [PIX.el] : [])];
}
// sucked into her head: each thing flies to the brain point, spinning and shrinking, one after another
function demoSuck(els, to) {
  const ic = $('#icons'); if (ic) ic.style.zIndex = 9000;
  els.forEach((el, i) => {
    if (el.classList.contains('win')) el.style.zIndex = 9001 + i; else if (typeof PIX !== 'undefined' && el === PIX.el) el.style.zIndex = 9100;
    const r = el.getBoundingClientRect(), dx = to.x - (r.left + r.width / 2), dy = to.y - (r.top + r.height / 2);
    const rot = (Math.random() < .5 ? -1 : 1) * (200 + Math.random() * 300), delay = 60 * i + Math.random() * 120;
    el.classList.remove('dv-shake');
    el._suck = [el.animate([
      { translate: '0 0', scale: '1', rotate: '0deg', opacity: 1, filter: 'none' },
      { translate: `${dx * .25}px ${dy * .25}px`, scale: '.85', rotate: `${rot * .15}deg`, opacity: 1, offset: .35 },
      { translate: `${dx}px ${dy}px`, scale: '.02', rotate: `${rot}deg`, opacity: .2, filter: 'blur(2px) brightness(2)' }],
      { duration: 900 + Math.random() * 250, delay, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' })];
  });
}
function demoFlash() {
  return new Promise(res => {
    const f = document.createElement('div'); f.className = 'dv-flash'; document.body.appendChild(f);

    f.animate([{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 1, offset: .55 }, { opacity: 0 }], { duration: REDUCED ? 120 : 520, easing: 'ease-out' }).onfinish = () => { f.remove(); res(); };
    setTimeout(res, REDUCED ? 60 : 240);   // the warp starts under the flash
  });
}
/* floating icons while diving: they bob and drift like things on water; the cursor pushes them */
const FLOAT = { on: false, raf: 0, st: {}, mx: -1e4, my: -1e4, vx: 0, vy: 0, t: 0 };
function demoFloatMove(e) { const now = performance.now(), dt = Math.max(8, now - (FLOAT.t || now - 16)); FLOAT.vx = (e.clientX - FLOAT.mx) / dt * 16; FLOAT.vy = (e.clientY - FLOAT.my) / dt * 16; if (FLOAT.mx < -1e3) FLOAT.vx = FLOAT.vy = 0; FLOAT.mx = e.clientX; FLOAT.my = e.clientY; FLOAT.t = now; }
function demoFloatIcons(on) {
  if (REDUCED) on = false;
  if (!on) {
    if (!FLOAT.on) return;
    FLOAT.on = false; cancelAnimationFrame(FLOAT.raf); document.removeEventListener('pointermove', demoFloatMove);
    $$('#icons .dicon').forEach(el => { el.animate([{ translate: el.style.translate || '0 0', rotate: el.style.rotate || '0deg' }, { translate: '0 0', rotate: '0deg' }], { duration: 900, easing: 'cubic-bezier(.3,1.3,.5,1)' }); el.style.translate = ''; el.style.rotate = ''; });
    FLOAT.st = {}; Object.values(WINS).forEach(w => { w.el.style.translate = ''; }); FLOAT.win = {}; return;
  }
  if (FLOAT.on) return;
  FLOAT.on = true; FLOAT.st = {}; FLOAT.win = {}; document.addEventListener('pointermove', demoFloatMove);
  let last = performance.now();
  const step = now => {
    if (!FLOAT.on) return;
    const dt = Math.min(3, (now - last) / 16.67); last = now;
    const dk = $('#desktop'), D = dk.getBoundingClientRect();
    $$('#icons .dicon').forEach((el, i) => {
      const key = el.dataset.id || i;
      let s = FLOAT.st[key];
      if (!s) {
        el.style.translate = ''; el.style.rotate = '';
        const r = el.getBoundingClientRect();
        const rx = D.left + 120 + Math.random() * Math.max(10, D.width - 240 - r.width), ry = D.top + 70 + Math.random() * Math.max(10, D.height - 160 - r.height);
        s = FLOAT.st[key] = { hx: r.left, hy: r.top, w: r.width, h: r.height, x: rx - r.left, y: ry - r.top, vx: (Math.random() - .5) * 1.2, vy: (Math.random() - .5) * 1.2, ph: Math.random() * 6.28, sp: .7 + Math.random() * .6, wx: Math.random() * 6.28, wy: Math.random() * 6.28 };
      }
      // slow wandering current + gentle bob
      s.wx += .004 * dt; s.wy += .0033 * dt;
      s.vx += Math.cos(s.wx + i) * .012 * dt; s.vy += Math.sin(s.wy + i * 1.7) * .012 * dt;
      // the cursor sweeps them like a hand through water
      const cx = s.hx + s.x + s.w / 2, cy = s.hy + s.y + s.h / 2, dx = cx - FLOAT.mx, dy = cy - FLOAT.my, d = Math.hypot(dx, dy), R = 110;
      if (d < R) { const k = (1 - d / R); s.vx += (dx / (d || 1)) * k * .9 * dt + FLOAT.vx * k * .12; s.vy += (dy / (d || 1)) * k * .9 * dt + FLOAT.vy * k * .12; }
      // water drag, speed cap
      s.vx *= Math.pow(.975, dt); s.vy *= Math.pow(.975, dt);
      const sp = Math.hypot(s.vx, s.vy); if (sp > 9) { s.vx *= 9 / sp; s.vy *= 9 / sp; }
      s.x += s.vx * dt; s.y += s.vy * dt;
      // stay on screen (above the taskbar), bounce softly off the edges
      const minX = D.left + 4 - s.hx, maxX = D.right - s.w - 4 - s.hx, minY = D.top + 4 - s.hy, maxY = D.bottom - s.h - 6 - s.hy;
      if (s.x < minX) { s.x = minX; s.vx = Math.abs(s.vx) * .6; } if (s.x > maxX) { s.x = maxX; s.vx = -Math.abs(s.vx) * .6; }
      if (s.y < minY) { s.y = minY; s.vy = Math.abs(s.vy) * .6; } if (s.y > maxY) { s.y = maxY; s.vy = -Math.abs(s.vy) * .6; }
      s.ph += .035 * s.sp * dt;
      const bob = Math.sin(s.ph) * 6, tilt = Math.sin(s.ph * .7 + 1) * 6 + s.vx * 1.5;
      el.style.translate = `${s.x.toFixed(1)}px ${(s.y + bob).toFixed(1)}px`; el.style.rotate = `${tilt.toFixed(1)}deg`;
    });
    const tt = now / 1000;
    for (const [id, w] of Object.entries(WINS)) {
      if (w.el.hidden || w.el.classList.contains('wallmode')) continue;
      const f = FLOAT.win[id] = FLOAT.win[id] || { ph: Math.random() * 6.28, sp: .7 + Math.random() * .4, ax: (Math.random() - .5) * 10, ay: 6 + Math.random() * 4 };
      const k = Math.sin(tt * f.sp * 1.1 + f.ph);   // one slow swing, shared by x and y: a straight up-down or diagonal line
      w.el.style.translate = `${(f.ax * k).toFixed(1)}px ${(f.ay * k).toFixed(1)}px`;
    }
    FLOAT.vx *= .8; FLOAT.vy *= .8;
    FLOAT.raf = requestAnimationFrame(step);
  };
  FLOAT.raf = requestAnimationFrame(step);
}
// gameplay as the wallpaper: the Fix-it window fills the desktop under the icons; webcam + chat stay on the right
function demoWallMode() {
  const fx = WINS.fixit; if (!fx) return;
  undock('fixit');
  fx.el.classList.add('wallmode');
  document.body.classList.add('dive-on');
  // every other window gets out of the way (minimised to the taskbar, straightened if the quake tipped it)
  for (const k of Object.keys(WINS)) { if (['fixit', 'feed', 'yap', 'music'].includes(k)) continue; const el = WINS[k].el; el.classList.remove('qk-fallen'); el.style.transform = ''; el.style.marginTop = ''; el.hidden = true; }
  renderTasks();
  if (WINS.music && !WINS.music.el.hidden) { WINS.music.tray = true; WINS.music.el.hidden = true; renderTasks(); renderTrayApps(); }   // MusicBox goes to the tray (still playing) so her mind has the screen
  demoCamSmall();
  const d = WINS.feed && WINS.feed.el.querySelector('.dcam'); if (d) d.classList.add('diving');
  for (const k of ['feed', 'yap']) if (WINS[k]) WINS[k].el.hidden = true;   // minimised: her mind gets the whole screen
  renderTasks();
}

/* ---------------------------------------------------------
   END OF A SESSION: out of her head, her file goes into Profiles, she says bye, Boss sends you to bed
   --------------------------------------------------------- */
const DEND = { busy: false };
async function demoSessionEnd(why) {
  if (DEND.busy || !S.session || S.session.g === 'ray') return;
  DEND.busy = true;
  const g = S.session.g;
  S.dayOver = true; dropSessionTalk();
  glitch('soft');
  await demoWarp(g, REDUCED ? 200 : 1000, true);
  demoFloatIcons(false);
  if (typeof owClose === 'function') owClose(); closeWin('fixit'); document.body.classList.remove('dive-on');
  // the webcam comes back, big, with the chat beside it
  const cam = WINS.feed; if (cam) {
    const dk = $('#desktop'), W = dk.clientWidth, H = dk.clientHeight, w = Math.min(560, W - 380), h = Math.round(w * .75) + 92, x = Math.max(110, Math.round((W - w - 360) / 2)), y = Math.max(8, Math.round((H - h) / 2) - 20);
    const d = cam.el.querySelector('.dcam'); if (d) d.classList.remove('small', 'diving');
    cam.el.hidden = false; if (WINS.yap) WINS.yap.el.hidden = false;
    Object.assign(cam.el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    if (WINS.yap) { placeWin('yap', x + w + 6, y, 340, h); dockWins('feed', 'yap'); }
    const db = $('#dcam-dive'); if (db) db.hidden = true;
    const hn = $('#dcam-hint'); if (hn) hn.textContent = '';
    focusWin('feed');
  }
  await wait(REDUCED ? 100 : 700);
  await demoFileIn(g);
  await wait(300);
  if (WINS.yap) focusWin('yap');
  runDialogue(seq('session', g, demoOutro(g, why), 'DEMO_SES_OUT'));
  refresh();
}
async function demoGirlLeaves() {
  const g = S.session && S.session.g; if (!g) return;
  const sys = t => { const m = { who: 'sys', text: t, t: clockStr() }; S.logs.session.push(m); appendMsg('session', m); };
  sys(TL(`*** ${GIRLS[g].name} left the chat ***`, `*** ${GIRLS[g].name} đã rời khỏi cuộc trò chuyện ***`));
  toast('Yappy Yappy', TL(`<b>${esc(GIRLS[g].name)}</b> closed the temp chat.`, `<b>${esc(GIRLS[g].name)}</b> đã đóng cửa sổ chat tạm.`));
  await demoWalk('out');
  demoCamNoise(true); await wait(REDUCED ? 100 : 500); demoCamNoise(false);
  const sc = $('#dcam-scr'); if (sc) sc.classList.remove('live');
  demoCamSay(TL('Patient disconnected.', 'Bệnh nhân đã ngắt kết nối.'));
  await wait(900);
  runDialogue(seq('session', 'boss', demoBossBye(g), 'DEMO_BOSS_OUT'));
}
async function demoBossLeaves() {
  const sys = t => { const m = { who: 'sys', text: t, t: clockStr() }; S.logs.session.push(m); appendMsg('session', m); };
  sys(TL('*** Boss left the chat ***', '*** Boss đã rời khỏi cuộc trò chuyện ***'));
  await wait(1200);
  DEND.busy = false;
  await closeSession();
  S.flags.bossFirstShift = true; S.dayOver = true;
  toast('DIVE OS', TL('Work day over. <b>Start ▸ Shut down</b> to rest.', 'Hết giờ làm. <b>Start ▸ Shut down</b> để nghỉ.'), () => toggleStart(true));
  checkpoint('pm'); refresh();
}

/* ---------------------------------------------------------
   PROFILES = a file holder at the end of a hospital bed. Each patient's file sticks out with her face on the tab;
   pull one out and it opens on its own.
   --------------------------------------------------------- */
const demoFiled = () => PLAYABLE.filter(g => S.filed && S.filed[g] && !(g === 'prim' && S.flags.prim_erased));
function demoProfiles(opts = {}) {
  S.flags.profNew = false; renderIcons();
  const draw = b => {
    const fs = demoFiled();
    b.innerHTML = `<div class="dpf"><div class="dpf-bed"><i class="dpf-rail"></i><i class="dpf-post l"></i><i class="dpf-post r"></i>
      <div class="dpf-holder"><div class="dpf-files">${fs.map((g, i) => `<button class="dpf-file${opts.drop === g ? ' drop' : ''}" data-g="${g}" style="--c:${DCOL(g)};--i:${i}" aria-label="${esc(GIRLS[g].name)} · ${TL('open file', 'mở hồ sơ')}"><span class="dpf-tab">${avHTML(g)}<b>${esc(GIRLS[g].name)}</b></span><span class="dpf-paper"><i></i><i></i><i></i></span></button>`).join('')}
        ${fs.length ? '' : `<p class="dpf-none">${TL('No patient files yet.', 'Chưa có hồ sơ bệnh nhân nào.')}</p>`}</div>
        <div class="dpf-front"><span>DIVE · ${TL('PATIENT FILES', 'HỒ SƠ BỆNH NHÂN')}</span></div><i class="dpf-clip l"></i><i class="dpf-clip r"></i></div></div></div>`;
    $$('.dpf-file', b).forEach(f => f.onclick = () => demoPullFile(f.dataset.g, f));
  };
  openWin('profiles', { title: 'Profiles', icon: 'id', w: 520, h: 420, x: 220, y: 50, render: (b, rec) => { addUpd(rec, () => draw(b)); draw(b); } });
}
function demoPullFile(g, el) {
  if (WINS['pfile:' + g]) { focusWin('pfile:' + g); return; }
  SFX.click(); if (el) el.classList.add('out');
  setTimeout(() => {
    const A = ART[g] || {}, md = (S.metDay && S.metDay[g]) || GIRLS[g].from;
    openWin('pfile:' + g, { title: `${GIRLS[g].id}.file`, icon: 'id', w: 360, h: 470, x: 300 + Math.random() * 60, y: 40, onClose: () => { const f = $(`.dpf-file[data-g="${g}"]`); if (f) f.classList.remove('out'); },
      render: b => { b.innerHTML = `<div class="dpf-doc" style="--c:${DCOL(g)}"><i class="dpf-doc-clip"></i><div class="dpf-doc-head"><b>DIVE</b><span>${TL('PATIENT FILE', 'HỒ SƠ BỆNH NHÂN')} · ${esc(GIRLS[g].id)}</span></div>
        <div class="dpf-doc-pic">${A.face ? `<img src="${A.face}" alt="">` : avHTML(g)}<span class="dpf-stamp">${TL('IN TREATMENT', 'ĐANG ĐIỀU TRỊ')}</span></div>
        <dl><dt>${TL('Name', 'Tên')}</dt><dd>${esc(GIRLS[g].name)}</dd><dt>${TL('Met on', 'Gặp vào')}</dt><dd>${TL('Day', 'Ngày')} ${md}</dd>
          <dt>${TL('Likes', 'Sở thích')}</dt><dd class="unk">?</dd><dt>${TL('Backstory', 'Quá khứ')}</dt><dd class="unk">?????</dd></dl></div>`; } });
  }, REDUCED ? 0 : 420);
}
// her file flies into the holder at the end of a session
async function demoFileIn(g) {
  S.filed = S.filed || {}; const fresh = !S.filed[g]; S.filed[g] = true;
  closeWin('profiles'); demoProfiles({ drop: fresh ? g : null });
  await wait(REDUCED ? 100 : 500);
  const tgt = $(`.dpf-file[data-g="${g}"]`);
  if (tgt && fresh && !REDUCED) {
    const r = tgt.getBoundingClientRect(), card = document.createElement('div'); card.className = 'dpf-fly'; card.style.setProperty('--c', DCOL(g));
    card.innerHTML = `<span class="dpf-tab">${avHTML(g)}<b>${esc(GIRLS[g].name)}</b></span><span class="dpf-paper"><i></i><i></i><i></i></span>`;
    Object.assign(card.style, { left: (innerWidth / 2 - r.width / 2) + 'px', top: (innerHeight / 2 - r.height) + 'px', width: r.width + 'px', height: r.height + 'px' });
    document.body.appendChild(card); SFX.pop && SFX.pop();
    await wait(600);
    Object.assign(card.style, { left: r.left + 'px', top: (r.top - 30) + 'px', transform: 'rotate(0deg) scale(1)' });
    await wait(700); card.remove();
    tgt.classList.remove('drop'); tgt.classList.add('land'); SFX.item(); toast('Profiles', TL(`<b>${esc(GIRLS[g].name)}</b>'s file was added.`, `Đã thêm hồ sơ của <b>${esc(GIRLS[g].name)}</b>.`));
  }
  await wait(REDUCED ? 100 : 1400);
  closeWin('profiles');
}

/* ---------------------------------------------------------
   NIGHTS: HR mails Newsie on night 1, Prim mails Pixie (always, as if layer 1 came off); no sleep before Pixie
   --------------------------------------------------------- */
function demoNightMail() {
  if (S.day === 1 && !S.flags.demoNewsMail) {
    S.flags.demoNewsMail = true;
    sendMail({ from: 'dive', subject: TL('HR · stay in the loop', 'Phòng Nhân sự · cập nhật tin tức'), body: TL(`Hi ${S.player ? S.player.name : 'Counsellor'},\n\nHR here. Counsellors who know what's going on outside do better work inside.\nPlease install Newsie.exe (attached) and keep up with the news.\n\n— DIVE Human Resources`, `Chào ${S.player ? S.player.name : 'bạn'},\n\nPhòng Nhân sự đây. Tư vấn viên nắm được chuyện bên ngoài thì làm việc bên trong tốt hơn.\nVui lòng cài Newsie.exe (đính kèm) để cập nhật tin tức.\n\n— Phòng Nhân sự DIVE`), atts: [{ kind: 'app', name: 'Newsie.exe' }] });
  }
  if (S.day === 1 && !S.flags.demoPixieMail) {
    S.flags.demoPixieMail = true; const R = REWARD.prim[1], dv = docVars('prim');
    setTimeout(() => sendMail({ from: 'prim', subject: TL(R.subject, R.subject_vi), body: tpl(TL(R.body, R.body_vi), dv), atts: (R.atts || []).map(a => ({ ...a })) }), 900);
  }
}
const demoPixieOwed = () => D12() && S.day === 1 && S.phase === 'night' && !(S.apps || []).includes('Pixie.exe');

/* ---------------------------------------------------------
   DAY 2 MORNING: Boss, then the earthquake
   --------------------------------------------------------- */
async function demoMorning2() {
  if (WINS.music && WINS.music.el.hidden) { WINS.music.tray = false; WINS.music.el.hidden = false; renderTasks(); renderTrayApps(); }
  if (S.apps.includes('MusicBox.exe') && !WINS.music) { openMusicBox(); MB.vibe = true; mbSave(); mbPlay(mbVibeTrack().id); }
  if (S.apps.includes('Pixie.exe') && typeof pixieOn === 'function' && !PIX.on) pixieOn();
  if (S.flags.demoQuake) { demoD2Ready(); return; }   // reloaded after the quake
  await wait(REDUCED ? 200 : 2200);
  openYap('boss'); const yp = WINS.yap; if (yp) placeWin('yap', Math.round($('#desktop').clientWidth * .34), 40, 520, 440);
  runDialogue(seq('boss', 'boss', [{ lines: [TL('Good morning, my favorite amnesiac! \\(^o^)/', 'Chào buổi sáng, người mất trí nhớ yêu thích của tôi! \\(^o^)/'), TL("Hope you got a good night's sleep last night.", 'Mong là tối qua cậu ngủ ngon.')] }], 'DEMO_QUAKE'));
}
function demoD2Ready() {
  S.flags.demoD2Ready = true; S.flags.ping = 'brain'; refresh();
  toast('Fix-it', TL('<b>Patient incoming.</b> Open Fix-it.', '<b>Bệnh nhân sắp đến.</b> Mở Fix-it nhé.'), () => openBrain());
}
async function demoBossTypingThenQuake() {
  const els = appendMsg('boss', { who: 'boss', text: '…', t: clockStr() }); els.forEach(e => e.classList.add('typing'));
  await wait(REDUCED ? 300 : 1700);
  els.forEach(e => e.remove());
  await demoQuake();
}
/* the quake: everything on the desktop shakes, then falls like real objects onto the taskbar */
const QK = { on: false, items: [], raf: 0 };
function qkFloor() { const r = $('#desktop').getBoundingClientRect(); return r; }
// the wallpaper splits: a new crack is drawn in fast, with a glassy snap
function demoCrackNow() {
  if (QK.cracked) return; QK.cracked = true; S.quakes++;
  drawCracks(); setDegrade && setDegrade();
  const svg = $('#cracks'), pl = svg && svg.querySelector('polyline:last-child');
  if (pl && pl.animate && !REDUCED) { const L = 400; pl.style.strokeDasharray = L; pl.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1)' }).onfinish = () => { pl.style.strokeDasharray = ''; }; }
  const ctx = AU.ctx; if (ctx && AU.on) {   // a glassy snap
    const t = ctx.currentTime + .005, out = ctx.createGain(); out.gain.value = 1; out.connect(AU.master);
    const n = Math.floor(ctx.sampleRate * .35), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const ns = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain(); ns.buffer = b; hp.type = 'highpass'; hp.frequency.value = 2200; g.gain.value = .35;
    ns.connect(hp); hp.connect(g); g.connect(out); ns.start(t);
    [3100, 4400, 5900].forEach((f, i) => { const o = ctx.createOscillator(), og = ctx.createGain(), tt = t + i * .025; o.frequency.value = f; og.gain.setValueAtTime(.05, tt); og.gain.exponentialRampToValueAtTime(.0001, tt + .25); o.connect(og); og.connect(out); o.start(tt); o.stop(tt + .3); });
  }
}
async function demoQuake() {
  if (QK.on) return; QK.on = true; QK.cracked = false;
  S.flags.demoQuake = true;   // S.quakes goes up when things hit the floor: that's when the wallpaper cracks
  try { if (MB.playing) mbPause(); } catch (e) { }
  // once MusicBox is back up (dragged by the player, or with Pixie), it plays again
  setTimeout(() => { const iv = setInterval(() => {
    const w = WINS.music; if (!w) return clearInterval(iv);   // closed instead: it stays quiet
    if (!w.el.hidden && w.el.offsetTop <= qkFloor().height * .58) { clearInterval(iv); if (!MB.playing) { MB.vibe = true; mbSave(); mbPlay(mbVibeTrack().id); } }
  }, 250); }, REDUCED ? 500 : 4600);
  const app = $('#app'); app.classList.remove('qk-big'); void app.offsetWidth; app.classList.add('qk-big');
  SFX.rumble(); setTimeout(() => SFX.rumble(), 1200); setTimeout(() => SFX.rumble(), 2300);
  const D = qkFloor();
  // the icons: physical stand-ins of each desktop icon (the real ones wait, hidden, in their places)
  const lay = document.createElement('div'); lay.id = 'qk-layer'; document.body.appendChild(lay);
  const icons = $$('#icons .dicon');
  QK.items = icons.map(ic => {
    const r = ic.getBoundingClientRect(), c = ic.cloneNode(true); c.classList.remove('ping', 'new'); c.classList.add('qk-ic'); c.removeAttribute('data-id'); c.dataset.qk = ic.dataset.id;
    Object.assign(c.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); lay.appendChild(c);
    return { kind: 'icon', el: c, id: ic.dataset.id, x: r.left, y: r.top, w: r.width, h: r.height, vx: 1.5 + Math.random() * 10, vy: -2 - Math.random() * 5, rot: 0, vr: (Math.random() - .5) * 18, rest: false };   // thrown off the shelf, scattering to the right
  });
  $('#icons').classList.add('qk-hide');
  // the windows that are open fall too, each one landing with its title bar just above the taskbar, tilted
  const wins = Object.entries(WINS).filter(([k, w]) => !w.el.hidden && k !== 'fixit').map(([k, w]) => ({ kind: 'win', id: k, el: w.el, x: w.el.offsetLeft, y: w.el.offsetTop, h: w.el.offsetHeight, vx: (Math.random() - .5) * 6, vy: -2, rot: 0, vr: (Math.random() - .5) * 6, rest: false, stop: D.height - 46 - Math.random() * 40, ang: (Math.random() < .5 ? -1 : 1) * (4 + Math.random() * 9) }));
  wins.forEach(w => w.el.classList.add('qk-fallen'));
  QK.items.push(...wins);
  // Pixie: dizzy, spinning, down she goes
  if (PIX.on && PIX.el) { PIX.mode = 'script'; PIX.qk = { vy: -4, vr: 18 }; PIX.el.classList.add('dizzy'); pixieSay('@_@', 99999); }
  const t0 = performance.now(); let last = t0;
  await new Promise(res => {
    const f = now => {
      const t = now - t0, dt = Math.min(2, (now - last) / 16.7); last = now;
      const shaking = t < 1300;
      if (!shaking && !QK.cracked && t > 1650) demoCrackNow();   // the first things land: the wallpaper cracks
      QK.items.forEach(it => {
        if (shaking) {   // rattling in place
          const j = 2 + t / 260;
          if (it.kind === 'icon') it.el.style.transform = `translate(${(Math.random() - .5) * j * 2}px,${(Math.random() - .5) * j}px) rotate(${(Math.random() - .5) * j * 3}deg)`;
          else it.el.style.transform = `translate(${(Math.random() - .5) * j * 1.6}px,${(Math.random() - .5) * j}px) rotate(${(Math.random() - .5) * j * .6}deg)`;
          return;
        }
        if (it.rest) return;
        it.vy += .55 * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt;
        if (it.kind === 'icon') {
          const floor = D.height - it.h + 4;
          if (it.x < 0) { it.x = 0; it.vx *= -.5; } if (it.x > D.width - it.w) { it.x = D.width - it.w; it.vx *= -.5; }
          if (it.y >= floor) { if (it.vy > 2.2) sfxCrash('icon', Math.min(1, it.vy / 12)); it.y = floor; it.vx *= .9; if (Math.abs(it.vy) < 2.2 && Math.abs(it.vx) < 1.5) { it.rest = true; it.vy = 0; it.rot = Math.round(it.rot / 90) * 90 * (Math.random() < .6 ? 0 : 1) + (Math.random() - .5) * 30; } else if (Math.abs(it.vy) >= 2.2) { it.vy *= -.38; it.vr *= .6; } else { it.vy = 0; it.vr *= .8; } }
          it.el.style.left = (D.left + it.x) + 'px'; it.el.style.top = (D.top + it.y) + 'px'; it.el.style.transform = `rotate(${it.rot}deg)`;
        } else {
          if (it.y >= it.stop) { if (it.vy > 2.5) sfxCrash('win', Math.min(1, it.vy / 14)); it.y = it.stop; if (Math.abs(it.vy) < 2.5) { it.rest = true; it.rot = it.ang; } else { it.vy *= -.3; it.vr *= .5; } }
          it.x = clamp(it.x, -it.el.offsetWidth * .4, D.width - it.el.offsetWidth * .6);
          it.el.style.left = it.x + 'px'; it.el.style.top = it.y + 'px'; it.el.style.transform = `rotate(${it.rest ? it.ang : clamp(it.rot, -14, 14)}deg)`;
        }
      });
      if (PIX.qk && PIX.el && !shaking) {   // Pixie spins down to the floor
        const fl = D.bottom - 96; PIX.qk.vy += .5 * dt; PIX.y += PIX.qk.vy * dt; PIX.rot = (PIX.rot || 0) + PIX.qk.vr * dt;
        if (PIX.y >= fl) { PIX.y = fl; PIX.qk.vy *= -.25; PIX.qk.vr *= .5; if (Math.abs(PIX.qk.vy) < 1) { PIX.qk.vy = 0; PIX.qk.vr = 0; PIX.rot = 90; } }
      } else if (PIX.qk && PIX.el && shaking) { PIX.x += (Math.random() - .5) * 6; PIX.rot = (PIX.rot || 0) + 20; }
      if (t < 4300) QK.raf = requestAnimationFrame(f); else res();
    };
    QK.raf = requestAnimationFrame(f);
  });
  app.classList.remove('qk-big');
  QK.items.filter(it => it.kind === 'win').forEach(it => { it.el.style.transform = `rotate(${it.ang}deg)`; it.el.style.left = it.x + 'px'; it.el.style.top = it.stop + 'px'; });
  QK.items.filter(it => it.kind === 'icon').forEach(it => { it.rest = true; it.y = Math.min(it.y, D.height - it.h + 4); it.el.style.top = (D.top + it.y) + 'px'; });
  postNews(QUAKE_NEWS[0].replace('{t}', clockStr()));
  S.flags.demoFallen = true;
  await wait(REDUCED ? 200 : 1800);
  demoPixieRecover();
}
// Pixie gets up, looks around, then tidies up: icons first, then she tries the windows
async function demoPixieRecover() {
  const P = PIX; if (!P.on || !P.el) { demoIconsHome(true); setTimeout(() => runDialogue(seq('boss', 'boss', demoQuakeTalk(), 'DEMO_D2_READY')), 1200); return; }
  pixieSay('@_@', 1); P.el.classList.remove('dizzy');
  const D = qkFloor(), y0 = P.y, t0 = performance.now();
  await qkTween(1600, k => { P.y = y0 - k * 220; P.x += Math.sin(k * 18) * 3; P.rot = 90 * (1 - k) + Math.sin(k * 20) * 18 * (1 - k); });   // wobbly flight up
  P.rot = 0; P.qk = null;
  for (const f of [-1, 1, -1]) { P.face = f; await wait(320); }
  pixieSay('!!', 1400); SFX.pop && SFX.pop(); await wait(900);
  // Boss writes again (whether or not you've found the chat yet)
  setTimeout(() => runDialogue(seq('boss', 'boss', demoQuakeTalk(), 'DEMO_D2_READY')), 600);
  await demoIconsHome(false);
  await demoPixieWindows();
}
function qkTween(ms, fn) { return new Promise(res => { const t0 = performance.now(); const f = now => { const k = Math.min(1, (now - t0) / ms); fn(ease(k)); if (k < 1) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); }); }
async function qkFlyTo(x, y, ms) { const P = PIX, x0 = P.x, y0 = P.y; P.face = x < x0 ? -1 : 1; await qkTween(ms || Math.max(350, Math.hypot(x - x0, y - y0) * 1.6), k => { P.x = x0 + (x - x0) * k; P.y = y0 + (y - y0) * k - Math.sin(k * Math.PI) * 30; }); }
// one icon at a time: she flies over, grabs it, lifts it slowly, carries it home and sets it down. Only then does that
// icon count as back (it shows in its real place); the others stay where they fell until she gets to them.
// a tiny fairy straining: a small voiced "nnngh" that trembles and rises, then a couple of sweat drops
// things hitting the floor: icons clack like little plastic cases; windows land with a heavy thud, a crunch and a rattle
let crashAt = 0;
function sfxCrash(kind, force = 1) {
  const ctx = AU.ctx; if (!ctx || !AU.on) return;
  const now = ctx.currentTime; if (kind === 'icon' && now - crashAt < .045) return; crashAt = now;
  const t = now + .005, out = ctx.createGain(); out.gain.value = .5 + force * .5; out.connect(AU.master);
  const nb = s => { const n = Math.floor(ctx.sampleRate * s), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; };
  if (kind === 'icon') {
    const f = 900 + Math.random() * 900, o = ctx.createOscillator(), g = ctx.createGain();   // a hollow plastic clack
    o.type = 'square'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .45, t + .06);
    g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.0001, t + .08); o.connect(g); g.connect(out); o.start(t); o.stop(t + .1);
    const ns = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain(); ns.buffer = nb(.06);
    bp.type = 'bandpass'; bp.frequency.value = 2500 + Math.random() * 2000; bp.Q.value = 2; ng.gain.setValueAtTime(.12, t); ng.gain.exponentialRampToValueAtTime(.0001, t + .05);
    ns.connect(bp); bp.connect(ng); ng.connect(out); ns.start(t); ns.stop(t + .07);
    return;
  }
  const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(38, t + .25);   // the thud
  g.gain.setValueAtTime(.45, t); g.gain.exponentialRampToValueAtTime(.0001, t + .35); o.connect(g); g.connect(out); o.start(t); o.stop(t + .4);
  const ns = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), ng = ctx.createGain(); ns.buffer = nb(.5);   // the crunch
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(5000, t); lp.frequency.exponentialRampToValueAtTime(600, t + .35); ng.gain.setValueAtTime(.3, t); ng.gain.exponentialRampToValueAtTime(.0001, t + .45);
  ns.connect(lp); lp.connect(ng); ng.connect(out); ns.start(t); ns.stop(t + .5);
  for (let i = 0; i < 6; i++) {   // bits rattling after it
    const tt = t + .06 + i * (.04 + Math.random() * .05), c = ctx.createOscillator(), cg = ctx.createGain(), f = 1400 + Math.random() * 2400;
    c.type = 'triangle'; c.frequency.setValueAtTime(f, tt); c.frequency.exponentialRampToValueAtTime(f * .6, tt + .04);
    cg.gain.setValueAtTime(.05 * (1 - i / 7), tt); cg.gain.exponentialRampToValueAtTime(.0001, tt + .05); c.connect(cg); cg.connect(out); c.start(tt); c.stop(tt + .06);
  }
}
// Pixie lifting something: a soft magic whoosh rising, with a sparkle on top (heavier = lower and slower)
function sfxLift(dur = .6, heavy = false) {
  const ctx = AU.ctx; if (!ctx || !AU.on) return;
  const t = ctx.currentTime + .01, out = ctx.createGain(); out.gain.value = 1; out.connect(AU.master);
  const n = Math.floor(ctx.sampleRate * (dur + .1)), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const ns = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain(); ns.buffer = b;
  bp.type = 'bandpass'; bp.Q.value = 4; bp.frequency.setValueAtTime(heavy ? 300 : 600, t); bp.frequency.exponentialRampToValueAtTime(heavy ? 1800 : 4000, t + dur);
  ng.gain.setValueAtTime(.0001, t); ng.gain.exponentialRampToValueAtTime(.12, t + dur * .6); ng.gain.exponentialRampToValueAtTime(.0001, t + dur + .05);
  ns.connect(bp); bp.connect(ng); ng.connect(out); ns.start(t); ns.stop(t + dur + .1);
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';   // a little rising "fwee"
  o.frequency.setValueAtTime(heavy ? 330 : 523, t); o.frequency.exponentialRampToValueAtTime(heavy ? 660 : 1568, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.05, t + .05); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .05);
  [0, .07, .14].forEach((dt, i) => { const c = ctx.createOscillator(), cg = ctx.createGain(), tt = t + dur * .75 + dt; c.frequency.value = [2093, 2637, 3136][i];   // sparkle
    cg.gain.setValueAtTime(.0001, tt); cg.gain.linearRampToValueAtTime(.03, tt + .005); cg.gain.exponentialRampToValueAtTime(.0001, tt + .25); c.connect(cg); cg.connect(out); c.start(tt); c.stop(tt + .3); });
}
function sfxStrain() {
  const ctx = AU.ctx; if (!ctx || !AU.on) return;
  const t = ctx.currentTime + .02, dur = .75, out = ctx.createGain(); out.gain.value = 1; out.connect(AU.master);
  const o = ctx.createOscillator(), trem = ctx.createOscillator(), tg = ctx.createGain(), g = ctx.createGain();
  o.type = 'sawtooth'; const f0 = 300 + Math.random() * 40;
  o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * 1.18, t + dur);
  trem.frequency.value = 11; tg.gain.value = f0 * .035; trem.connect(tg); tg.connect(o.frequency);
  const f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter(), m = ctx.createGain();
  f1.type = 'bandpass'; f1.frequency.value = 420; f1.Q.value = 5; f2.type = 'bandpass'; f2.frequency.value = 2300; f2.Q.value = 8;   // a closed "ng/uh" vowel
  o.connect(f1); o.connect(f2); f1.connect(m); f2.connect(m); m.gain.value = .5; m.connect(g);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.11, t + .08); g.gain.setValueAtTime(.11, t + dur - .15); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  g.connect(out); o.start(t); trem.start(t); o.stop(t + dur + .05); trem.stop(t + dur + .05);
  [.55, .85].forEach((d, i) => {                                   // sweat drops: a falling "plip"
    const p = ctx.createOscillator(), pg = ctx.createGain(), tt = t + d + Math.random() * .08;
    p.type = 'sine'; p.frequency.setValueAtTime(2000 - i * 300, tt); p.frequency.exponentialRampToValueAtTime(700, tt + .07);
    pg.gain.setValueAtTime(0, tt); pg.gain.linearRampToValueAtTime(.05, tt + .005); pg.gain.exponentialRampToValueAtTime(.0001, tt + .12);
    p.connect(pg); pg.connect(out); p.start(tt); p.stop(tt + .15);
  });
}
async function demoIconsHome(instant) {
  const icons = QK.items.filter(it => it.kind === 'icon');
  QK.placed = QK.placed || new Set();
  for (const it of icons) {
    const real = $(`#icons .dicon[data-id="${it.id}"]`), r = real ? real.getBoundingClientRect() : { left: it.x, top: it.y };
    if (!instant && PIX.on && PIX.el && !REDUCED) {
      let cx = parseFloat(it.el.style.left), cy = parseFloat(it.el.style.top);
      await qkFlyTo(cx - 30, cy - 96, null);                                    // over it
      await qkTween(380, k => { PIX.y = cy - 96 + 26 * k; });                    // down to grab
      pixieSay(pickRnd(['hup!', 'mm!', TL('got it', 'được rồi')]), 800); pixieDust(PIX.x + 48, PIX.y + 70, 6, 40); SFX.tick();
      it.el.classList.add('carried'); await wait(260); sfxLift(.65);
      const rot0 = parseFloat((/rotate\((-?[\d.]+)deg\)/.exec(it.el.style.transform) || [0, 0])[1]);
      await qkTween(650, k => {                                                  // lift, a little wobbly
        PIX.y = cy - 70 - 36 * k; it.el.style.top = (cy - 36 * k) + 'px';
        it.el.style.transform = `rotate(${rot0 * (1 - k * .6) + Math.sin(k * 14) * 4}deg)`; });
      cy -= 36;
      const x0 = PIX.x, y0 = PIX.y, tx = r.left - 30, ty = r.top - 106; PIX.face = tx < x0 ? -1 : 1;
      const rot1 = rot0 * .4, dist = Math.hypot(tx - x0, ty - y0);
      await qkTween(Math.max(1300, dist * 3.2), k => {                           // carry it home, slowly
        const bob = Math.sin(k * Math.PI * 5) * 4;
        PIX.x = x0 + (tx - x0) * k; PIX.y = y0 + (ty - y0) * k - Math.sin(k * Math.PI) * 20 + bob;
        it.el.style.left = (cx + (r.left - cx) * k) + 'px'; it.el.style.top = (cy + (r.top - 36 - cy) * k + bob) + 'px';
        it.el.style.transform = `rotate(${rot1 * (1 - k) + Math.sin(k * 11) * 5 * (1 - k)}deg)`; });
      await qkTween(450, k => { PIX.y = ty + 36 * k; it.el.style.top = (r.top - 36 + 36 * k) + 'px'; });   // set it down
      it.el.style.transform = 'none'; it.el.classList.remove('carried'); SFX.tick(); pixieDust(r.left + 40, r.top + 30, 5, 30);
    }
    it.el.remove(); QK.placed.add(it.id);
    if (real) real.classList.add('qk-placed', 'qk-back');
    if (!instant && !REDUCED) await wait(380);                                  // a breath before the next one
  }
  $('#icons').classList.remove('qk-hide'); QK.placed.clear(); $$('#icons .qk-placed').forEach(e => e.classList.remove('qk-placed'));
  const l = $('#qk-layer'); if (l) l.remove();
  QK.items = QK.items.filter(it => it.kind !== 'icon');
}
// the windows are too heavy for her: she tugs at each one until you drag it up (she helps while you drag)
async function demoPixieWindows() {
  const D = qkFloor();
  const low = it => WINS[it.id] && WINS[it.id].el === it.el && it.el.isConnected && !it.el.hidden && it.el.offsetTop > D.height * .58;
  for (const it of QK.items.filter(i => i.kind === 'win')) {
    if (!low(it)) { it.el.classList.remove('qk-fallen'); continue; }
    if (!PIX.on || !PIX.el) break;
    const at = () => ({ x: it.el.offsetLeft + D.left + Math.min(it.el.offsetWidth - 120, it.el.offsetWidth * .55), y: it.el.offsetTop + D.top - 78 });
    let p = at(); await qkFlyTo(p.x, p.y);
    pixieSay(TL('so heavy…', 'nặng quá…'), 1500); sfxStrain();
    const t0 = performance.now(); let helped = false;
    await new Promise(res => {
      const f = now => {
        if (!PIX.on || !PIX.el || !it.el.isConnected || it.el.hidden) return res();
        p = at(); const t = now - t0, dragging = it.el.offsetTop < D.height * .9 - 30 && it.el.offsetTop < it.stop - 12;
        if (dragging) helped = true;
        PIX.x = p.x + (helped ? 0 : Math.sin(t / 70) * 2); PIX.y = p.y + (helped ? -6 : -Math.abs(Math.sin(t / 110)) * 14);
        if (!helped) it.el.style.marginTop = (-Math.abs(Math.sin(t / 110)) * 3) + 'px';
        if (!helped && (t / 1700 | 0) !== ((t - 17) / 1700 | 0)) sfxStrain();   // straining, sweating
        if (!helped && (t / 3200 | 0) !== ((t - 17) / 3200 | 0)) pixieSay(pickRnd([TL('help? >_<', 'giúp với? >_<'), '^^;;', TL('nngh…', 'hự…'), TL('drag it with me!', 'kéo cùng mình đi!')]), 1600);
        if (!low(it)) { it.el.style.marginTop = ''; return res(); }
        requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    });
    it.el.classList.remove('qk-fallen'); it.el.style.marginTop = ''; sfxLift(.5, true);
    if (PIX.on) { pixieSay('\\(^o^)/', 900); pixieDust(PIX.x + 48, PIX.y + 50, 10, 60); SFX.pop && SFX.pop(); await wait(700); }
  }
  QK.items = []; QK.on = false; S.flags.demoFallen = false;
  if (PIX.on) { PIX.mode = 'fly'; PIX.until = 0; PIX.rot = 0; pixieSay('<3', 1400); }
}

/* ---------------------------------------------------------
   HOOKS (only in the demo)
   --------------------------------------------------------- */
if (!SURGERY) {   // the demo's hooks: always in the demo, and on days 1–2 of the main game (D12)
  const DS = () => !!(S.session && S.session.demo);
  const _startNightChat = startNightChat;
  startNightChat = function (g) {
    const custom = !D12() ? null : g === 'prim' && S.day === 1 ? demoNightPrim1 : g === 'trix' && S.day === 2 ? demoNightTrix2 : null;
    if (!custom) return _startNightChat(g);
    if (!canNightChat(g)) return;
    const c = nightConvo(g);
    S.night.chats++; S.night.with.push(g); if (c && c.id) { S.g[g].ntDone.push(c.id); S.g[g].nt = S.g[g].ntDone.length; }
    S.unread[g] = 0;
    runDialogue(seq(g, g, custom(), 'NONE')); renderBuddies(); renderIcons();
  };
  const _brief = briefDialogue;
  briefDialogue = function () {
    if (!D12()) return _brief();
    const steps = morningSteps(1), devil = TL('Speak of the devil.', 'Nhắc tào tháo là tào tháo tới.');
    const txt = l => (typeof l === 'string' ? l : Array.isArray(l) ? l[1] : (l && (l.text || l.t)) || '').replace(/^\{\w+\}/, '').trim();
    const i = steps.findIndex(st => (st.lines || []).some(l => txt(l) === devil));
    if (i >= 0) {
      const st = steps[i], j = st.lines.findIndex(l => txt(l) === devil);
      steps.length = i + 1; st.lines = st.lines.slice(0, j).concat([TL('Okay. First things first.', 'Rồi. Việc đầu tiên.'), TL('Open the Fix-it app.', 'Mở app Fix-it lên.')]); delete st.choices;
    }
    return seq('boss', 'boss', steps, 'BRIEF_DONE');
  };
  const _renderIcons = renderIcons;
  renderIcons = function () { if (D12() && S.flags && S.flags.ping === 'brain') S.flags.ping = null; _renderIcons(); if (QK.placed && QK.placed.size) QK.placed.forEach(id => { const e = $(`#icons .dicon[data-id="${id}"]`); if (e) e.classList.add('qk-placed'); }); };
  const _openBrain = openBrain;
  openBrain = function (...a) { return D12() ? demoFixit(...a) : _openBrain(...a); };
  if (DEMO) openProfiles = demoProfiles;   // the bed-end file holder with nothing unlocked: demo only
  const _openWorld = openWorld;
  openWorld = function (g) { _openWorld(g); if (DS()) demoWallMode(); };
  const _levelWon = sessionLevelWon;
  sessionLevelWon = function (...a) { if (!DS()) return _levelWon(...a); };   // no patient lines while you work (Boss's tips still play)
  const _layerOpened = sessionLayerOpened;
  sessionLayerOpened = async function (g, L) {
    if (!DS()) return _layerOpened(g, L);
    S.todayLayers++;
    await breakLayerFx(g, L);
    const R = REWARD[g] && REWARD[g][L];
    if (R && !(g === 'prim' && L === 1)) { const dv = docVars(g); (S.mailQueue = S.mailQueue || []).push({ from: g, subject: TL(R.subject, R.subject_vi), body: tpl(TL(R.body, R.body_vi), dv), atts: (R.atts || []).map(a => ({ ...a })) }); }   // Prim's Pixie comes tonight anyway
    save(); refresh();
    setTimeout(() => demoSessionEnd('done'), REDUCED ? 300 : 2600);
  };
  const _overload = overload;
  overload = function (...a) {
    if (!DS()) return _overload(...a);
    if (S.dayOver || S.phase !== 'day') return;
    S.dayOver = true; S.mins = DAY_END;
    const app = $('#app'); app.classList.remove('jolt'); void app.offsetWidth; app.classList.add('jolt'); setTimeout(() => app.classList.remove('jolt'), 700);
    SFX.overload(); glitch('hard');
    if (typeof owOverloaded === 'function') owOverloaded();
    setTimeout(() => demoSessionEnd('tired'), REDUCED ? 200 : 1300);
    refresh();
  };
  const _endEarly = endSessionEarly;
  endSessionEarly = function (...a) { if (!DS()) return _endEarly(...a); if (!S.active) demoSessionEnd('early'); else { dropSessionTalk(); demoSessionEnd('early'); } };
  const _startShutDown = startShutDown;
  startShutDown = function () {
    if (S.phase === 'day' && DS()) { if (!DEND.busy) demoSessionEnd('early'); return; }
    if (S.phase === 'night' && demoPixieOwed()) { shutRefuse(); return; }
    return _startShutDown();
  };
  const _shutDown = shutDown;
  shutDown = async function () { if (demoPixieOwed()) { shutRefuse(); return; } return _shutDown(); };
  const _beginMorning = beginMorning;
  beginMorning = async function () {
    if (S.day !== 2 || !D12()) return _beginMorning();
    S.phase = 'day'; S.mins = DAY_START; S.dayOver = false; S.todayLayers = 0; S.todayFixed = []; S.todayWorked = [];
    S.night = { chats: 0, with: [], bossPending: false, bossDone: false };
    checkpoint('am'); closeWorkWins(); applyAtmos(); refresh();
    await lockScreen('Good morning');
    demoMorning2();
  };
  // MusicBox opens straight away after login (no boot popup), so day 2 starts with it already on screen
  const _autoMB = autoMusicBox;
  autoMusicBox = function (...a) { if (!D12()) return _autoMB(...a); if (S.apps && S.apps.includes('MusicBox.exe') && !WINS.music) { openMusicBox(); if (WINS.music && S.day !== 2) { WINS.music.el.hidden = true; renderTasks(); } if (MB.vibe && !MB.playing && !(S.day === 2 && S.flags.demoQuake)) mbPlay(mbVibeTrack().id); } };
  const _goNight = goNight;
  goNight = async function () { await _goNight(); if (S.phase === 'night' && D12()) demoNightMail(); };
  const _newPatients = newPatientsToday;
  newPatientsToday = function (...a) { if (!D12()) return _newPatients(...a); };   // days 1–2 introduce each girl through the webcam
}
// demo triggers at the end of a scripted talk
function demoTrigger(t) {
  if (t === 'DEMO_DIVE_READY') demoDiveReady();
  else if (t === 'DEMO_SES_OUT') demoGirlLeaves();
  else if (t === 'DEMO_BOSS_OUT') demoBossLeaves();
  else if (t === 'DEMO_QUAKE') demoBossTypingThenQuake();
  else if (t === 'DEMO_D2_READY') demoD2Ready();
  else if (t === 'DEMO_APPT') setTimeout(() => demoArrive(DEMO_PATIENT[S.day] || 'prim'), REDUCED ? 100 : 1200);
}
