// node dbg.js scn seed faults HH:MM file-with-js   → runs to the time, then evaluates the file; LOGF(num) prints log lines of a train
const fs=require('fs');const [,,scnId,seed,flt,tm,code]=process.argv;
let s=+seed*7919+13;Math.random=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648;};
const html=fs.readFileSync('dist.html','utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1].replace("'use strict';",""));
const [h,m]=tm.split(':').map(Number);const BASE=process.env.BASE==='1';
new Function('Q','BASE',scripts.slice(0,3).join('\n')+`
initEngine(); const c=SCN[Q.scn]; SIM.scn=c; SIM.t=c.t0; SIM.tEnd=c.t1; SIM.nextFault=c.t0+1800; SIM.faults=Q.f; buildTimetable(c); socorroInit(); if(BASE){SIM.svc=SIM.svc.filter(s=>s.real);for(const s of SIM.svc){if(s.linkedFrom&&!SIM.svc.includes(SIM.svcById[s.linkedFrom]))s.linkedFrom=null;if(s.next&&!SIM.svc.includes(SIM.svcById[s.next]))s.next=null;}}
const ALL=[]; { const o=log; } 
const around=(...sts)=>{ for(const id of sts){ const st=NET.st[id]; console.log('── '+id); for(const tr of st.tracks){ const o=[...tr.e.occ].map(i=>SIM.trains.find(t=>t.id===i)).filter(Boolean); console.log('  '+tr.n.padEnd(5)+(o.length?o.map(t=>desc(t)).join(' ; '):tr.e.lock?'locked '+(tr.e.lock.r&&tr.e.lock.r.entry>=0?S(tr.e.lock.r.entry).name:tr.e.lock.state):'-')); }
  for(const T of NET.trks) if(T.a===id||T.b===id){ const o=new Set(T.edges.flatMap(e=>[...E(e).occ])); console.log('  line '+T.a+'-'+T.b+(T.up?' up':' dn')+(T.kind||'')+' dir '+T.dir+(T.ban?'':' (one way)')+' '+[...o].map(i=>desc(SIM.trains.find(t=>t.id===i))).join(' ; ')); } } };
const desc=t=>t?t.num+'('+t.cat+' '+t.state+' v'+t.v.toFixed(0)+' len'+t.len+' '+(t.nextSig>=0?S(t.nextSig).name+' a'+S(t.nextSig).aspect+(S(t.nextSig).route?'R':'')+' '+t.nextSigDist.toFixed(0)+'m':'-')+' →'+targetLoc(t)+' held'+((t.heldT||0)/60|0)+'m by '+t.blockedBy+' delay'+(t.delay/60|0)+')':'?';
const tr=n=>SIM.trains.find(t=>t.num===String(n));
const routesOf=(sig)=>{ const s=NET.signals.find(x=>x.name===sig); for(const id of s.routes){ const r=ROUTES[id]; console.log('   →'+routeExitName(r)+' via '+(E(r.last.e).tname||'line')+' : '+(canSet(r)||'ok')); } };
const why=n=>{ const t=tr(n); const s=S(t.nextSig); console.log('why '+desc(t)); for(const id of s.routes){ const r=ROUTES[id]; const le=E(r.last.e); const T=TR(le.trk); console.log('   →'+routeExitName(r)+' ['+(le.tname||'line')+'] set:'+(canSet(r)||'ok')+' routeOK:'+routeOK(t,r)+(T&&T.ban?' contra:'+(r.last.d!==T.pref?contraWorth(t,T,r.last.d):'pref'):'')); } };
const plan=n=>{ const v=SIM.svcById[n]; console.log(n,v.cat,v.plan.map(p=>p.loc+' '+hhmm(p.t).slice(0,5)+(p.stop?'/'+hhmm(p.dep):'~')+(p.via?'['+p.via+']':'')+(p.rev?'R':'')+(p.aarr?' a'+hhmm(p.aarr):p.apass?' p'+hhmm(p.apass):'')).join(' | ')); };
const until=(h,m)=>{ while(!SIM.over&&SIM.t<h*3600+m*60) simStep(0.5); };
until(Q.h,Q.m);
`+fs.readFileSync(code,'utf8'))({scn:scnId,f:flt==='1',h,m},BASE);
