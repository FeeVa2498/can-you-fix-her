#!/usr/bin/env python3
"""Build index.html from src/ + data/.

On GitHub Pages the game reads data/dialogue.xlsx live, so editing dialogue does NOT need a rebuild.
Rebuild only after changing src/ (code, art, levels) or to refresh the dialogue copy that is
packed inside index.html for offline play (opening the file directly)."""
import base64, json, os, subprocess, sys  # needs openpyxl to read data/dialogue.xlsx
ROOT = os.path.dirname(os.path.abspath(__file__))
P = lambda *a: os.path.join(ROOT, *a)
CSV = ['session', 'morning', 'night_boss', 'night_index', 'night_lines', 'first_message', 'journal', 'act5_ending', 'news', 'ui']

# game + the new panel engine + title/test chamber; main() runs last
js = '\n'.join(open(P('src', f), encoding='utf-8').read() for f in ('i18n.js', 'game.js', 'panel_engine.js', 'world.js', 'ending.js', 'music.js', 'chamber.js', 'chamber_board.js', 'chamber_solution.js', 'chamber_3d.js', 'world_3d.js', 'extras.js', 'devkit.js', 'dlgedit.js', 'finale.js', 'apps2.js', 'editor.js', 'demo.js', 'surgery.js')) + '\nmain();\n'
# Vietnamese UI font (Handjet, SIL OFL): the two pixel fonts have no Vietnamese letters
vi_fonts = {}
for sub in ('latin', 'latin-ext', 'vietnamese'):
    for w in ('400', '600'):
        f = P('vendor', 'fonts', f'handjet-{sub}-{w}-normal.woff2')
        if os.path.exists(f): vi_fonts[f'{sub}-{w}'] = base64.b64encode(open(f, 'rb').read()).decode()
js = js.replace('__VI_FONTS__', json.dumps(vi_fonts))
js = js.replace('__PANELS__', json.dumps(json.load(open(P('src', 'panels.json'))), separators=(',', ':')))
def sheet_csv(ws):
    import csv, io
    buf = io.StringIO(); w = csv.writer(buf, lineterminator='\n')
    for row in ws.iter_rows(values_only=True):
        w.writerow(['' if v is None else str(int(v)) if isinstance(v, float) and v.is_integer() else str(v) for v in row])
    return buf.getvalue()

# dialogue: data/dialogue.xlsx (the writers' workbook); data/<sheet>.csv is used for any sheet it lacks
embed = {}
xlsx = P('data', 'dialogue.xlsx')
if os.path.exists(xlsx):
    from openpyxl import load_workbook
    wb = load_workbook(xlsx, data_only=True)
    embed = {n: sheet_csv(wb[n]) for n in CSV if n in wb.sheetnames}
for n in CSV:
    if n not in embed and os.path.exists(P('data', n + '.csv')):
        embed[n] = open(P('data', n + '.csv'), encoding='utf-8-sig').read()
missing = [n for n in CSV if n not in embed]
if missing: print('warning: no dialogue for', ', '.join(missing)); embed.update({n: '' for n in missing})
js = js.replace('__CSV_EMBED__', json.dumps(embed, ensure_ascii=False).replace('</', '<\\/'))
for key, f in [('__PRIM_BODY__', 'jirai_body.png'), ('__PRIM_FACE__', 'jirai_face.png'),
               ('__TRIX_BODY__', 'egirl_body.png'), ('__TRIX_FACE__', 'egirl_face.png')]:
    js = js.replace(key, 'data:image/png;base64,' + base64.b64encode(open(P('src', 'art', f), 'rb').read()).decode())

# MusicBox bunny skin (art by the team's artist, src/art/musicbox/*.png) as data URLs
mbx_dir = P('src', 'art', 'musicbox')
mbx = {f[:-4]: 'data:image/png;base64,' + base64.b64encode(open(os.path.join(mbx_dir, f), 'rb').read()).decode() for f in sorted(os.listdir(mbx_dir)) if f.endswith('.png')} if os.path.isdir(mbx_dir) else {}
js = js.replace('__MBX_ART__', json.dumps(mbx))
# Newsie photos (src/art/news/*.jpg|png), e.g. the "cat" of the day that is a dog
nw_dir = P('src', 'art', 'news')
nws = {f.rsplit('.', 1)[0]: ('data:image/jpeg;base64,' if f.endswith('.jpg') else 'data:image/png;base64,') + base64.b64encode(open(os.path.join(nw_dir, f), 'rb').read()).decode() for f in sorted(os.listdir(nw_dir)) if f.endswith(('.jpg', '.png'))} if os.path.isdir(nw_dir) else {}
js = js.replace('__NEWS_ART__', json.dumps(nws))
# patient rooms for the demo's webcam (src/art/rooms/*.jpg): Prim's room (day 1), Trix's checkered room (day 2)
rm_dir = P('src', 'art', 'rooms')
rms = {f.rsplit('.', 1)[0]: 'data:image/jpeg;base64,' + base64.b64encode(open(os.path.join(rm_dir, f), 'rb').read()).decode() for f in sorted(os.listdir(rm_dir)) if f.endswith('.jpg')} if os.path.isdir(rm_dir) else {}
js = js.replace('__ROOM_ART__', json.dumps(rms))
# desktop icons drawn by the artist (src/art/icons/<name>.png) replace the code-drawn SVG of the same name
ic_dir = P('src', 'art', 'icons')
ics = {f[:-4]: 'data:image/png;base64,' + base64.b64encode(open(os.path.join(ic_dir, f), 'rb').read()).decode() for f in sorted(os.listdir(ic_dir)) if f.endswith('.png')} if os.path.isdir(ic_dir) else {}
js = js.replace('__ICON_ART__', json.dumps(ics))
# the artist's DIVE OS chrome (src/art/ui/*.png): wallpaper, window title bar and buttons, taskbar, start menu, toasts
ui_dir = P('src', 'art', 'ui')
uis = {f[:-4]: 'data:image/png;base64,' + base64.b64encode(open(os.path.join(ui_dir, f), 'rb').read()).decode() for f in sorted(os.listdir(ui_dir)) if f.endswith('.png') and not f.startswith('icon_')} if os.path.isdir(ui_dir) else {}
js = js.replace('__UI_ART__', json.dumps(uis))

shell = open(P('src', 'shell.html'), encoding='utf-8').read()
page = shell.replace('/*GAME*/', js)
# three.js (MIT, vendor/three.min.js) for the 3D projector, in its own script tag before the game
three = open(P('vendor', 'three.min.js'), encoding='utf-8').read()
page = page.replace('<script>', '<script>' + three + '</script>\n<script>', 1)
i = page.index('</style>') + len('</style>')
out = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
       '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
       + page[:i] + '\n</head>\n<body>\n' + page[i:] + '</body>\n</html>\n')
# index.html = the full game · demo.html = the public demo (days 1-3, layer 1 only, ends on a thank-you card)
# chamber.html = the full game opening straight into the Test chamber (for testing levels and the Designer kit)
# surgery.html = the surgery prototype (a louder session with Prim, src/surgery.js); not merged into the game yet
for name, demo, chamber, surgery in (('index.html', 'false', 'false', 'false'), ('demo.html', 'true', 'false', 'false'), ('chamber.html', 'false', 'true', 'false'), ('surgery.html', 'false', 'false', 'true')):
    page_out = out.replace('const DEMO = __DEMO__;', f'const DEMO = {demo};', 1).replace('const CHAMBER_BUILD = __CHAMBER__;', f'const CHAMBER_BUILD = {chamber};', 1).replace('const SURGERY = __SURGERY__;', f'const SURGERY = {surgery};', 1)
    if surgery == 'true': page_out = page_out.replace('<title>Can You Fix Her</title>', '<title>Can You Fix Her · Surgery prototype</title>', 1)
    if demo == 'true': page_out = page_out.replace('<title>Can You Fix Her</title>', '<title>Can You Fix Her · Demo</title>', 1)
    if chamber == 'true': page_out = page_out.replace('<title>Can You Fix Her</title>', '<title>Can You Fix Her · Test chamber</title>', 1)
    open(P(name), 'w', encoding='utf-8').write(page_out)

# syntax check when node is available
try:
    s = out[out.rindex('<script>') + 8:out.rindex('</script>')].replace('const DEMO = __DEMO__;', 'const DEMO = false;', 1).replace('const CHAMBER_BUILD = __CHAMBER__;', 'const CHAMBER_BUILD = false;', 1).replace('const SURGERY = __SURGERY__;', 'const SURGERY = false;', 1)
    tmp = P('.build_check.js'); open(tmp, 'w', encoding='utf-8').write(s)
    r = subprocess.run(['node', '--check', tmp], capture_output=True, text=True); os.remove(tmp)
    if r.returncode: print(r.stderr); sys.exit(1)
except FileNotFoundError:
    pass
print('built index.html + demo.html + chamber.html + surgery.html', len(out) // 1024, 'KB')
