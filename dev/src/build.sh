#!/bin/sh
# Construction de Wind Rider '86 : game.src.js (moteur lisible) + modules + shell.html (page, modèles, sons) -> index.html
cd "$(dirname "$0")"
V=${V:-v10.7}
ES=/opt/npm-tools/node_modules/.bin/esbuild
MODS="gfx.js juice.js tuto2.js replay.js vids.js v9.js brief.js tuto3.js anim.js sky2.js tsunami.js race2.js air.js fixes.js menu3.js zone.js trk.js stay.js maps.js menusail.js podium.js figdemo.js planing.js gearcam.js career2.js tutofin.js endfix.js"
cat $MODS > /tmp/mods.js
node --check /tmp/mods.js || exit 1
$ES game.src.js --minify --target=es2020 --log-level=error --outfile=/tmp/game.min.js || exit 1
$ES /tmp/mods.js --minify --target=es2020 --log-level=error --outfile=/tmp/mods.min.js || exit 1
V=$V python3 - <<'PY'
import os
s=open('shell.html').read()
s=s.replace('/*GAME*/',open('/tmp/game.min.js').read())
s=s.replace('v7.3 · si tu ne vois pas « v6.8 » ici, c\'est l\'ancienne version en cache',os.environ['V'])
s=s.replace('v7.3',os.environ['V'])
import re
s=re.sub(r'<link[^>]*fonts\.g[^>]*>\n?','',s)
i=s.index('<script type="text/x-b64"')
s=s[:i]+'<script id="mods">'+open('/tmp/mods.min.js').read()+'</script>\n'+s[i:]
j=s.index('</style>')
s=s[:j]+open('fonts.css').read()+open('juice.css').read()+s[j:]
open('index.html','w').write(s)
PY
wc -c index.html
