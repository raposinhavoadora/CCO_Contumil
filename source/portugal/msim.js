const fs=require('fs');const [,,scnId='wk',flt='0',seed='1',quiet]=process.argv;
let s=+seed*7919+13;Math.random=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648;};
const html=fs.readFileSync('dist.html','utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1].replace("'use strict';",""));
new Function('Q','fs',scripts.slice(0,3).join('\n')+`
initEngine(); const c=SCN[Q.scn]; SIM.scn=c; SIM.t=c.t0; SIM.tEnd=c.t1; SIM.nextFault=c.t0+1800; SIM.faults=Q.f; buildTimetable(c); socorroInit(); if(Q.quiet==='base'){SIM.svc=SIM.svc.filter(s=>s.real);for(const s of SIM.svc){if(s.linkedFrom&&!SIM.svc.includes(SIM.svcById[s.linkedFrom]))s.linkedFrom=null;if(s.next&&!SIM.svc.includes(SIM.svcById[s.next]))s.next=null;}}
if(Q.quiet!=='plan'){ const T0=Date.now(); const warn={}; let lastMsg=0; globalThis.onLogX=0;
while(!SIM.over && SIM.t<c.t1){ simStep(0.5); }
const st=SIM.stats; const late=SIM.svc.filter(s=>s.done&&s.finalDelay>360).sort((a,b)=>b.finalDelay-a.finalDelay);
console.log(Q.scn,'seed',Q.seed,'svc',SIM.svc.length,'done',st.done,'punct',(100*st.punctual/st.done).toFixed(1)+'%','avg',(st.delaySum/st.done/60).toFixed(1),'wrong',st.wrong,'missed',st.missed,'spad',st.spad,'rt',st.runthrough,'vias',st.vias,'contra',st.contra,'pass',st.pass,'held',st.held||0,'inc',st.incidents,'ms',Date.now()-T0);
if(Q.quiet!=='q'){ console.log('late:',late.slice(0,25).map(s=>s.num+' '+s.plan[0].loc+'>'+s.plan[s.plan.length-1].loc+' +'+(s.finalDelay/60).toFixed(0)).join(' | '));
const stuck=SIM.trains.filter(t=>(t.heldT||0)>600); console.log('stuck:',stuck.map(t=>t.num+'@'+(t.nextSig>=0?S(t.nextSig).name:'?')+' '+(t.heldT/60|0)+'m→'+targetLoc(t)).join(' | '));
const un=SIM.svc.filter(s=>!s.spawned&&s.spawnT<c.t1-600); console.log('unspawned:',un.map(s=>s.num+'@'+s.plan[0].loc+' '+hhmm(s.plan[0].dep)).join(' | '));}
}else{ console.log(SIM.svc.length,'dropped:',(SIM.dropped||[]).join(' ; ')); console.log(SIM.svc.filter(s=>!s.real).map(s=>s.num+' '+s.cat+' '+s.plan[0].loc+' '+hhmm(s.plan[0].dep)+' > '+s.plan[s.plan.length-1].loc+' '+hhmm(s.plan[s.plan.length-1].t)+' wait '+((s.pathWait||0)/60).toFixed(0)+' rev '+s.plan.filter(p=>p.rev).map(p=>p.loc)).join('\\n')); }
`)({scn:scnId,f:flt==='1',seed,quiet},fs);
