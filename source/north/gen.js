const out=[]; const nm={AVR:0}; const f=(st,c)=>c.t==='S'?c.tr.map(i=>st.tr[i].n).join(', '):'upper track: '+c.top.map(i=>st.tr[i].n).join(', ')+'; lower track: '+c.bot.map(i=>st.tr[i].n).join(', ');
const D={}; for(const st of Object.values(NET.st)) (D[st.desk]=D[st.desk]||[]).push(st);
for(const d in SIM.desks){ out.push(`\n### Desk ${d}: ${SIM.desks[d].name}\n`,'| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |','|---|---|---|---|---|');
 for(const st of D[d]) out.push(`| ${st.name} | ${st.km.toFixed(1)} | ${st.tr.map(t=>t.n+' '+t.len+(t.pl?' ('+t.pl+')':'')).join(' · ')} | ${(st.W||[]).map(c=>f(st,c)).join(' / ')||'end of line'} | ${(st.E||[]).map(c=>f(st,c)).join(' / ')||'end of line'} |`); }
console.log(out.join('\n'));
