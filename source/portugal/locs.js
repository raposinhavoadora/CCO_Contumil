const fs=require('fs');const src=[fs.readFileSync('net.js','utf8'),fs.readFileSync('eng.js','utf8')].map(s=>s.replace(/<\/?script>/g,'').replace("'use strict';",''));
new Function('fs',src.join('\n')+`buildNetwork(); const o={}; for(const id in NET.loc) o[id]={n:NET.loc[id].name,t:NET.loc[id].type,km:NET.loc[id].km}; fs.writeFileSync('locs.json',JSON.stringify(o));
// halts that ended up sharing one identifier although they are different places
const by={}; for(const l of NET.lines) for(const h of l.halts) (by[h.id]=by[h.id]||new Set()).add(h.km); for(const k in by) if(by[k].size>1) console.log('same id, different km:',k,[...by[k]]);`)(fs);
