const fs=require('fs');const src=[fs.readFileSync('net.js','utf8'),fs.readFileSync('eng.js','utf8')].map(s=>s.replace(/<\/?script>/g,'').replace("'use strict';",''));
new Function('fs',src.join('\n')+`buildNetwork(); fs.writeFileSync('built.json',JSON.stringify(Object.values(NET.st).map(s=>({id:s.id,name:s.name,desk:s.desk,tr:s.tr.map(t=>({n:t.n,len:t.len,pl:t.pl||0}))}))));`)(fs);
