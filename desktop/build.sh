#!/bin/sh
# Build the Windows desktop demo: python3 build.py first, then run this from the repo root.
set -e
rm -rf /tmp/cyfh-desk && mkdir -p /tmp/cyfh-desk/app/game/audio
cp desktop/main.js desktop/package.json /tmp/cyfh-desk/app/
cp demo.html /tmp/cyfh-desk/app/game/index.html
cp audio/holiday.mp3 audio/projector_bgm.mp3 audio/night_shift.mp3 audio/theme_*.mp3 /tmp/cyfh-desk/app/game/audio/
cd /tmp/cyfh-desk && npm init -y >/dev/null && npm i -D electron@33 @electron/packager
npx @electron/packager ./app CanYouFixHer-Demo --platform=win32 --arch=x64 --out=dist --overwrite --asar
cp "$OLDPWD/desktop/DOC-TRUOC-KHI-CHOI.txt" dist/CanYouFixHer-Demo-win32-x64/
cd dist && zip -qr9 CanYouFixHer-Demo-Windows.zip CanYouFixHer-Demo-win32-x64 && echo "-> /tmp/cyfh-desk/dist/CanYouFixHer-Demo-Windows.zip"
