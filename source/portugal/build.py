import json,os,subprocess
for f in ['pnat.py','ptt.py','pren2.py','pui2.py']: exec(open(f).read(),{})
exec(open('gennet.py').read().split("allb=[b for b")[0],{}); exec(open('asm.py').read(),{})
d=json.load(open('cpdata.json'))
tt=open('tt_body.js').read().replace('@L@','|'.join(d['L'])).replace('@T@','~'.join(d['T']))
strip=lambda t:t.replace('</script>','').replace('<script>','').replace('</body>','').replace('</html>','').strip()+'\n'
parts=[strip(open('net.js').read()),strip(open('eng.js').read()),strip(tt)]
ren=[strip(open(f).read()) for f in ('ren.js','ui.js') if os.path.exists(f)]
sh=open('shell.html').read() if os.path.exists('shell.html') else '<html>'
out=sh+''.join('<script>'+p+'</script>\n' for p in parts+ren)
out+='</body>\n</html>\n'
open('dist.html','w').write(out); print('dist',len(out))
