# engine changes for the national version (reads the northern engine, writes eng.js)
s=open('eng28.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
i=s.index("    1: { name: 'Porto"); j=s.index("auto: true } },\n",i)+len("auto: true } },\n")
D=[(1,'Porto · São Bento · Campanhã · Contumil','Porto','P'),(2,'Gaia-Devesas · General Torres · Francelos · Granja · Esmoriz','Gaia · Espinho','P'),(3,'Ovar · Estarreja · Aveiro · Oliveira do Bairro · Mogofores','Ovar · Aveiro','P'),
(4,'Linha de Leixões · São Gemil · Leça do Balio · Leixões','Leixões','P'),(5,'Rio Tinto · Ermesinde · São Romão · Lousado · Famalicão','Rio Tinto · Ermesinde','P'),(6,'Linha de Guimarães','Guimarães','P'),(7,'Nine · Ramal de Braga · Tadim','Nine · Braga','P'),
(8,'Minho Norte · Barcelos · Viana do Castelo · Valença','Minho Norte','P'),(9,'Douro · Valongo · Penafiel · Caíde · Marco','Douro urbano','P'),(10,'Douro · Régua · Pinhão · Tua · Pocinho · Barca d’Alva','Alto Douro','P'),(11,'Linha do Vouga (via métrica)','Vouga','P'),
(12,'Lisboa Santa Apolónia · Braço de Prata · Oriente · Bobadela','Santa Apolónia · Oriente','L'),(13,'Linha de Cintura · Sete Rios · Entrecampos · Roma-Areeiro · Campolide-A · Alcântara-Terra','Cintura','L'),(14,'Linha de Sintra · Rossio · Benfica · Amadora · Cacém · Sintra','Sintra','L'),
(15,'Linha de Cascais · Cais do Sodré · Algés · Oeiras · Cascais','Cascais','L'),(16,'Alverca · Castanheira · Azambuja · Setil · Linha de Vendas Novas','Azambuja · Setil','L'),(17,'Santarém · Entroncamento · Lamarosa · Tomar','Entroncamento','L'),(18,'Fátima · Pombal · Soure · Alfarelos · Verride','Pombal · Alfarelos','L'),
(19,'Coimbra-B · Taveiro · Souselas · Pampilhosa','Coimbra','L'),(20,'Oeste Sul · Meleças · Malveira · Torres Vedras · Caldas da Rainha','Oeste Sul','L'),(21,'Oeste Norte · Marinha Grande · Leiria · Louriçal · Figueira da Foz','Oeste Norte','L'),
(22,'Linha da Beira Alta · Mortágua · Mangualde · Guarda · Vilar Formoso','Beira Alta','L'),(23,'Linha da Beira Baixa · Abrantes · Ródão · Castelo Branco','Abrantes · C. Branco','L'),(24,'Linha do Leste · Ponte de Sor · Torre das Vargens · Portalegre','Leste','L'),
(25,'Margem Sul · Pragal · Coina · Pinhal Novo · Barreiro · Setúbal','Margem Sul','L'),(26,'Poceirão · Bombel · Vendas Novas · Águas de Moura · Praias-Sado','Poceirão · V. Novas','S'),(27,'Alentejo · Casa Branca · Évora · Beja · Ourique','Alentejo','S'),
(28,'Linha do Sul · Pinheiro · Grândola · Ermidas-Sado · Sines','Sul · Sines','S'),(29,'Linha do Algarve · Tunes · Lagos · Faro · Vila Real de Santo António','Algarve','S'),
(30,'Linha do Sul · Funcheira · Amoreiras-Odemira · Santa Clara-Sabóia · São Marcos · Messines-Alte · até Tunes','Funcheira · Tunes','S'),(31,'Linha da Beira Baixa · Alcains · Fundão · Covilhã · Belmonte · até à Guarda','Fundão · Covilhã','L'),
(32,'Elvas · Ajuda · linha nova de Évora · São Miguel de Machede · Bencatel','Elvas · linha nova','L')]
REG={'P':'CCO Porto','L':'CCO Lisboa','S':'CCO Setúbal'}
s=s[:i]+',\n'.join("    %d: { name: '%s', short: '%s', reg: '%s', auto: true }"%(n,a,b,REG[c]) for n,a,b,c in D)+' },\n'+s[j:]
# quadruple track: which pair a train belongs to
r("""function trainLineKind(t) {
  if (t._kind) return t._kind;
  const ls = t.plan.map(p => p.loc);
  return t._kind = ls.includes('VAL') ? 'D' : 'M';
}""","""const LXHALTS = ['h_Moscavide', 'h_Sacavm', 'h_Bobadela', 'h_SantaIria', 'h_Pvoa'];
function trainLineKind(t, T) {
  const K = t._kind || (t._kind = {}), g = T.grp || 'CE'; if (K[g]) return K[g];
  const has = x => t.plan.some(p => p.loc === x);
  return K[g] = g === 'CE' ? (has('VAL') ? 'D' : 'M')      // Contumil – Ermesinde: Minho pair, Douro pair
    : g === 'LX' ? (LXHALTS.some(has) || t.cat === 'URB' && has('RAR') ? 'S' : 'F') // Braço de Prata – Alverca: stopping trains, fast trains
    : g === 'SIN' ? (has('RSS') ? 'R' : 'O')                // Benfica – Cacém: Rossio pair, Oriente pair
    : has('BNF') ? 'B' : 'C';                               // Sete Rios – Roma-Areeiro: Sintra line pair, Campolide-A pair
}""")
r("""      const T = TR(le.trk);
      if (T && T.ban && t.cat !== 'SOC') {
        if (r.last.d !== T.pref) { const w = contraWorth(t, T, r.last.d); if (!w) continue; score += w; }
        else if (trkFailed(T)) score += 20;
        if (T.kind && T.kind !== trainLineKind(t)) score += 14; // quadruple track: Minho pair and Douro pair
      }""","""      const T = TR(le.trk);
      if (T && t.cat !== 'SOC') {
        if (T.ban) {
          if (r.last.d !== T.pref) { const w = contraWorth(t, T, r.last.d); if (!w) continue; score += w; }
          else if (trkFailed(T)) score += 20;
        }
        if (T.kind && T.kind !== trainLineKind(t, T)) score += 14; // quadruple track: each pair has its own trains
      }""")
r("""const SOCBASES = [['CTM', 'Contumil'], ['OVR', 'Ovar'], ['NIN', 'Nine'], ['VCT', 'Viana do Castelo'], ['RGA', 'Régua'], ['SNV', 'Sernada do Vouga']];""",
"""const SOCBASES = [['CTM', 'Contumil'], ['OVR', 'Ovar'], ['NIN', 'Nine'], ['VCT', 'Viana do Castelo'], ['RGA', 'Régua'], ['SNV', 'Sernada do Vouga'],
  ['SA', 'Lisboa'], ['ENT', 'Entroncamento'], ['ALF', 'Alfarelos'], ['PMP', 'Pampilhosa'], ['GUA', 'Guarda'], ['CTB', 'Castelo Branco'], ['CDR', 'Caldas da Rainha'], ['ELV', 'Elvas'], ['CBR', 'Casa Branca'], ['EMS', 'Ermidas-Sado'], ['FAR', 'Faro']];""")
r("stabled at six bases","stabled at seventeen bases")
r("  URB: { label: 'Urbano', op: 'CP', vmax: 140, acc: 0.9, dec: 0.8, len: 61, dwell: 30, cls: 'urb' },","  URB: { label: 'Urbano', op: 'CP', vmax: 140, acc: 0.9, dec: 0.8, len: 61, dwell: 30, cls: 'urb' },\n  FTG: { label: 'Fertagus', op: 'Fertagus', vmax: 140, acc: 0.9, dec: 0.8, len: 99, dwell: 30, cls: 'ftg' },\n  NOT: { label: 'Comboio noturno', op: 'CP', vmax: 160, acc: 0.35, dec: 0.6, len: 240, dwell: 120, cls: 'not', man: 900 },")
r("IC: { label: 'Intercidades', op: 'CP', vmax: 200, acc: 0.45, dec: 0.7, len: 185,","IC: { label: 'Intercidades', op: 'CP', vmax: 200, acc: 0.45, dec: 0.7, len: 180,")
r("const PRIO = { AP: [1, 0],","const PRIO = { FTG: [0, 4], NOT: [1, 0], AP: [1, 0],")
r("const SPEEDY = { AP: 0,","const SPEEDY = { FTG: 3, NOT: 1, AP: 0,")
r('''  const rv = t.plan.find((p, i) => i >= t.pi && p.rev), dest = (rv || t.plan[t.plan.length - 1]).loc;''','''  const rv = t.plan.find((p, i) => i >= t.pi && p.rev), last = (rv || t.plan[t.plan.length - 1]).loc;
  // both routes must lead to the next station on its way, not just somewhere the destination can be reached from
  const Y0 = S(homeSig).homeOf, iY = t.plan.findIndex((p, i) => i >= t.pi && p.loc === Y0);
  let dest = last; if (iY >= 0) for (let k = iY + 1; k < t.plan.length; k++) if (NET.loc[t.plan[k].loc].type !== 'halt') { dest = t.plan[k].loc; break; }''')
i=s.index("function locRoute(a, b) {"); j=s.index("  RTCACHE.set(key, res); return res;\n}",i)+len("  RTCACHE.set(key, res); return res;\n}")
s=s[:i]+'''function locRoute(a, b) {
  // the search knows which side each line leaves a station by: arriving and leaving by the same side means reversing,
  // which counts as 40 km, so a train is not planned through a reversal when a direct curve exists
  if (!ADJ) {
    ADJ = {};
    for (const l of NET.lines) { const d = Math.abs(l.kmB - l.kmA) * 1000; (ADJ[l.a] = ADJ[l.a] || []).push([l.b, d, l.sa, l.sb]); (ADJ[l.b] = ADJ[l.b] || []).push([l.a, d, l.sb, l.sa]); }
  }
  const key = a + '>' + b; if (RTCACHE.has(key)) return RTCACHE.get(key);
  let res = null;
  if (a === b) res = { path: [a], dist: 0 };
  else {
    const dist = { [a + '|']: 0 }, real = { [a + '|']: 0 }, prev = {}, h = [[0, a + '|']], done = new Set();
    while (h.length) {
      const [c, u] = hpop(h); if (done.has(u)) continue; done.add(u);
      const k = u.indexOf('|'), id = u.slice(0, k), side = u.slice(k + 1);
      if (id === b) { const path = []; let x = u; while (x) { path.unshift(x.slice(0, x.indexOf('|'))); x = prev[x]; } res = { path, dist: real[u] }; break; }
      if (NET.bounds[id] && id !== a) continue;
      for (const [v, dd, out, inn] of ADJ[id] || []) {
        const w = v + '|' + inn, d = c + dd + (side && side === out ? 40000 : 0);
        if (dist[w] === undefined || d < dist[w]) { dist[w] = d; real[w] = real[u] + dd; prev[w] = u; hpush(h, [d, w]); }
      }
    }
  }
  RTCACHE.set(key, res); return res;
}'''+s[j:]
# the verdict on the route ahead only changes when the train moves on in its plan
r("if (s.kind === 'main' && s.route && !routeOK(t, s.route.r)) {","if (s.kind === 'main' && s.route && !routeOKc(t, s.route.r)) {")
r("function routeOK(t, r) {","function routeOKc(t, r) { const k = r.id + '|' + t.pi + t.state + (t.path.length ? t.path[t.path.length - 1].e : ''); if (t._okK !== k || t._okP !== t.plan) { t._okK = k; t._okP = t.plan; t._okV = routeOK(t, r); } return t._okV; }\nfunction routeOK(t, r) {")
# the Sud Express is divided at Guarda with both parts going on the same way
r('''  const ecs = SIM.svcById[t.svc.split]; if (!ecs || ecs.spawned) return;
  const half = Math.round(t.len / 2);''','''  const ecs = SIM.svcById[t.svc.split]; if (!ecs || ecs.spawned) return;
  if (ecs.fwd) { // the rear part follows the front one out in the same direction
    const back = ecs.len, front = t.len - back - 2;
    ecs.len = t.len; const r = makeTrain(ecs, t.path.map(p => ({ e: p.e, d: p.d })), t.headOff);
    ecs.len = back; r.len = back; let off = front + 2;
    while (r.path.length > 1 && r.headOff < off) { off -= r.headOff; const p = r.path.pop(); E(p.e).occ.delete(r.id); r.headOff = E(r.path[r.path.length - 1].e).len; }
    r.headOff -= off; trimTail(r); t.len = front; trimTail(t);
    ecs.spawned = true; r.state = 'dwell'; r.pi = 0; ecs.plan[0].aarr = SIM.t; r.dwellUntil = ecs.plan[0].dep; ecs.linkedFrom = null;
    log('info', `${t.num}: composição dividida em ${NET.loc[t.plan[t.plan.length - 1].loc].name} — a parte da frente segue para ${SIM.svcById[t.svc.next] ? SIM.svcById[t.svc.next].to : ''}, a de trás como ${ecs.num} para ${ecs.to}`, t);
    return;
  }
  const half = Math.round(t.len / 2);''')
r("s.origin === 'st' && s.cat === t.cat && s.plan[0].loc === here","s.origin === 'st' && s.cat === t.cat && Math.abs((s.len || CAT[s.cat].len) - t.len) < 5 && s.plan[0].loc === here")
r("// ── via banalizada: when is it worth running on the other track? ────────────",open('hold.js').read()+"// ── via banalizada: when is it worth running on the other track? ────────────")
r("    const soft = [], cands = [], committed =",'''    // held in a loop while a faster train goes by
    const inSt = E(s.e).stTrack ? E(s.e).st : null;
    const sgl = inSt && !E(ROUTES[s.routes[0]].last.e).dbl; // on single track only freight waits, and only while another road stays free
    if (inSt && (sgl ? goods(t) && freeTracksAt(inSt, 0) > 0 : !E(s.e).main) && !NET.st[inSt].bi && t.cat !== 'SOC' && !t.rescued) {
      if (t.holdX && (SIM.t > t.holdX.until || !stillBehind(t.holdX.x, inSt))) t.holdX = null;
      if (!t.holdX && t.holdDone !== inSt) { const x = overtaker(t, inSt, Math.max(SIM.t, t.state === 'dwell' ? t.dwellUntil : SIM.t)); if (x) { t.holdX = { x, until: SIM.t + 1500 }; t.holdDone = inSt; SIM.stats.held = (SIM.stats.held || 0) + 1; log('info', `${t.num} resguarda em ${NET.st[inSt].name}, linha ${E(s.e).tname}, para dar passagem ao ${x.num} (${CAT[x.cat].label})`, t); } }
      if (t.holdX) continue;
    }
    const Yh = s.homeOf, slow = Yh && E(s.e).dbl && !NET.st[Yh].bi && t.cat !== 'SOC' && !t.rescued && loopsAt(Yh).length ? overtaker(t, Yh, SIM.t + 60) : null;
    const soft = [], cands = [], committed =''')
r("        if (fin && le.main) score += 8;","        if (fin && le.main) score += 8;\n        if (slow && !fin && !le.main && le.len >= t.len + FIT) score -= 60;")
r("        if (!tgt.stop && E(r.last.e).v < 80) score += 6;",'''        if (!tgt.stop && E(r.last.e).v < 80) score += 6;
        // four tracks ahead: take a road that leads to this train's pair
        if (!fin && here && !here.rev && !leadsPair(t, le, r.last.d, nextSt(t.plan, t.plan.indexOf(here), 1))) score += 14;''')
r("// a station with a single platform road off the running lines",'''// does the road with circuit e, left in direction d, lead to the pair of tracks this train uses toward station Z?
function leadsPair(t, e, d, Z) {
  const T0 = Z && pairOf(e.st, Z); if (!T0) return true;
  const want = trainLineKind(t, T0), sx = sigAtEnd(e, d); if (sx < 0) return true;
  return S(sx).routes.some(id => { const T = TR(E(ROUTES[id].last.e).trk); return T && T.kind === want; });
}
// a station with a single platform road off the running lines''')
# ── speed: only what is live is updated each step ──
import re
s,n1=re.subn(r'(\w+)\.moving = 5;',r'\1.moving = 5; LIVEP.add(\1);',s)
s,n2=re.subn(r'n\.fail = (rnd\(900, 1800\)|1800);',r'n.fail = \1; LIVEP.add(n);',s)
s,n3=re.subn(r'e\.fail = rnd\(900, 1500\);',r'e.fail = rnd(900, 1500); LIVEE.add(e);',s)
assert (n1,n2,n3)==(3,2,1),(n1,n2,n3)
r("let ROUTES = [], LOCE = {};","let ROUTES = [], LOCE = {};\nconst LIVEP = new Set(), LIVEE = new Set(); // points moving or failed, circuits failed: the only ones that need a look each step\nlet AUTOS = [], sigTick = 0;")
r("  for (const n of NET.points) { if (n.moving > 0) n.moving -= dt; if (n.fail > 0) { n.fail -= dt; if (n.fail <= 0) { n.fail = 0; log('info', `${n.pname}: controlo restabelecido`); } } }",
  "  for (const n of LIVEP) { if (n.moving > 0) n.moving -= dt; if (n.fail > 0) { n.fail -= dt; if (n.fail <= 0) { n.fail = 0; log('info', `${n.pname}: controlo restabelecido`); } } if (!(n.moving > 0) && !n.fail) LIVEP.delete(n); }")
r("  for (const e of NET.edges) if (e.fail > 0) { e.fail -= dt; if (e.fail <= 0) { e.fail = 0; log('info', `CDV ${e.name || e.id} reposto ao serviço`); } }",
  "  for (const e of LIVEE) { e.fail -= dt; if (e.fail <= 0) { e.fail = 0; LIVEE.delete(e); log('info', `CDV ${e.name || e.id} reposto ao serviço`); } }")
i=s.index("  // fleeting (itinerário permanente)"); j=s.index("// ── trains ───",i)
s=s[:i]+'''  // fleeting (itinerário permanente)
  if (FLEET.size) for (const s of FLEET) if (s.pendingFleet) { if (!canSet(s.pendingFleet)) { setRoute(s.pendingFleet, true); s.pendingFleet = null; FLEET.delete(s); } } else FLEET.delete(s);
  // signal aspects: 0 stop · 1 caution (amarelo) · 2 clear (verde). A main signal without a route is at stop (see routeOff);
  // the automatic ones are read every other step
  if (!AUTOS.length) { AUTOS = NET.signals.filter(s => s.kind === 'auto'); for (const s of NET.signals) { s.aspect = 0; s.clear = false; } }
  const darkOf = s => s.trk !== undefined && NET.trks[s.trk].ban && NET.trks[s.trk].dir !== s.d; // the block is turned the other way
  if (sigTick++ % 2 === 0) for (const s of AUTOS) {
    s.dark = darkOf(s); let ok = !s.dark;
    if (ok) for (const id of s.sect) { const e = E(id); if (e.occ.size || e.fail || (e.lock && e.lock.state === 'shunt')) { ok = false; break; } }
    s.clear = ok;
  }
  for (const a of SIM.active) {
    if (a.r.entry < 0) continue; const s = S(a.r.entry); if (s.route !== a) continue;
    s.dark = darkOf(s);
    s.clear = a.state === 'set' && a.r.pts.every(p => N(p.n).moving <= 0 && N(p.n).pos === p.pos) && a.r.edges.every(x => !E(x.e).occ.size && !E(x.e).fail);
  }
  for (const s of AUTOS) s.aspect = !s.clear ? 0 : s.nxt >= 0 ? (S(s.nxt).clear ? 2 : 1) : 2;
  for (const a of SIM.active) {
    if (a.r.entry < 0) continue; const s = S(a.r.entry); if (s.route !== a) continue;
    s.aspect = !s.clear ? 0 : a.r.exit >= 0 ? (S(a.r.exit).clear ? 2 : 1) : N(a.r.endNode).type === 'boundary' ? 2 : 1;
  }
}
const FLEET = new Set();
const routeOff = s => { s.route = null; s.clear = false; s.aspect = 0; };

'''+s[j:]
r("if (s.route === a) s.route = null;\n      if (s.fleet) s.pendingFleet = a.r;","if (s.route === a) routeOff(s);\n      if (s.fleet) { s.pendingFleet = a.r; FLEET.add(s); }")
r("if (s && s.route === a) s.route = null;","if (s && s.route === a) routeOff(s);")
# standing trains look ahead every two seconds, new trains are formed every two seconds
r("    lookahead(t);\n    if (!t.revAt && SIM.t >= t.dwellUntil)","    if (!(SIM.t < t._lk)) { lookahead(t); t._lk = SIM.t + 2; }\n    if (!t.revAt && SIM.t >= t.dwellUntil)")
r("  const vp = lookahead(t);\n","  if (t.v === 0 && t.blockedBy === 'sig' && t.nextSig >= 0 && !S(t.nextSig).aspect && t.authSig !== t.nextSig && !t.shunt && SIM.t < t._lk) { t.heldT = (t.heldT || 0) + dt; return; }\n  const vp = lookahead(t); t._lk = SIM.t + 3;\n")
r("  for (const svc of SIM.svc) if (!svc.spawned && !svc.linkedFrom && SIM.t >= svc.spawnT) { if (trySpawn(svc)) svc.spawned = true; }\n","  if (arsAcc < dt) for (const svc of SIM.svc) if (!svc.spawned && !svc.linkedFrom && SIM.t >= svc.spawnT) { if (trySpawn(svc)) svc.spawned = true; }\n")
open('eng.js','w').write(s)
h=open('net_head.js').read()
if 'grp: o.grp' not in h:
    a="kind: o.kind || null, up }"; assert h.count(a)==1; h=h.replace(a,"kind: o.kind || null, grp: o.grp || null, up }"); open('net_head.js','w').write(h)
