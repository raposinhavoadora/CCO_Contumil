import json,sys
d=json.load(open('cpdata.json'))
tt=open('tt_body.js').read().replace('@L@','|'.join(d['L'])).replace('@T@','~'.join(d['T']))
open('tt28.js','w').write(tt)
open('net28.js','w').write(open('net_head.js').read()+open('net_body.js').read())
parts=[open(f).read() for f in ['net28.js','eng28.js','tt28.js']]
import os
ren=open('ren28.js').read() if os.path.exists('ren28.js') else ''; ui=open('ui28.js').read() if os.path.exists('ui28.js') else ''
sh=open('shell28.html').read() if os.path.exists('shell28.html') else '<html>'
out=sh+''.join('<script>'+p for p in parts+([ren,ui] if ren else []))
open('dist.html','w').write(out); print(len(out))
