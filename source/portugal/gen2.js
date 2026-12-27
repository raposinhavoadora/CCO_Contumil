const fs=require('fs');const src=[fs.readFileSync('net.js','utf8'),fs.readFileSync('eng.js','utf8')].map(s=>s.replace(/<\/?script>/g,'').replace("'use strict';",''));
new Function('fs',src.join('\n')+`buildNetwork(); const out=[]; const ord=(st,l)=>l.map(i=>st.tr[i].n).join(', ');
const f=(st,c)=>c.t==='S'?ord(st,c.tr):'upper track: '+ord(st,c.top)+'; lower track: '+ord(st,c.bot);
const D={}; for(const st of Object.values(NET.st)) (D[st.desk]=D[st.desk]||[]).push(st);
let reg=''; for(const d in SIM.desks){ if(SIM.desks[d].reg!==reg){ reg=SIM.desks[d].reg; out.push('\\n### '+reg); } out.push('\\n#### Desk '+d+': '+SIM.desks[d].name+'\\n','| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |','|---|---|---|---|---|');
 for(const st of D[d]) out.push('| '+st.name+' | '+st.km.toFixed(1)+' | '+st.tr.map(t=>t.n+' '+t.len+(t.pl?' ('+t.pl+')':'')).join(' · ')+' | '+((st.W||[]).map(c=>f(st,c)).join(' / ')||'end of line')+' | '+((st.E||[]).map(c=>f(st,c)).join(' / ')||'end of line')+' |'); }
fs.writeFileSync('stations.md',out.join('\\n')+'\\n'); console.log(out.length,'lines',NET.halts.length,'halts');`)(fs);
