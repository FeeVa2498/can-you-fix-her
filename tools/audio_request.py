# Can You Fix Her — audio request sheet for the sound designer (English)
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule

F = 'Arial'
PINK, LAV, INK, SOFT = 'FF8CC6', 'B693EF', '4A2D6E', 'FFF0F7'
thin = Side(style='thin', color='E3C6DD'); BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
H = lambda: Font(name=F, bold=True, color='FFFFFF', size=11)
HF = PatternFill('solid', fgColor=INK)

G = ['1. Music', '2. Stingers & jingles', '3. OS & UI', '4. Chat & notifications', '5. Gameplay: map', '6. Gameplay: puzzles (anomalies)',
     '7. Surgery prototype (session intensity)', '8. Apps', '9. Story events & cutscenes', '10. Ending', '11. Ambience']

# (group, area, name, when it plays, description & direction, variations, files, length, loop, priority, current placeholder)
R = [
# ---------- 1. MUSIC ----------
(0,'Desktop (day)','Desktop Lull','MusicBox in Vibe mode while you are on the desktop during the day, nothing else going on.','Cozy, slightly lonely lo-fi for a pastel Y2K computer. Soft electric piano / triangle-wave chords, warm sub bass, a few music-box twinkles. Feels like an empty office at 10 am. Calm, but leave a hint that something is off (a detuned note now and then). ~72 BPM.','Seamless loop','1','1:30–2:30','Yes','P1','Live WebAudio synth (code), 4-chord loop, 72 BPM'),
(0,'Fix-it map','Memory Lane','Vibe mode while you walk a girl\'s brain map (the 3D floating maze) between anomalies.','Exploration in someone\'s head. Bright chiptune arpeggios (square waves), light hats, steady pulse, a little dreamy and curious. Should invite you forward without stress. ~104 BPM.','Seamless loop','1','1:30–2:30','Yes','P1','Live synth (code), square arpeggios, 104 BPM'),
(0,'Anomaly (puzzle)','Projector Dream','Inside an anomaly (the 3D puzzle in PROJECT3D.EXE), in the story and in the Test chamber. The track you hear the most.','Focus music for puzzle solving. Vaporwave / synthwave with a sunset-grid feel, mid tempo, hypnotic, not distracting; must survive being looped for 20+ minutes. Leave room for SFX (no busy high end). Should be able to sit under the girl\'s chat and the heartbeat of the Surgery layer (see group 7).','Seamless loop; ideally also 3 intensity stems (see M015)','1','2:00–3:00','Yes','P1','audio/projector_bgm.mp3 (stock track, to be replaced)'),
(0,'Night','Night Messages','Vibe mode at night ("Shift over"), while Boss and the girls message you on Yappy Yappy.','Late-night chat. Sparse sine pads, soft bass, a little warmth and a little sadness, like texting someone at 2 am. Slow, ~64 BPM. Intimate.','Seamless loop','1','1:30–2:30','Yes','P1','Live synth (code), 64 BPM'),
(0,'Boss chat','Boss on Holiday','Vibe mode while Boss (r.admin) is talking to you.','Boss acts carefree and talks about travelling, but has never left her city. Breezy bossa / lounge / city-pop with a fake-holiday feel: sunny on top, slightly hollow underneath. ~120 BPM. The tracklist credits it to "r.admin".','Seamless loop','1','1:30–2:00','Yes','P1','Live synth (code), 120 BPM'),
(0,'Anomaly / map, low stamina','Overclock','Vibe mode when the girl\'s stamina is at 15 % or less.','Tense, overheating machine. Fast 16th-note square arpeggio, four-on-the-floor kick, sawtooth bass, ~136 BPM. Panicky but still musical. Should feel like the computer and the patient are both at their limit.','Seamless loop','1','1:00–1:30','Yes','P1','Live synth (code), 136 BPM'),
(0,'MusicBox playlist (hidden)','"ribbon static (for me)" by p.','Unlocks in MusicBox\'s playlist the day after the Showcase (day 13). Prim wrote it for herself. Never picked by Vibe mode: you find it if you look.','Diegetic song written by Prim on a cheap keyboard with three broken keys (those three notes are missing or taped down and click). A music-box waltz in 3/4, fragile, home-made, slightly out of tune. ~84 BPM. No vocals (or wordless humming at most).','Loop','1','1:30–2:00','Yes','P2','Live synth (code), music-box waltz'),
(0,'MusicBox playlist (hidden)','"fourteen boards (for trix)" by p.','Same as above, Prim\'s song for Trix.','For Trix (mathematician, chess grandmaster, OCD): a ticking clock, exact precise arpeggios, a chess clock feel. Same broken-keyboard instrument as the other "p." songs. ~112 BPM.','Loop','1','1:30–2:00','Yes','P2','Live synth (code)'),
(0,'MusicBox playlist (hidden)','"house edge (for paige)" by p.','Same as above, Prim\'s song for Paige.','For Paige (gambler, afraid of being left): a slow habanera on a low cheap organ, smoky casino at 4 am, lonely. ~76 BPM. Same broken-keyboard instrument family.','Loop','1','1:30–2:00','Yes','P2','Live synth (code)'),
(0,'MusicBox playlist (hidden)','"gray day cadence (for vel)" by p.','Same as above, Prim\'s song for Vel.','For Vel (military geek, bipolar "gray days"): a bright little march that turns minor and gray halfway, then back. ~120 BPM. Same broken-keyboard instrument family.','Loop','1','1:30–2:00','Yes','P2','Live synth (code)'),
(0,'Finale','The last music','Starts when Ray\'s map opens on day 15 and never stops or restarts: through her levels, 20 memory cutscenes, the reveal (it swells on the black screen with "Yes"), the last desktop and Ori waking up, to the end card.','The emotional core of the game. Solo piano (maybe a soft string pad later), sad, tender, forgiving; a goodbye letter. Must loop without anyone noticing over 10–15 minutes, so avoid an obvious ending phrase. A gentler, more hopeful variation for the very end (Ori wakes) would be ideal.','Loop + optional "Ori wakes" ending version','1–2','3:00–4:00','Yes','P1','audio/sad_past.mp3 ("Sad Past" by Silent Partner, YouTube Audio Library, to be replaced)'),
(0,'Setup / launch menu','DIVE OS Setup','First launch: the "DIVE OS Setup" language window and the launch menu (Continue / New game / Test chamber) on the hosted build.','Short, cute, slightly uncanny OS setup loop, like a Windows 98 installer that is a bit too friendly. Soft, quiet, not a "title theme".','Seamless loop','1','0:45–1:15','Yes','P2','None (silent)'),
(0,'Day 15','Reckoning drone','Day 15 morning: the desktop is desaturated, all four girls are gone and Boss is revealed as Ray, before the last music starts.','Near-silence. A low, unsettling drone / room tone with a faint detuned echo of Desktop Lull far away. The player should feel the computer is empty.','Seamless loop','1','1:00–2:00','Yes','P2','None (silent)'),
(0,'Demo','Demo end card','Demo build only: the "Thanks for playing the demo" card with the Wishlist on Steam button.','Short warm loop or a one-shot that settles into a quiet loop. Hopeful with a hint of mystery (the full game has secrets).','Loop','1','0:30–1:00','Yes','P3','None'),
(0,'Anomaly (puzzle)','Projector Dream — intensity stems','For the louder session (group 7): the anomaly music reacts to the girl\'s stamina and stress.','Three stems of M003 that line up bar for bar: calm (full stamina), tense (≤50 %: more percussion, filtered bass), critical (≤20 %: distorted layer, faster hats, heartbeat-like kick). The game crossfades or switches between them.','3 stems, same length and tempo','3','= M003','Yes','P2','None'),

# ---------- 2. STINGERS & JINGLES ----------
(1,'Anomaly','Anomaly cleared','You solve an anomaly (puzzle win).','Short rising sparkle, relief. Pastel and satisfying, but not triumphant: you just took something from her (the "anomalies" are secretly her will to live). 5-note rising arpeggio now.','3 variations','3','0.6–1.0 s','No','P1','Code synth: C-E-G-C-E arpeggio'),
(1,'Map','Key collected','The first time you clear an anomaly you get one of her keys; a key flies to the counter.','Tiny bright "ting" with a glassy tail, three quick notes.','2 variations','2','0.3–0.5 s','No','P1','Code synth: 3-note triangle'),
(1,'Map','Layer gate opens (layer broken)','You walk into a gate with enough keys: a layer of her mind comes off.','The big moment of each session: low rumble, two doors sliding apart, then a rising chord. Should feel like a lock in someone\'s head giving way: rewarding and a little guilty.','1 per layer (3)','3','1.5–2.5 s','No','P1','Code synth: noise rumble + 5-note chord'),
(1,'Session','Stamina out (overload)','Her stamina hits 0: the session locks and closes.','A CRT power surge: a thump, a falling whine, static, a dead hum. The machine and the patient both give out.','1','1','1.0–1.5 s','No','P1','Code synth: thump + falling saw whine + static'),
(1,'Night','Shift over','Day ends: the screen goes to the lock screen "Shift over".','Soft OS log-off jingle, tired, 3–4 notes.','1','1','1–2 s','No','P2','None'),
(1,'Morning','Login / new day','Lock screen → desktop at the start of each day.','Cheerful-ish DIVE OS login jingle (think Windows 98 startup made cute and pastel). Should get slightly more worn / detuned over the 14 days if possible.','1 + optional "worn" version','1–2','2–3 s','No','P2','None'),
(1,'Night','Shut down','Start ▸ Shut down goes through at night.','Short power-down: a soft descending chime and a CRT turning off (click + high whine fading).','1','1','1–2 s','No','P2','None'),

# ---------- 3. OS & UI ----------
(2,'Everywhere','Click','Every button, menu item, icon, tab (the most used sound in the game).','Small, soft, plasticky mouse/button click. Must not tire the ear after thousands of plays. Very short.','4 variations (random)','4','30–60 ms','No','P1','Code: filtered noise burst 16 ms'),
(2,'Everywhere','Tick','Tiny selections: toggles, list choices, unit buttons, each Morse letter decoded, level editor tools.','Even smaller than Click: a crisp tick.','3 variations','3','20–40 ms','No','P1','Code: noise burst 7 ms'),
(2,'Everywhere','Pop','Small popups: Pixie\'s emote menu, little reveal moments.','Cute bubbly pop, two quick notes.','2 variations','2','0.1–0.2 s','No','P1','Code: two square blips'),
(2,'Everywhere','Denied / wrong','Wrong answer to a question, rule violation, Hint not available, a locked thing.','Low short buzz. Negative but not harsh; it\'s a computer saying no.','2 variations','2','0.2 s','No','P1','Code: 130 Hz sawtooth 0.22 s'),
(2,'OS','OS error','Name Easter eggs in the avatar creator (the window shakes), Shut down refused ("Your work is being monitored. There\'s still work to finish").','Classic OS "nope" error: two falling square tones. Retro, recognisable.','1','1','0.3 s','No','P1','Code: 660 Hz → 440 Hz square'),
(2,'OS','Window open / close / minimize','Opening, closing and minimizing app windows.','Short soft whooshes/clicks, Y2K OS style. Open = small rise, close = small fall, minimize = quick swish.','3 sounds','3','0.1–0.25 s','No','P2','None'),
(2,'OS','App boot','Every app shows a themed boot popup for 2–3 s before it opens.','Generic short boot chirp + disk activity. Per-app versions are in group 8 (optional).','2 variations','2','0.5–1.5 s','No','P2','None'),
(2,'OS','Install wizard','Installing an app from a mail attachment: Welcome → Next → copying files → Finish.','Copying-files loop (soft HDD ticks) + a "Finish" ding.','loop + ding','2','loop 2 s / ding 0.5 s','Loop part','P2','None'),
(2,'OS','Toast notification','Small notification toasts (keys received, profile updated, DIVE OS warnings).','Soft, neutral notification. Different from the chat chime.','2 variations','2','0.2–0.4 s','No','P2','None'),
(2,'OS','Glitch (soft / hard)','The screen tears: soft = small glitches (scans, hints, layer breaks), hard = big story glitches.','Digital corruption: bit-crushed noise, a random square tone. Soft is short and subtle; hard is longer and aggressive. A few random variations so it never repeats exactly.','soft ×3, hard ×3','6','soft 0.2–0.4 s / hard 0.8–1.2 s','No','P1','Code: noise + random square tone'),
(2,'Avatar creator','Avatar creator UI','"Choose desired appearance" (day 0): swatch picks, Randomize, Confirm, then "Creating avatar…" and "Overriding memor…" ending in black.','Swatch pick = soft tick; Randomize = slot-machine shuffle; Confirm = OS accept; Creating avatar = processing hum; Overriding memor… = the hum cuts into a harsh glitch and silence. The same window is replayed in the finale, so it must work in both.','5 sounds','5','0.1–3 s','Hum loops','P1','Click / glitch only'),
(2,'Settings','Wallpaper change','Settings ▸ Wallpaper, picking a new background.','Soft "swoosh + sparkle".','1','1','0.4 s','No','P3','Click'),

# ---------- 4. CHAT & NOTIFICATIONS ----------
(3,'Yappy Yappy','New message (chime)','A character writes to you in a chat that is not open, and every line the girl writes in the temp chat while you play.','Bright two-note chime. The most frequent notification: friendly, short, cuts through music without being shrill.','3 variations (or one per character: Boss, Prim, Trix, Paige, Vel)','3–5','0.3–0.6 s','No','P1','Code: 1046 Hz + 1568 Hz chime'),
(3,'Yappy Yappy','Phone vibrate','Yappy pings you (Boss\'s first message, girls asking things); repeats every 2.6 s while chats are unread.','A phone on a desk buzzing: six short pulses. Must loop politely without being annoying.','1','1','0.5 s','No','P1','Code: six 95 Hz pulses'),
(3,'Yappy Yappy','Typing / message sent','Your answer is sent; the "…" typing indicator.','Soft keyboard-typing burst for the other side typing (optional) and a small send "whoop" for your message.','2 sounds','2','0.2–1 s','Typing loops','P3','None'),
(3,'DiveMail','New mail','(By design mail is silent: the DiveMail icon only shakes.) Listed so it isn\'t made by mistake.','Not needed for now.','—','0','—','—','—','None (silent on purpose)'),
(3,'Night chats','Timed question','A girl asks a question with a 30 s bar (Paige\'s coin rates, Vel\'s Morse, Trix\'s tarot reading); also the 12 s answer bar in group 7.','Clock tick loop that speeds up in the last 5 s, plus a "time\'s up" blip.','tick loop + time\'s up','2','loop 1 s / 0.3 s','Tick loops','P2','Buzz only'),

# ---------- 5. GAMEPLAY: MAP ----------
(4,'Fix-it map','Step (roll)','Every step of the cube on her brain map; pitch rises along the path.','Short soft tone/thump of a cube rolling onto a glass tile. Currently pitched up a semitone per step (12 steps). Deliver a pitched set or one sound we can pitch.','12 pitched or 1 neutral + 2 variations','3–12','60–120 ms','No','P1','Code: triangle tone, rising pitch'),
(4,'Fix-it map','Bump','Walking into a wall, a locked anomaly or a closed gate.','Dull plastic bonk, short.','2 variations','2','80–120 ms','No','P1','Code: 90 Hz square + noise'),
(4,'Fix-it map','Enter anomaly (dive in)','Pressing Enter on a glowing anomaly tile: the projector opens it.','A dive: quick whoosh down + digital "projector on" shimmer.','1','1','0.6–1 s','No','P2','Link + soft glitch'),
(4,'Fix-it map','Back to map','Leaving an anomaly (Esc / ◂ Map).','The reverse of the dive, lighter.','1','1','0.4 s','No','P3','None'),
(4,'Session start','Magnifier neural scan','Start of each session: Magnifier.exe scans her brain until LOCK reaches 100 %, then projects into the map.','Medical scanner sweep + rising data chatter, ending in a "lock" beep. Clinical with a cute OS skin.','scan loop + lock beep','2','loop 2 s / 0.3 s','Scan loops','P1','None'),
(4,'Ray\'s map (finale)','Gate shatter','On Ray\'s map (day 15) a gate and the final wall burst into ~46 shards instead of sliding open.','Glass shattering + falling shards + a glitchy chord. Sad and violent at once.','1','1','1.0–1.5 s','No','P1','Code: noise + falling square notes'),
(4,'Ray\'s map (finale)','Locked gate bounce','Bumping a gate whose folder isn\'t deleted yet: Ray\'s doubt appears as a subtitle.','A low heartbeat-like thud and a cold airy swell under the subtitle (no voice).','2 variations','2','1 s','No','P2','Bump'),

# ---------- 6. PUZZLES ----------
(5,'Anomaly','Box move','Every move of a box (all boxes move at once on one key).','Soft roll/slide of a pastel cube on glass. Lots of plays: keep it gentle. Pitched like Step.','pitched set or 3 variations','3','60–120 ms','No','P1','Code: Step tone'),
(5,'Anomaly','Long move / portal / rope pull','A box teleports through a portal, slides a long way on an arrow tile, or a rope box lays more than one tile at once.','Two bright notes with a zap, like a link being made.','portal / arrow slide / rope (3)','3','0.15–0.4 s','No','P1','Code: two triangle notes'),
(5,'Anomaly','Landmine countdown + explosion (Prim)','Prim\'s landmine boxes count down with each move; at 0 they explode ("✹ BOOM ✹", level lost).','Each count = small tense tick (higher as it gets low); explosion = cartoonish pastel boom with a glitch tail, painful but not gory.','tick + boom ×2','3','tick 50 ms / boom 0.8–1.2 s','No','P1','Code: glitch + buzz'),
(5,'Anomaly','No more moves / out of moves','No box can move any more, or Paige/Vel used up their move limit.','A machine jamming / winding down, then a short glitch.','2 variations','2','0.5–0.8 s','No','P1','Code: glitch + buzz'),
(5,'Anomaly','Rule violation','A broken rule on line-style panels ("RULE VIOLATION").','Sharp double buzz.','1','1','0.3 s','No','P2','Buzz'),
(5,'Anomaly','Switch / door','Stepping on a coloured switch: coloured doors (light walls) rise or fall.','Click of a switch + a glassy wall swishing up/down. A two-colour switch should be heard swapping.','switch + door up + door down','3','0.2–0.5 s','No','P1','Code: 4-note item jingle'),
(5,'Anomaly','Light on / off','A box enters a light tile: it toggles on (or off).','On = soft warm "fwip" of a lamp; off = the same reversed. Many in a row on "light the whole room" panels: musical if possible (pitch up).','on + off','2','80–150 ms','No','P2','None'),
(5,'Anomaly','Number tile','Trix\'s number tiles: a side lamp lights when rope touches it; the plate turns green (right) or red (over).','Tiny brass "tink" per lamp; a pleasant chord when right, a sour one when over.','lamp + right + over','3','0.1–0.4 s','No','P2','None'),
(5,'Anomaly','Rope','Trix\'s rope box lays rope behind it.','Soft rope/cord being pulled across glass, short.','3 variations','3','0.1–0.2 s','No','P2','None'),
(5,'Anomaly','Cracked tile / glass floor (Vel)','A cracked tile falls once you leave it; Vel\'s glass tiles crack the first time and fall the second.','Crack = sharp glass crack; fall = glass breaking + falling into the void (short whoosh down).','crack + fall','2','0.3–0.8 s','No','P2','None'),
(5,'Anomaly','Arrow tile / rocket box','A box slides to the end of the line on an arrow tile; a rocket box flies until it hits something.','Arrow = smooth slide; rocket = small rocket ignition + whoosh + thud on impact.','slide + rocket + impact','3','0.3–0.8 s','No','P2','None'),
(5,'Anomaly','Paint tile','A box rolls onto a paint tile and changes colour.','Wet "splat" with a sparkle.','1','1','0.2 s','No','P3','None'),
(5,'Anomaly','Dice (Paige)','Paige\'s die rolls tile to tile and stamps the bottom face on white tiles; a right number turns green, a wrong one red.','Roll = wooden/plastic die tumble on felt; stamp = rubber stamp; right = soft chime, wrong = soft buzz.','roll ×3, stamp, right, wrong','6','0.1–0.3 s','No','P2','None'),
(5,'Anomaly','Undo / reset','Z (undo, unlocked by Prim\'s tracing paper) and R (restart).','Undo = short tape rewind chirp; reset = a longer rewind with a "snap" back.','undo + reset','2','0.2–0.6 s','No','P2','Code rewind (unused)'),
(5,'Anomaly','Solution replay','A spent Solution plays the answer back step by step.','Ghostly version of Box move (softer, with reverb).','1','1','0.1 s','No','P3','Step'),

# ---------- 7. SURGERY PROTOTYPE ----------
(6,'Session (Surgery prototype)','Heartbeat','The girl\'s heartbeat follows her stamina: 68 BPM when fresh, up to ~170 BPM near 0, spikes when you fail. Plays on every beat.','A real-sounding but stylised heartbeat (lub-dub), felt more than heard. Deliver separate lub and dub, or single beats at 3 intensities (calm / stressed / critical) so the game can play them at any tempo.','3 intensities (lub + dub each)','6','0.3 s each','No (triggered per beat)','P1','Code: two low sine thumps'),
(6,'Session (Surgery prototype)','ECG beep & flatline','The heart monitor in the Fix-it top bar; flatline when stamina runs out.','Hospital monitor beep (optional per beat, very quiet) and a long flatline tone. The flatline must cut through everything.','beep + flatline','2','beep 0.1 s / flatline 2–3 s','No','P1','Code: 980 Hz sine 2.2 s'),
(6,'Session (Surgery prototype)','Fail quake (books off a shelf)','On a fail the screen jolts and the desktop icons are knocked off their places like books falling off a shelf, then slide back.','Short earthquake jolt + a clatter of small objects (plastic icons, books) falling and settling; then a soft slide back. Light, medium and heavy versions.','light / medium / heavy + slide back','4','0.5–2 s','No','P1','Code rumble (medium/heavy only)'),
(6,'Session (Surgery prototype)','Low-stamina tremor','Below 30 % stamina every desktop icon trembles nonstop; a low rumble every 2.6–5 s.','A constant low earthquake bed that grows with the tremor + rattling small objects. Should loop and be able to fade in by intensity.','tremor loop (2 intensities) + rumble one-shots ×2','4','loop 4 s / one-shot 1 s','Tremor loops','P1','Code: low noise + 40 Hz sine'),
(6,'Session (Surgery prototype)','Stamina tick ("-1")','Every input that costs stamina floats a red "-1" off the stamina bar.','Extremely short, quiet tick that gets a slightly harsher edge at low stamina. Plays a lot.','normal + low','2','20–40 ms','No','P2','None'),
(6,'Session (Surgery prototype)','Live feed thrown','On a fail the live feed window is thrown to another spot of the screen; on a win it floats back with a glow.','Thrown = quick whoosh + a little impact; back home = soft airy whoosh + glow shimmer.','thrown ×2 + home','3','0.3–0.6 s','No','P2','None'),
(6,'Session (Surgery prototype)','Vitals alarm popup','Level 3, stamina ≤20 %: red "VITALS ▲" popups appear with her pained face.','Hospital alarm beep, short and urgent (2–3 beeps), slightly distorted.','2 variations','2','0.5 s','No','P2','Buzz'),
(6,'Session (Surgery prototype)','Answer countdown','When she asks something during the session you have 12 s; a bar counts down under the board and in Yappy. When it runs out the question can\'t be answered.','Clock tick that speeds up in the last 3–4 s + a "missed" sound (a soft deflating blip) when it runs out.','tick + fast tick + missed','3','tick 50 ms / missed 0.4 s','Tick loops','P1','None'),
(6,'Session (Surgery prototype)','Win flash & key fly','On a win: white flash, the board pops, a key flies from the board to her layer bar.','Flash = bright shimmer; key fly = a whoosh that ends in a small "ting" when it lands.','1 + 1','2','0.4–0.9 s','No','P2','None'),
(6,'Session (Surgery prototype)','Hint explosion','✦ Hint: the anomaly blows apart into shards and rebuilds as a 5×1 straight line.','Pastel explosion with glassy shards, a magic sweep, then the line snapping together tile by tile (5 snaps).','explosion + rebuild','2','1.0 s / 0.6 s','No','P1','Code: shatter'),
(6,'Session (Surgery prototype)','DIVE OS warning','Warning toasts: "Patient vitals unstable · BPM n", "Neural load n%".','Cold, clinical system alert, different from the friendly notifications.','1','1','0.4 s','No','P2','None'),

# ---------- 8. APPS ----------
(7,'MusicBox.exe','MusicBox UI','The bunny keychain media player: play, pause, next/prev, VIBE on/off, boot screen (bunny + loading bar + hearts lighting up).','Toy-like plastic buttons; VIBE toggle = little "bling"; boot = cute 2 s jingle with hearts popping.','buttons ×3, vibe on/off, boot','6','0.1–2 s','No','P2','Click'),
(7,'Pixie.exe','Pixie (desktop fairy)','A fairy flying around the desktop; pick her up and drop her; 6 emotes (Wave, Sparkle, Twirl, Heart, Nap, Morse Decypher).','Soft wing flutter loop while she flies, a squeak when picked up, a sparkle for each emote, a snore for Nap, and pixie dust when she decodes Morse.','flutter loop, pick up, drop, 6 emotes','9','0.2–2 s','Flutter loops','P2','Pop'),
(7,'Pixie.exe / Vel','Morse code','Vel texts in Morse; Pixie\'s Morse Decypher translates it letter by letter; the map Morse on layer 3.','Classic telegraph beeps (dit / dah) and a soft "decoded" ding per letter.','dit, dah, decoded','3','50–300 ms','No','P2','Tick'),
(7,'Fortune.exe (Paige)','Tarot, coin, die','Paige\'s candle-lit tarot table: draw/flip a card, flip a coin (also Paige\'s heads-or-tails in every session), roll a die.','Card = paper slide + flip; coin = metallic flick, spin ring, land on table (heads / tails sound the same); die = wooden roll on felt. Candle crackle ambience optional.','card ×2, coin flick/spin/land, die ×2','7','0.2–2 s','No','P2','Vibrate'),
(7,'UnitConv.exe (Trix)','Calculator','UNICALC UC-2001 pocket calculator: key presses, UNIT/CRYPTO tabs, swap.','Rubbery pocket-calculator keys + a tiny LCD beep.','key ×3, beep','4','30–80 ms','No','P3','Tick'),
(7,'Snap.exe (Vel)','Snap photo app','Photo app: take a selfie, switch filters (Y2K glow, Sparkle, Mono, Night vision).','Shutter = cute digicam click; filter switch = soft swish; Night vision = green-screen power-up hum (it reveals Prim\'s hidden music staff, a key story moment).','shutter, filter, night vision on','3','0.2–1 s','No','P2','None'),
(7,'Newsie.exe','Newsie magazine','The daily magazine: tab/page flips, stickers, the IN BRIEF ticker.','Glossy paper page flip, sticker peel/slap.','page ×2, sticker','3','0.2–0.4 s','No','P3','Click'),
(7,'Profiles / MementoBox','Profile updated / memento','A profile line unlocks; a memento arrives or is upgraded (e.g. tracing paper → repeat sign).','Profile = soft paper "file updated"; memento = keepsake chime; upgrade = the same chime going up an octave.','3 sounds','3','0.3–0.8 s','No','P2','Item jingle'),
(7,'Recycle Bin','Recycle Bin & personal log','The hidden Recycle Bin: dragging a file in, the password lock on personal_log.txt (wrong / right).','Drop = paper crumple into a bin; wrong password = locked-door buzz; right = unlock click.','drop, wrong, right','3','0.2–0.6 s','No','P2','Buzz'),
(7,'DiveVM (finale)','DiveVM','Ray\'s virtual machine on day 15: BIOS boot, the old guest OS, deleting a girl\'s folder.','Old PC POST beep + HDD spin-up + floppy seek; folder delete = a heavy, final "crunch" (deleting a person).','boot, delete','2','2–4 s / 1 s','No','P1','None'),

# ---------- 9. STORY EVENTS & CUTSCENES ----------
(8,'Days 5, 8, 11, 13','Earthquake','The four earthquakes in the story (the 4th: "Depth: 0 km").','A real earthquake rumble with the desk shaking, windows rattling. The 4th one should feel wrong / digital at the end.','normal + "depth 0" version','2','1.5–3 s','No','P1','Code: low noise + 38/52 Hz sines'),
(8,'Day 1','Wake-up','Day 1 starts: the player wakes up in front of DIVE OS, Yappy vibrates.','Breath-in, a soft hospital-like tone hidden under the OS boot (foreshadowing).','1','1','2–3 s','No','P2','None'),
(8,'Memories (finale)','Memory cutscene','Each of Ray\'s 20 memories opens (still image, captions type out by themselves). The last music keeps playing underneath.','A soft "memory opens" swell (no music, it must sit under the last music) and a very quiet typewriter tick for the captions.','open swell, caption tick','2','1–2 s / 20 ms','No','P2','None'),
(8,'The reveal (finale)','The reveal','Ray at her computer fills in the avatar creator with the player\'s face and name, a DIVE warning asks "Are you sure…?", she clicks Yes, black screen, "Yes".','Diegetic: mouse clicks, keyboard typing the name, a heavy dialog box sound, one final click, then total silence before the last music swells.','click, typing, warning dialog, final click','4','0.1–1 s','No','P1','Click'),
(8,'Prim\'s last night (cold path)','Prim erased','If every answer was cold: Prim\'s last words, the screen glitches, Yappy closes and Prim is gone from Yappy and Profiles.','Harsh digital erase: a long glitch that collapses into a single dead click.','1','1','2–3 s','No','P2','Hard glitch'),
(8,'Prim\'s last night','Fourth-wall moment','Prim talks to the person outside the screen.','A very quiet room tone that slowly drops out, as if the game holds its breath. (Maybe nothing: the silence is the effect.)','1 (optional)','1','loop','Yes','P3','None'),

# ---------- 10. ENDING ----------
(9,'Last desktop','White flash','After "Yes": a hard white flash to the last desktop.','A bright, overexposed hit, then silence except the last music.','1','1','1 s','No','P1','None'),
(9,'Last desktop','File into the bin','Dragging thank you.txt (and Prim\'s pink letter, on the good path) into the Recycle Bin; the bin swallows it, the screen fades slowly to white.','Gentle paper crumple, the bin "swallowing" with a soft shimmer, then a long airy fade.','swallow + fade','2','1–4 s','No','P1','None'),
(9,'Ori wakes','Hospital room','memory_21 "AWAKE": a hospital room, an empty chair, Ori sitting up and looking out of a big sunny window.','Gentle hospital ambience: distant birds, a window, a calm heart monitor (calls back to the surgery heartbeat), mixed low under the last music.','1','1','loop 30–60 s','Yes','P1','None'),
(9,'End card','End card','"Ori woke up." · Thank you for playing · New game.','Last music continues; one soft chime when the end card appears.','1','1','1 s','No','P3','None'),

# ---------- 11. AMBIENCE ----------
(10,'Desktop','Machine ambience (not wanted)','The old PC fan, mains hum, hard-disk clicks, CRT whine and static crackle were removed on purpose (v121–v123): the desktop is silent until MusicBox plays.','Listed so they aren\'t made by mistake. Do not add a constant ambience bed.','—','0','—','—','—','None (removed on purpose)'),
]

wb = openpyxl.Workbook()
# ---------- Guide ----------
gs = wb.active; gs.title = 'Guide'
guide = [
 ('AUDIO REQUEST – CAN YOU FIX HER', None),
 ('Purpose', 'Every piece of music and every sound effect the game needs, for the sound designer. Each row in the "Audio list" tab is one sound or one small set of sounds (with variations).'),
 ('The game', 'A fake-OS game (DIVE OS). You are an amnesiac doctor at a desk computer. Each day you "fix" a girl by walking a 3D map of her brain and solving puzzles ("anomalies") inside it, while she talks to you in a chat app (Yappy Yappy). At night you chat with your Boss and the girls. Four girls: Prim (Jirai Kei, secretly a musician), Trix (E-girl, secretly a mathematician / chess player), Paige (Goth, a gambler), Vel (Gyaru, a military geek). 14 days, then a reveal on day 15.'),
 ('Tone', 'Cute on the surface, creepy and sad underneath. Pastel pink Y2K / vaporwave computer from around 2000 (Windows 98 / early Mac era), chiptune, FM, General MIDI, music boxes, cheap keyboards, lo-fi. The fixing is secretly erasing the girls\' will to live, so "rewarding" sounds should be pleasant but never triumphant.'),
 ('Diegetic rule', 'It\'s a computer, not a game. UI sounds are sounds the computer and its apps make. No announcer, no game-show fanfares. No voice acting: all characters only text.'),
 ('Music system', 'MusicBox.exe has a "Vibe mode" that picks the track for what you are doing (desktop, map, puzzle, night, Boss, low stamina). Tracks switch with a HARD CUT, no fades (the designer\'s choice): every track must start strong from bar 1 and sound fine cut at any point. All music loops seamlessly.'),
 ('Current placeholders', 'Most sounds are synthesized live in the browser (WebAudio) as placeholders; the column "Current placeholder" says what plays now. Two music tracks are stock files to replace: projector_bgm.mp3 and sad_past.mp3 ("Sad Past" by Silent Partner).'),
 ('Delivery format', 'Masters: WAV 48 kHz / 24-bit. Game files: OGG Vorbis (quality ~6) + the WAV. SFX mono unless the sound needs width (explosions, ambience, music). Peaks ≤ -1 dBTP. Music around -16 LUFS integrated; SFX balanced against the music (we will mix in game).'),
 ('Loops', 'Music and ambience loops must be seamless (no click, no tail cut). If a track needs an intro, deliver intro + loop as two files.'),
 ('File names', 'music_<name>.ogg (e.g. music_desktop_lull.ogg) · sfx_<group>_<name>_<nn>.ogg (e.g. sfx_ui_click_01.ogg). Variations numbered 01, 02, 03… The "Delivery file name" column has a suggestion for each row.'),
 ('Priority', 'P1 = needed for the demo / core loop. P2 = full game. P3 = nice to have.'),
 ('Status', 'Not started · In progress · Waiting review · Needs changes · Done. The "Overview" tab counts them per group.'),
 ('Confidential', 'This sheet mentions story secrets (the reveal on day 15, the ending). Please do not share it.'),
]
for r in guide: gs.append(list(r))
gs['A1'].font = Font(name=F, bold=True, size=16, color=INK)
for row in gs.iter_rows(min_row=2):
    row[0].font = Font(name=F, bold=True, color=INK); row[0].alignment = Alignment(vertical='top')
    row[1].font = Font(name=F); row[1].alignment = Alignment(wrap_text=True, vertical='top')
gs.column_dimensions['A'].width = 22; gs.column_dimensions['B'].width = 110

# ---------- Audio list ----------
ws = wb.create_sheet('Audio list')
cols = ['ID', 'Group', 'Screen / area', 'Sound name', 'When it plays', 'Description & direction', 'Variations', 'Files', 'Length', 'Loop', 'Format', 'Delivery file name', 'Priority', 'Status', 'Sound designer', 'Due', 'Current placeholder', 'Notes']
ws.append(cols)
import re
def slug(s): return re.sub(r'[^a-z0-9]+', '_', s.lower()).strip('_')[:32]
pre = {0: 'M', 1: 'J', 2: 'U', 3: 'C', 4: 'P', 5: 'Z', 6: 'S', 7: 'A', 8: 'E', 9: 'N', 10: 'B'}
gp = {0: 'music', 1: 'jingle', 2: 'ui', 3: 'chat', 4: 'map', 5: 'puzzle', 6: 'surgery', 7: 'app', 8: 'story', 9: 'ending', 10: 'amb'}
cnt = {}
for g, area, name, when, desc, var, files, length, loop, pri, ph in R:
    cnt[g] = cnt.get(g, 0) + 1; rid = f'{pre[g]}{cnt[g]:02d}'
    files_n = int(re.match(r'\d+', str(files)).group()) if re.match(r'\d+', str(files)) else 0
    if '–' in str(files): files_n = int(str(files).split('–')[1])
    fmt = '—' if pri == '—' else ('OGG + WAV, stereo' if g in (0, 10) or 'loop' in str(loop).lower() and g == 9 else 'OGG + WAV, mono')
    fname = '—' if pri == '—' else (f'music_{slug(name)}.ogg' if g == 0 else f'sfx_{gp[g]}_{slug(name)}_01.ogg')
    status = '—' if pri == '—' else 'Not started'
    ws.append([rid, G[g], area, name, when, desc, var, files_n, length, loop, fmt, fname, pri, status, '', '', ph, ''])
n = ws.max_row
widths = [7, 24, 22, 28, 46, 70, 26, 7, 14, 10, 18, 34, 9, 15, 16, 11, 34, 24]
for i, w in enumerate(widths, 1): ws.column_dimensions[openpyxl.utils.get_column_letter(i)].width = w
for c in ws[1]: c.font = H(); c.fill = HF; c.alignment = Alignment(wrap_text=True, vertical='center'); c.border = BOX
ws.row_dimensions[1].height = 30
band = {0: 'FFE0F1', 1: 'F3E9FF', 2: 'FFF6FB', 3: 'EAF7FF', 4: 'F0FFF5', 5: 'FFFBE6', 6: 'FFE8EC', 7: 'F5F0FF', 8: 'FFF0E6', 9: 'EDEDF7', 10: 'F2F2F2'}
for r in range(2, n + 1):
    gi = G.index(ws.cell(r, 2).value)
    for c in range(1, len(cols) + 1):
        cell = ws.cell(r, c); cell.font = Font(name=F, size=10); cell.border = BOX
        cell.alignment = Alignment(wrap_text=True, vertical='top'); cell.fill = PatternFill('solid', fgColor=band[gi])
    ws.cell(r, 1).font = Font(name=F, size=10, bold=True, color=INK); ws.cell(r, 4).font = Font(name=F, size=10, bold=True)
ws.freeze_panes = 'E2'; ws.auto_filter.ref = f'A1:{openpyxl.utils.get_column_letter(len(cols))}{n}'
dv = DataValidation(type='list', formula1='"Not started,In progress,Waiting review,Needs changes,Done,—"', allow_blank=True); ws.add_data_validation(dv); dv.add(f'N2:N{n}')
dp = DataValidation(type='list', formula1='"P1,P2,P3,—"', allow_blank=True); ws.add_data_validation(dp); dp.add(f'M2:M{n}')
ws.conditional_formatting.add(f'N2:N{n}', FormulaRule(formula=[f'$N2="Done"'], fill=PatternFill('solid', fgColor='C8F2D4')))
ws.conditional_formatting.add(f'N2:N{n}', FormulaRule(formula=[f'$N2="Needs changes"'], fill=PatternFill('solid', fgColor='FFD0D8')))
ws.conditional_formatting.add(f'M2:M{n}', FormulaRule(formula=[f'$M2="P1"'], font=Font(name=F, bold=True, color='C2185B')))

# ---------- Overview ----------
ov = wb.create_sheet('Overview', 1)
oc = ['Group', 'Rows', 'Files', 'P1 (rows)', 'Not started', 'In progress', 'Waiting review / changes', 'Done', '% done']
ov.append(oc)
L = f"'Audio list'!"
for i, g in enumerate(G, 2):
    ov.append([g, f'=COUNTIF({L}$B$2:$B${n},$A{i})', f'=SUMIF({L}$B$2:$B${n},$A{i},{L}$H$2:$H${n})', f'=COUNTIFS({L}$B$2:$B${n},$A{i},{L}$M$2:$M${n},"P1")',
               f'=COUNTIFS({L}$B$2:$B${n},$A{i},{L}$N$2:$N${n},"Not started")', f'=COUNTIFS({L}$B$2:$B${n},$A{i},{L}$N$2:$N${n},"In progress")',
               f'=COUNTIFS({L}$B$2:$B${n},$A{i},{L}$N$2:$N${n},"Waiting review")+COUNTIFS({L}$B$2:$B${n},$A{i},{L}$N$2:$N${n},"Needs changes")',
               f'=COUNTIFS({L}$B$2:$B${n},$A{i},{L}$N$2:$N${n},"Done")', f'=IFERROR(H{i}/(B{i}-COUNTIFS({L}$B$2:$B${n},$A{i},{L}$N$2:$N${n},"—")),0)'])
t = len(G) + 2
ov.append(['Total'] + [f'=SUM({c}2:{c}{t-1})' for c in 'BCDEFGH'] + [f'=IFERROR(H{t}/(B{t}-COUNTIF({L}$N$2:$N${n},"—")),0)'])
for c in ov[1]: c.font = H(); c.fill = HF; c.alignment = Alignment(wrap_text=True, vertical='center'); c.border = BOX
for row in ov.iter_rows(min_row=2):
    for c in row: c.font = Font(name=F, bold=row[0].row == t); c.border = BOX
    row[8].number_format = '0%'
ov.column_dimensions['A'].width = 40
for col in 'BCDEFGHI': ov.column_dimensions[col].width = 14
ov.freeze_panes = 'B2'
wb.save('/home/claude/can-you-fix-her/docs/CanYouFixHer_Audio_Request.xlsx')
print(n - 1, 'rows')
