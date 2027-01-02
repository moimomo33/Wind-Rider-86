#!/bin/sh
# Construction de Wind Rider '86 : game.src.js (moteur lisible) + modules + shell.html (page, modèles, sons) -> index.html
cd "$(dirname "$0")"
V=${V:-v12.0}
ES=/opt/npm-tools/node_modules/.bin/esbuild
MODS="gfx.js lit.js perso.js pers2.js grement.js rider.js juice.js tuto2.js replay.js vids.js v9.js mer.js embruns.js ciel.js brief.js tuto3.js anim.js sky2.js levre.js tsunami.js race2.js air.js fixes.js menu3.js zone.js trk.js stay.js maps.js deco.js place.js hud2.js menusail.js podium.js figdemo.js planing.js plage.js gearcam.js career2.js tutofin.js endfix.js trail2.js m4img.js menu4.js histoire.js scene.js portrait.js fin2.js lore.js edit2.js vie.js equilibre.js musique.js stems.js multi.js multiui.js fluide.js film.js films.js lieux.js fest.js vivant.js niveau.js cartes.js geste.js reglages.js sons.js"
[ skp.pk -nt skp.json ] && [ skp.pk -nt packskp.py ] || python3 packskp.py > /tmp/pack.log || exit 1
cat $MODS > /tmp/mods.js
node --check /tmp/mods.js || exit 1
[ -f /home/claude/test/clash.js ] && { node /home/claude/test/clash.js || exit 1; }
$ES game.src.js --minify --target=es2020 --log-level=error --outfile=/tmp/game.min.js || exit 1
$ES /tmp/mods.js --minify --target=es2020 --log-level=error --outfile=/tmp/mods.min.js || exit 1
V=$V python3 - <<'PY'
import os
s=open('shell.html').read()
s=s.replace('/*GAME*/',open('/tmp/game.min.js').read())
s=s.replace('v7.3 · si tu ne vois pas « v6.8 » ici, c\'est l\'ancienne version en cache',os.environ['V'])
s=s.replace('v7.3',os.environ['V'])
import base64
s=s.replace('/*TAG0*/',base64.b64encode(open('tag0.opus','rb').read()).decode())
import re
s=re.sub(r'<link[^>]*fonts\.g[^>]*>\n?','',s)
s=re.sub(r'<script type="application/json" id="models">.*?</script>',lambda m:'<script type="application/json" id="skp">'+open('skp.pk').read()+'</script>',s,count=1,flags=re.S)
i=s.index('<script type="text/x-b64"')
s=s[:i]+'<script id="mods">'+open('/tmp/mods.min.js').read()+'</script>\n'+s[i:]
j=s.index('</style>')
s=s[:j]+open('fonts.css').read()+open('juice.css').read()+s[j:]
open('index.html','w').write(s)
PY
wc -c index.html
