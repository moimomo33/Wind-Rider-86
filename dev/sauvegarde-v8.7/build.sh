#!/bin/sh
cd /home/claude/wr
cat gfx.js juice.js tuto2.js replay.js vids.js > /tmp/mods.js
node --check /tmp/mods.js || exit 1
/opt/npm-tools/node_modules/.bin/esbuild /tmp/mods.js --minify --target=es2020 --log-level=warning --outfile=/tmp/mods.min.js || exit 1
python3 - <<'PY'
s=open('base.html').read()
s=s.replace('v7.3','v8.4')
i=s.index('<script type="text/x-b64"')
s=s[:i]+'<script id="mods">'+open('/tmp/mods.min.js').read()+'</script>\n'+s[i:]
j=s.index('</style>')
s=s[:j]+open('juice.css').read()+s[j:]
open('index.html','w').write(s)
PY
wc -c index.html
