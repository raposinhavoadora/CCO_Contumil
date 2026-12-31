
'use strict';
// ─────────────────────────────────────────────────────────────────────────────
// ENGINE — interlocking (encravamento), routes (itinerários), automatic block,
// train physics, station work, faults, ARS (automatic route setting per desk)
// ─────────────────────────────────────────────────────────────────────────────
const E = id => NET.edges[id], N = id => NET.nodes[id], S = id => NET.signals[id];
const endNode = (e, d) => d > 0 ? e.b : e.a;
const sigAtEnd = (e, d) => d > 0 ? e.sigB : e.sigA;
let ROUTES = [], LOCE = {};

const SIM = {
  t: 5.5 * 3600, tEnd: 10 * 3600, speed: 4, paused: true, trains: [], active: new Set(), svc: [], svcById: {},
  log: [], logSeq: 0, desks: {
    1: { name: 'Porto · São Bento · Campanhã · Contumil', short: 'Porto', reg: 'Porto', auto: true },
    2: { name: 'Gaia-Devesas · General Torres · Francelos · Granja · Esmoriz', short: 'Gaia · Espinho', reg: 'Porto', auto: true },
    3: { name: 'Ovar · Válega · Estarreja · Cacia · Aveiro', short: 'Ovar · Aveiro', reg: 'Norte', auto: true },
    4: { name: 'Linha de Leixões · São Gemil · Leça do Balio · Leixões', short: 'Leixões', reg: 'Porto', auto: true },
    5: { name: 'Rio Tinto · Ermesinde · São Romão · Lousado · Famalicão', short: 'Rio Tinto · Ermesinde', reg: 'Minho', auto: true },
    6: { name: 'Linha de Guimarães', short: 'Guimarães', reg: 'Minho', auto: true },
    7: { name: 'Nine · Ramal de Braga · Tadim', short: 'Nine · Braga', reg: 'Minho', auto: true },
    8: { name: 'Minho Norte · Barcelos · Viana do Castelo · Valença', short: 'Minho Norte', reg: 'Minho', auto: true },
    9: { name: 'Douro · Valongo · Penafiel · Caíde · Marco', short: 'Douro urbano', reg: 'Douro', auto: true },
    10: { name: 'Douro · Mosteirô · Régua · Pinhão · Tua · Pocinho · Barca d’Alva', short: 'Alto Douro', reg: 'Douro', auto: true },
    11: { name: 'Linha do Vouga · Espinho-Vouga · Sernada · Águeda · Aveiro-Vouga', short: 'Vouga', reg: 'Norte', auto: true } },
  faults: true, nextFault: 6.2 * 3600, stats: { spad: 0, wrong: 0, missed: 0, runthrough: 0, done: 0, punctual: 0, delaySum: 0, incidents: 0, vias: 0, contra: 0, pass: 0 },
  over: false, tid: 1,
};

function hhmm(t, sec) {
  t = Math.round(t); const h = Math.floor(t / 3600) % 24, m = Math.floor(t / 60) % 60, s = t % 60;
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + (sec ? ':' + String(s).padStart(2, '0') : '');
}
function log(sev, msg, train) {
  SIM.log.unshift({ id: SIM.logSeq++, t: SIM.t, sev, msg, train: train || null });
  if (SIM.log.length > 400) SIM.log.pop();
  if (typeof onLog === 'function') onLog(SIM.log[0]);
}

// ── topology helpers ────────────────────────────────────────────────────────
function nextState(eid, d) {
  const e = E(eid), nid = endNode(e, d), n = N(nid);
  let ne;
  if (n.type === 'point') ne = eid === n.c ? (n.pos === 'N' ? n.nrm : n.rev) : n.c;
  else if (n.edges.length === 2) ne = n.edges[0] === eid ? n.edges[1] : n.edges[0];
  else return null;
  return { e: ne, d: E(ne).a === nid ? 1 : -1, n: nid };
}
function trailOK(eid, n) {
  if (n.type !== 'point') return true;
  if (n.moving > 0) return false;
  return eid === n.c || (n.pos === 'N' ? eid === n.nrm : eid === n.rev);
}
function succAll(eid, d) {
  const e = E(eid), nid = endNode(e, d), n = N(nid), out = [];
  const push = (ne, pos) => { const d = E(ne).a === nid ? 1 : -1; if (!E(ne).oneway || E(ne).oneway === d) out.push({ e: ne, d, n: nid, pos }); };
  if (n.type === 'point') { if (eid === n.c) { push(n.nrm, 'N'); push(n.rev, 'R'); } else push(n.c, eid === n.nrm ? 'N' : 'R'); }
  else if (n.edges.length === 2) push(n.edges[0] === eid ? n.edges[1] : n.edges[0], null);
  return out;
}

function initEngine() {
  buildNetwork();
  // routes: from every controlled signal to the next signal in the same direction (or buffer/boundary)
  for (const s of NET.signals) {
    s.routes = [];
    const e = E(s.e), d0 = e.b === s.n ? 1 : -1;
    if (s.kind === 'auto') {
      s.sect = []; let cur = { e: s.e, d: d0 };
      for (let i = 0; i < 40; i++) {
        const nx = nextState(cur.e, cur.d); if (!nx) break;
        s.sect.push(nx.e); cur = nx;
        if (sigAtEnd(E(cur.e), cur.d) >= 0) break;
        const en = N(endNode(E(cur.e), cur.d)); if (en.type !== 'joint') break;
      }
      s.nxt = sigAtEnd(E(cur.e), cur.d);
      continue;
    }
    const dfs = (eid, d, edges, pts, depth) => {
      for (const nx of succAll(eid, d)) {
        const pts2 = nx.pos ? pts.concat([{ n: nx.n, pos: nx.pos, k: edges.length }]) : pts;
        const edges2 = edges.concat([{ e: nx.e, d: nx.d }]);
        const sg = sigAtEnd(E(nx.e), nx.d), en = N(endNode(E(nx.e), nx.d));
        if (sg >= 0 || en.type === 'buffer' || en.type === 'boundary' || depth > 30) {
          const r = { id: ROUTES.length, entry: s.id, exit: sg, endNode: en.id, edges: edges2, pts: pts2,
            div: edges2.filter(x => E(x.e).div).length };
          r.last = edges2[edges2.length - 1];
          ROUTES.push(r); s.routes.push(r.id);
        } else dfs(nx.e, nx.d, edges2, pts2, depth + 1);
      }
    };
    dfs(s.e, d0, [], [], 0);
  }
  // home signals → which station they lead into
  for (const s of NET.signals) {
    if (s.kind !== 'main') continue;
    const st0 = E(s.e).st;
    if (!st0 && s.routes.length) { const r = ROUTES[s.routes[0]]; s.homeOf = E(r.edges[0].e).st; }
  }
  // location → edges
  for (const id in NET.loc) LOCE[id] = new Set();
  for (const e of NET.edges) if (e.st) LOCE[e.st].add(e.id);
  for (const h of NET.halts) for (const m of h.marks) LOCE[h.id].add(m.e);
  for (const k in NET.bounds) {
    const b = NET.bounds[k];
    for (const nid of b.outFar) for (const eid of N(nid).edges) LOCE[k].add(eid);
  }
}

// distance (m) to the nearest circuit of a place running forward, without reversing (ignores point positions).
// One backward Dijkstra per place, computed when first needed.
function hpush(h, x) { h.push(x); let i = h.length - 1; while (i > 0) { const j = (i - 1) >> 1; if (h[j][0] <= h[i][0]) break; [h[i], h[j]] = [h[j], h[i]]; i = j; } }
function hpop(h) { const top = h[0], last = h.pop(); if (h.length) { h[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < h.length && h[l][0] < h[m][0]) m = l; if (r < h.length && h[r][0] < h[m][0]) m = r; if (m === i) break; [h[i], h[m]] = [h[m], h[i]]; i = m; } } return top; }
let PRED = null; const DIST = new Map();
// a route may be this much longer than the shortest way before it counts as going round a loop of lines
const LOOPSLACK = 2500;
function distTo(eid, d, loc) {
  let D = DIST.get(loc);
  if (!D) {
    if (!PRED) {
      PRED = Array.from({ length: NET.edges.length * 2 }, () => []);
      for (const e of NET.edges) for (const d0 of [1, -1]) for (const nx of succAll(e.id, d0)) PRED[nx.e * 2 + (nx.d > 0 ? 1 : 0)].push(e.id * 2 + (d0 > 0 ? 1 : 0));
    }
    D = new Float32Array(NET.edges.length * 2).fill(Infinity);
    const h = [];
    for (const id of LOCE[loc] || []) for (const k of [id * 2, id * 2 + 1]) { D[k] = 0; hpush(h, [0, k]); }
    while (h.length) { const [c, k] = hpop(h); if (c > D[k]) continue; for (const p of PRED[k]) { const nc = c + E(p >> 1).len; if (nc < D[p]) { D[p] = nc; hpush(h, [nc, p]); } } }
    DIST.set(loc, D);
  }
  return D[eid * 2 + (d > 0 ? 1 : 0)];
}
function reach(eid, d, loc) { return distTo(eid, d, loc) < Infinity; }
// how far a train taking route r still has to go to reach loc; and whether that is about the shortest way from r's signal
function routeDist(r, loc) {
  if (r.L === undefined) r.L = r.edges.reduce((a, x) => a + E(x.e).len, 0);
  return r.edges.some(x => LOCE[loc].has(x.e)) ? 0 : r.L + distTo(r.last.e, r.last.d, loc);
}
const BESTR = new Map(), BESTA = new Map();
function headsFor(r, loc) {
  const key = r.entry + '>' + loc;
  let best = BESTR.get(key);
  if (best === undefined) { best = Math.min(...S(r.entry).routes.map(id => routeDist(ROUTES[id], loc))); BESTR.set(key, best); }
  return best === Infinity || routeDist(r, loc) <= best + LOOPSLACK;
}
// the plan index a route from signal sig serves: halts the train passes before reaching sig are behind it
function planIdxAt(t, sig) {
  let i = t.state === 'dwell' ? t.pi + 1 : t.pi;
  if ((t.state !== 'run' && t.state !== 'dwell') || sig < 0) return i; // also from a halt: other halts may lie before the signal
  if (!t._ph || t._ph.t !== SIM.t || t._ph.sig !== sig) {
    const set = new Set(); let cur = t.path[t.path.length - 1];
    for (let k = 0; k < 80; k++) { set.add(cur.e); if (sigAtEnd(E(cur.e), cur.d) === sig) break; const nx = nextState(cur.e, cur.d); if (!nx) break; cur = nx; }
    t._ph = { t: SIM.t, sig, set };
  }
  const passed = p => { const L = NET.loc[p.loc].type; if (L !== 'halt' && (L !== 'st' || p.stop || p.rev)) return false; for (const e of LOCE[p.loc]) if (t._ph.set.has(e) && (L === 'halt' || E(e).stTrack)) return true; return false; };
  while (t.plan[i + 1] && passed(t.plan[i])) i++;
  return i;
}
function targetLoc(t) {
  if (!t.plan) return null;
  const i = t.state === 'dwell' ? t.pi + 1 : t.pi;
  return t.plan[i] ? t.plan[i].loc : null;
}
function routeOK(t, r) {
  if (!t.plan) return true;
  const i = planIdxAt(t, r.entry);
  const loc = t.plan[i] && t.plan[i].loc; if (!loc) return true;
  if (!headsFor(r, loc)) return false; // the long way round a loop of lines
  const after = t.plan[i + 1];
  // the route stops short of the next place: it must lead there, and on toward the place after it the short way
  if (!r.edges.some(x => LOCE[loc].has(x.e))) return reach(r.last.e, r.last.d, loc) && (!after || !!t.plan[i].rev || headsFor(r, after.loc));
  // the route takes the train into its next location: it must also be able to continue from there
  // the route already runs through this place and out of it: it must head for the next one
  if (after && E(r.last.e).st !== loc) return r.edges.some(x => LOCE[after.loc].has(x.e)) || (reach(r.last.e, r.last.d, after.loc) && headsFor(r, after.loc));
  if (after && E(r.last.e).st === loc) {
    // look a few places ahead (up to a reversal): a road can lead to the next station but nowhere beyond it
    let k = i + 1; while (k < Math.min(t.plan.length - 1, i + 3) && !t.plan[k].rev) k++;
    const rv = !!t.plan[i].rev, d = rv ? -r.last.d : r.last.d;
    // the road must lead on the short way to each of the next places, not only round a loop of lines
    for (let j = i + 1; j <= k; j++) {
      const L = t.plan[j].loc, key = r.entry + '>' + L + (rv ? 'R' : '');
      let best = BESTA.get(key);
      if (best === undefined) { best = Math.min(...S(r.entry).routes.map(id => ROUTES[id]).filter(q => E(q.last.e).st === loc).map(q => distTo(q.last.e, rv ? -q.last.d : q.last.d, L))); BESTA.set(key, best); }
      const dd = distTo(r.last.e, d, L);
      if (dd === Infinity || dd > best + LOOPSLACK) return false;
    }
    return true;
  }
  return true;
}
// a long train that fits no siding at Y may still be sent if a through route across Y and onward
// to a station that can hold it is available now: returns [route through Y, route beyond Y]
function throughChain(t, homeSig, depth) {
  depth = depth || 1;
  const rv = t.plan.find((p, i) => i >= t.pi && p.rev), dest = (rv || t.plan[t.plan.length - 1]).loc;
  const pref = r => r.div + (r.edges.some(x => E(x.e).under) ? (t.svc.under ? -10 : 10) : 0);
  const wrongWay = r => { const T = TR(E(r.last.e).trk); return !!(T && T.ban && r.last.d !== T.pref && !trkFailed(NET.trks[T.pair])); };
  const r2s = S(homeSig).routes.map(id => ROUTES[id]).filter(r => !canSet(r) && r.exit >= 0 && reach(r.last.e, r.last.d, dest) && headsFor(r, dest)).sort((a, b) => pref(a) - pref(b));
  for (const r2 of r2s) for (const r3 of S(r2.exit).routes.map(id => ROUTES[id]).sort((a, b) => pref(a) - pref(b))) {
    if (canSet(r3) || wrongWay(r3) || !(r3.edges.some(x => LOCE[dest].has(x.e)) || reach(r3.last.e, r3.last.d, dest)) || !headsFor(r3, dest)) continue;
    const Z = r3.exit >= 0 ? S(r3.exit).homeOf : null;
    if (!Z || freeFor(t, S(r3.exit), Z) - inboundTo(Z) >= 1 || termFree(t, Z)) return [r2, r3];
    const stopsAtZ = t.plan.some((p, i) => i >= t.pi && p.loc === Z && p.stop);
    if (depth < 4 && !stopsAtZ && freeFrom(S(r3.exit), 0) - inboundTo(Z) > 0) { const rest = throughChain(t, r3.exit, depth + 1); if (rest) return [r2, r3, ...rest]; }
  }
  return null;
}

// a goods train ending its run at Y can always go into a free terminal road there
const termFree = (t, Y) => t.cat === 'MERC' && t.plan[t.plan.length - 1].loc === Y && NET.st[Y] && NET.st[Y].tracks.some(x => x.e.term && !x.e.occ.size && !x.e.lock && x.len >= t.len);

// ── interlocking ────────────────────────────────────────────────────────────
function pointOcc(n) { return E(n.c).occ.size || E(n.nrm).occ.size || E(n.rev).occ.size; }
// via banalizada: each track has an orientation; it can only be turned round when nothing on it runs, or is signalled, the other way
const TR = id => id === undefined || id === null ? null : NET.trks[id];
function trkBusy(T, d) {
  for (const id of T.edges) {
    const e = E(id);
    if (e.occ.size) for (const tid of e.occ) { const x = SIM.trains.find(q => q.id === tid); if (!x) continue; const p = x.path.find(q => q.e === id); if (p && p.d !== d) return x; }
    if (e.lock && e.lock.r && e.lock.r.edges) { const x = e.lock.r.edges.find(q => q.e === id); if (x && x.d !== d) return e.lock; }
  }
  return null;
}
function canSet(r) {
  const s = S(r.entry);
  if (s.route) return 'O sinal já tem itinerário estabelecido';
  for (const x of r.edges) {
    const e = E(x.e);
    if (e.lock) return 'Via já reservada por outro itinerário';
    // a failed (falsely occupied) circuit does not stop the route being locked, but the signal stays closed
    if (e.occ.size) return 'Circuito de via ocupado';
    if (e.xing) for (const id of e.xing) { const o = E(id); if (o.lock || o.occ.size) return 'Atravessamento ocupado ou reservado'; }
  }
  const T = TR(E(r.last.e).trk);
  if (T && T.ban && trkBusy(T, r.last.d)) return 'Via orientada no sentido contrário';
  for (const p of r.pts) {
    const n = N(p.n);
    if (n.pos !== p.pos || n.moving > 0) {
      if (n.lock) return `${n.pname} encravada noutra posição`;
      if (n.fail) return `${n.pname} sem controlo (avaria)`;
      if (pointOcc(n)) return `${n.pname} ocupada`;
    }
  }
  return null;
}
function setRoute(r, quiet) {
  const why = canSet(r);
  if (why) { if (!quiet) log('warn', `Itinerário ${S(r.entry).name} → ${routeExitName(r)} recusado: ${why}`); return false; }
  const a = { r, state: 'set', ri: 0, seen: [], timer: 0 };
  for (const x of r.edges) E(x.e).lock = a;
  for (const p of r.pts) { const n = N(p.n); if (n.pos !== p.pos) { n.pos = p.pos; n.moving = 5; } n.lock = a; }
  S(r.entry).route = a; SIM.active.add(a);
  const T = TR(E(r.last.e).trk); if (T && T.ban) T.dir = r.last.d;
  return true;
}
function routeExitName(r) {
  if (r.exit >= 0) return S(r.exit).name;
  const n = N(r.endNode); return n.type === 'boundary' ? NET.bounds[n.bname].label : 'para-choques';
}
function releaseRoute(a) {
  for (const x of a.r.edges) if (E(x.e).lock === a) E(x.e).lock = null;
  for (const p of a.r.pts) if (N(p.n).lock === a) N(p.n).lock = null;
  const s = a.r.entry >= 0 ? S(a.r.entry) : null; if (s && s.route === a) s.route = null;
  SIM.active.delete(a);
}
function cancelRoute(s) {
  const a = s.route; if (!a) return;
  if (a.state !== 'set') { log('warn', `${s.name}: itinerário já percorrido — liberta-se automaticamente`); return; }
  const near = SIM.trains.find(t => t.nextSig === s.id && t.v > 0.5 && t.nextSigDist < brakeDist(t) + 400);
  s.fleet = false;
  if (near && s.aspect > 0) {
    a.state = 'cancel'; a.timer = 90;
    log('warn', `${s.name}: anulação com temporização (comboio ${near.num} em aproximação) — 90 s`);
  } else releaseRoute(a);
}
function brakeDist(t) { return t.v * t.v / (2 * t.dec); }
function movePoint(n) {
  if (n.lock) return log('warn', `${n.pname}: encravada por itinerário`);
  if (n.fail) return log('warn', `${n.pname}: sem controlo — aguarda equipa de manutenção`);
  if (pointOcc(n)) return log('warn', `${n.pname}: circuito ocupado`);
  n.pos = n.pos === 'N' ? 'R' : 'N'; n.moving = 5;
}

function updateInterlocking(dt) {
  for (const n of NET.points) { if (n.moving > 0) n.moving -= dt; if (n.fail > 0) { n.fail -= dt; if (n.fail <= 0) { n.fail = 0; log('info', `${n.pname}: controlo restabelecido`); } } }
  for (const e of NET.edges) if (e.fail > 0) { e.fail -= dt; if (e.fail <= 0) { e.fail = 0; log('info', `CDV ${e.name || e.id} reposto ao serviço`); } }
  for (const a of [...SIM.active]) {
    const ed = a.r.edges;
    if ((a.state === 'set' || a.state === 'cancel') && E(ed[0].e).occ.size) {
      // train has passed the signal: the signal is freed for a new route, the rest releases section by section
      a.state = 'used';
      const s = S(a.r.entry); if (s.route === a) s.route = null;
      if (s.fleet) s.pendingFleet = a.r;
    }
    if (a.state === 'cancel') { a.timer -= dt; if (a.timer <= 0) releaseRoute(a); continue; }
    if (a.state !== 'used') continue;
    for (let i = a.ri; i < ed.length; i++) if (E(ed[i].e).occ.size) a.seen[i] = true;
    while (a.ri < ed.length && a.seen[a.ri] && !E(ed[a.ri].e).occ.size) { if (E(ed[a.ri].e).lock === a) E(ed[a.ri].e).lock = null; a.ri++; }
    for (const p of a.r.pts) if (p.k < a.ri && N(p.n).lock === a) N(p.n).lock = null;
    if (a.ri >= ed.length) releaseRoute(a);
  }
  // fleeting (itinerário permanente)
  for (const s of NET.signals) if (s.pendingFleet) { if (!canSet(s.pendingFleet)) { setRoute(s.pendingFleet, true); s.pendingFleet = null; } }
  // signal aspects: 0 stop · 1 caution (amarelo) · 2 clear (verde)
  for (const s of NET.signals) {
    s.dark = s.trk !== undefined && NET.trks[s.trk].ban && NET.trks[s.trk].dir !== s.d; // the block is turned the other way
    if (s.kind === 'auto') s.clear = !s.dark && s.sect.every(id => !E(id).occ.size && !E(id).fail && !(E(id).lock && E(id).lock.state === 'shunt'));
    else {
      const a = s.route;
      s.clear = !!a && a.state === 'set' && a.r.pts.every(p => N(p.n).moving <= 0 && N(p.n).pos === p.pos) && a.r.edges.every(x => !E(x.e).occ.size && !E(x.e).fail);
    }
  }
  for (const s of NET.signals) {
    if (!s.clear) { s.aspect = 0; continue; }
    const nxt = s.kind === 'auto' ? s.nxt : s.route.r.exit;
    if (nxt >= 0) s.aspect = S(nxt).clear ? 2 : 1;
    else if (s.kind === 'auto') s.aspect = 2;
    else s.aspect = N(s.route.r.endNode).type === 'boundary' ? 2 : 1;
  }
}

// ── trains ──────────────────────────────────────────────────────────────────
const CAT = {
  URB: { label: 'Urbano', op: 'CP', vmax: 140, acc: 0.9, dec: 0.8, len: 61, dwell: 30, cls: 'urb' },
  REG: { label: 'Regional', op: 'CP', vmax: 120, acc: 0.6, dec: 0.7, len: 70, dwell: 40, cls: 'reg' },
  IR: { label: 'InterRegional', op: 'CP', vmax: 140, acc: 0.45, dec: 0.7, len: 135, dwell: 60, cls: 'ir' },
  IC: { label: 'Intercidades', op: 'CP', vmax: 200, acc: 0.45, dec: 0.7, len: 185, dwell: 60, cls: 'ld' },
  AP: { label: 'Alfa Pendular', op: 'CP', vmax: 220, acc: 0.6, dec: 0.8, len: 159, dwell: 60, cls: 'ap' },
  INT: { label: 'Celta (internacional)', op: 'CP · Renfe', vmax: 120, acc: 0.5, dec: 0.7, len: 70, dwell: 60, cls: 'int' },
  MERC: { label: 'Mercadorias', op: 'Medway', vmax: 100, acc: 0.15, dec: 0.45, len: 400, dwell: 0, cls: 'merc', man: 600 },
  // loco-hauled specials: at a reversal the locomotive runs round its train (man = seconds)
  ESP: { label: 'Comboio especial', op: 'CP', vmax: 100, acc: 0.3, dec: 0.55, len: 130, dwell: 90, cls: 'esp', man: 600 },
  CRZ: { label: 'Especial de cruzeiro', op: 'CP', vmax: 120, acc: 0.35, dec: 0.6, len: 160, dwell: 120, cls: 'crz', man: 600 },
  VG: { label: 'Regional do Vouga (via métrica)', op: 'CP', vmax: 70, acc: 0.5, dec: 0.7, len: 30, dwell: 30, cls: 'vg' },
  VGH: { label: 'Vouguinha histórico (via métrica)', op: 'CP', vmax: 50, acc: 0.25, dec: 0.5, len: 60, dwell: 60, cls: 'esp', man: 420 },
  VAC: { label: 'Marcha em vazio', op: 'CP', vmax: 100, acc: 0.6, dec: 0.7, len: 61, dwell: 0, cls: 'vac' },
  SOC: { label: 'Socorro · unidade diesel', op: 'IP', vmax: 100, acc: 0.6, dec: 0.8, len: 22, dwell: 0, cls: 'soc' },
};
// priority in a tie, after the Diretório da Rede (4.6): peak and off-peak ranks per kind of service
const PRIO = { AP: [1, 0], IC: [1, 0], INT: [1, 0], URB: [0, 4], IR: [2, 1], REG: [2, 1], ESP: [3, 2], CRZ: [2, 1], VG: [2, 1], VGH: [3, 2], MERC: [4, 3], VAC: [5, 5], SOC: [-1, -1] };
const isPeak = () => SIM.scn && SIM.scn.id !== 'sat' && ((SIM.t >= 6 * 3600 && SIM.t < 10 * 3600) || (SIM.t >= 16.5 * 3600 && SIM.t < 20.75 * 3600));
const prioOf = t => (PRIO[t.cat] || [3, 3])[isPeak() ? 0 : 1];
// trains that may be received on any road (no platform needed)
const goods = t => t.cat === 'MERC' || t.cat === 'SOC' || t.cat === 'VAC' || !!t.rescued;

// a road must hold the train with a little to spare; the shorter the road, the nearer to its end the train stops
const FIT = 3;
const stopGap = (len, elen) => Math.max(1.5, Math.min(15, (elen - len) / 2));
const holdGap = (t, e, max) => e.stTrack && t.len <= e.len ? Math.max(0.8, Math.min(max, stopGap(t.len, e.len) - 0.7)) : max;

function trainCovered(t) { let c = t.headOff; for (let i = 0; i < t.path.length - 1; i++) c += E(t.path[i].e).len; return c; }
function trimTail(t) {
  let covered = trainCovered(t);
  while (t.path.length > 1 && covered - E(t.path[0].e).len >= t.len) { covered -= E(t.path[0].e).len; const p = t.path.shift(); E(p.e).occ.delete(t.id); }
}
function makeTrain(svc, path, headOff) {
  const c = CAT[svc.cat];
  const t = { id: SIM.tid++, num: svc.num, svc, cat: svc.cat, plan: svc.plan, pi: 0, len: svc.len || c.len, vmax: c.vmax / 3.6, acc: c.acc, dec: c.dec,
    path, headOff, v: 0, state: 'run', dwellUntil: 0, nextSig: -1, nextSigDist: 1e9, authSig: -1, onSight: false, hist: [], delay: 0, stopDist: null, fault: 0, msgSig: -1 };
  for (const p of path) E(p.e).occ.add(t.id);
  svc.train = t; SIM.trains.push(t); trimTail(t);
  return t;
}
function removeTrain(t) {
  for (const p of t.path) E(p.e).occ.delete(t.id);
  SIM.trains.splice(SIM.trains.indexOf(t), 1);
  if (t.rescued && t.rescuedBy === 'SOC' && t.socUnit) socorroReturns(t.socUnit, t.plan[t.plan.length - 1].loc);
  if (typeof onTrainGone === 'function') onTrainGone(t);
}
function reverseTrain(t) {
  const tailOff = trainCovered(t) - t.len;
  t.path = t.path.reverse().map(p => ({ e: p.e, d: -p.d }));
  t.headOff = E(t.path[t.path.length - 1].e).len - Math.max(0, tailOff);
  trimTail(t);
}
function finishService(t, onTimeLimit) {
  const svc = t.svc, last = svc.plan[svc.plan.length - 1];
  if (svc.done || svc.noStats) return; svc.done = true;
  const d = Math.max(0, (last.aarr ?? last.apass ?? SIM.t) - last.t);
  SIM.stats.done++; SIM.stats.delaySum += d;
  const lim = (svc.cat === 'URB' ? 3 : 5) * 60 + 59;
  if (d <= lim) SIM.stats.punctual++;
  svc.finalDelay = d;
}

function stopTargetOn(t, eid, d, ds) {
  // distance from head to the scheduled stop point if it lies on edge eid (ds = distance to edge start)
  if (t.state !== 'run') return null;
  const tg = t.plan[t.pi]; if (!tg || !tg.stop) return null;
  const e = E(eid);
  if (tg.loc.startsWith('h_')) {
    if (!e.halts.includes(tg.loc)) return null;
    const m = NET.loc[tg.loc].rec.marks.find(m => m.e === eid); if (!m) return null;
    return ds + (d > 0 ? m.off : e.len - m.off);
  }
  if (e.st === tg.loc && e.stTrack && (e.plat || goods(t))) return ds + e.len - stopGap(t.len, e.len);
  return null;
}

function lookahead(t) {
  if (t.shunt) return shuntLook(t);
  const b = t.dec; let vp = 1e9;
  t.wall = 1e9; // distance to the nearest point it must not pass
  const lim = (dist, vt) => { const v = Math.sqrt(vt * vt + 2 * b * Math.max(0, dist)); if (v < vp) vp = v; if (!vt && dist < t.wall) t.wall = dist; };
  let vcur = 1e9; for (const p of t.path) vcur = Math.min(vcur, E(p.e).v);
  if (t.onSight) vcur = Math.min(vcur, 30);
  vp = Math.min(vcur / 3.6, t.vmax);
  t.nextSig = -1; t.nextSigDist = 1e9; t.stopDist = null; t.blockedBy = null;
  const h = t.path[t.path.length - 1];
  // another unit standing further along the same road (after a division, or a set waiting to be joined)
  for (const id of E(h.e).occ) {
    if (id === t.id) continue;
    const o = SIM.trains.find(x => x.id === id); if (!o) continue;
    const iv = occInterval(o, h.e), pos = h.d > 0 ? t.headOff : E(h.e).len - t.headOff;
    if (h.d > 0 && iv[0] >= pos - 1) { lim(iv[0] - pos - 10, 0); t.blockedBy = 'train'; }
    else if (h.d < 0 && iv[1] <= pos + 1) { lim(pos - iv[1] - 10, 0); t.blockedBy = 'train'; }
  }
  let cur = { e: h.e, d: h.d }, ds = -t.headOff;
  const maxD = Math.max(1800, t.v * t.v / (2 * b) + 800);
  const st0 = stopTargetOn(t, cur.e, cur.d, ds);
  if (st0 !== null && st0 > -20) { t.stopDist = st0; lim(st0, 0); }
  for (let steps = 0; steps < 80; steps++) {
    const ed = E(cur.e), dEnd = ds + ed.len;
    if (dEnd > maxD && t.nextSig >= 0) break;
    const n = N(endNode(ed, cur.d)), sg = sigAtEnd(ed, cur.d);
    if (sg >= 0) {
      const s = S(sg);
      if (t.nextSig < 0) { t.nextSig = sg; t.nextSigDist = dEnd; }
      if (t.authSig !== sg) {
        if (s.aspect === 0) { lim(dEnd - holdGap(t, ed, 12), 0); t.blockedBy = 'sig'; break; }
        if (s.kind === 'main' && s.route && !routeOK(t, s.route.r)) {
          lim(dEnd - holdGap(t, ed, 12), 0); t.blockedBy = 'wrong';
          if (t.msgSig !== sg && dEnd < 400) { t.msgSig = sg; SIM.stats.wrong++; log('radio', `Maquinista ${t.num}: itinerário no ${s.name} não serve o meu destino (${NET.loc[targetLoc(t)].name}). Aguardo.`, t); }
          break;
        }
      }
    }
    if (n.type === 'buffer') { lim(dEnd - holdGap(t, ed, 8), 0); break; }
    if (n.type === 'boundary') break;
    if (n.type === 'point' && !trailOK(cur.e, n)) { lim(dEnd - 20, 0); break; }
    const nx = nextState(cur.e, cur.d); if (!nx) { lim(dEnd - 10, 0); break; }
    const ne = E(nx.e);
    if (ne.occ.size && !ne.occ.has(t.id)) { lim(dEnd - 30, 0); t.blockedBy = t.blockedBy || 'train'; break; }
    let v = ne.v; if (t.onSight && t.authSig < 0 && sg < 0) v = Math.min(v, 30);
    if (t.authSig === sg && sg >= 0) v = Math.min(v, 30);
    lim(dEnd, v / 3.6);
    cur = nx; ds = dEnd;
    const st = stopTargetOn(t, cur.e, cur.d, ds);
    if (st !== null && t.stopDist === null) { t.stopDist = st; lim(st, 0); }
  }
  return vp;
}

function onEnterEdge(t, e, prev) {
  if (t.shunt) return;
  // leaving the station after running on the other track: is the other train still there, or behind it?
  if (t.over && e.ab && prev && prev.st) {
    for (const o of t.over) {
      if (o.Y !== prev.st) continue; o.gone = true;
      const x = SIM.trains.find(q => q.id === o.u); if (!x) continue;
      if (x.path.some(p => NET.trks[o.P].edges.includes(p.e)) || E(x.path[x.path.length - 1].e).st === o.Y) { SIM.stats.pass++; log('info', `Ultrapassagem: o ${t.num} (${CAT[t.cat].label}) passou à frente do ${x.num} (${CAT[x.cat].label}) pela via contrária, em ${NET.st[o.Y].name}`, t); }
    }
    t.over = t.over.filter(o => !o.gone); if (!t.over.length) t.over = null;
  }
  let tg = t.plan[t.pi];
  if (tg && tg.stop && prev && prev.halts.includes(tg.loc) && t.state === 'run') {
    const m = NET.loc[tg.loc].rec.marks.find(m => m.e === prev.id), h = t.path[t.path.length - 2];
    const atEnd = m && ((h.d > 0 && m.off > prev.len - 2) || (h.d < 0 && m.off < 2));
    if (!atEnd) {
      tg.missed = true; SIM.stats.missed++; t.pi++; tg = t.plan[t.pi];
      log('alarm', `${t.num}: paragem não efetuada no apeadeiro de ${NET.loc[t.plan[t.pi - 1].loc].name}`, t);
    }
  }
  if (prev && prev.st && prev.stTrack && e.st !== prev.st && tg && tg.loc === prev.st && tg.stop) {
    tg.missed = true; SIM.stats.missed++; t.pi++;
    log('alarm', `${t.num}: paragem não efetuada em ${NET.st[prev.st].name} (linha ${prev.tname}${prev.plat ? '' : ' sem cais'})`, t);
  }
  if (!tg) return;
  if (e.stTrack && e.st === tg.loc && tg.via && !tg.viaSeen) {
    tg.viaSeen = true;
    if (e.tname !== tg.via) { tg.viaReal = e.tname; SIM.stats.vias++; log('warn', `Mudança de linha: o ${t.num} entra em ${NET.st[e.st].name} pela linha ${e.tname} (prevista a ${tg.via})`, t); }
  }
  if (e.stTrack && e.st === tg.loc && !tg.stop) { tg.apass = SIM.t; t.delay = SIM.t - tg.t; t.pi++; }
  if (e.stTrack && e.st === tg.loc && tg.stop && !e.plat && !goods(t))
    log('warn', `${t.num} encaminhado para a linha ${e.tname} de ${NET.st[e.st].name}, sem cais de passageiros`, t);
}
function passSignal(t, s) {
  if (t.shunt) return; // rescue movement under written authorisation
  if (t.authSig === s.id) { t.authSig = -1; t.onSight = true; log('info', `${t.num} ultrapassou ${s.name} com autorização — marcha à vista`, t); return; }
  t.onSight = false;
  if (s.aspect === 0) {
    SIM.stats.spad++; SIM.stats.incidents++;
    log('alarm', `SPAD — ${t.num} ultrapassou ${s.name} fechado. Comboio imobilizado (frenagem de emergência).`, t);
    t.v = 0; t.fault = Math.max(t.fault, 300);
  }
}
function advance(t, dist) {
  t.headOff += dist;
  for (let guard = 0; guard < 20; guard++) {
    const h = t.path[t.path.length - 1], e = E(h.e);
    if (t.headOff <= e.len) break;
    const n = N(endNode(e, h.d)), sg = sigAtEnd(e, h.d);
    if (sg >= 0) passSignal(t, S(sg));
    if (n.type === 'boundary') {
      const tg = t.plan[t.pi];
      if (tg && tg.loc === n.bname) { tg.apass = SIM.t; t.delay = SIM.t - tg.t; }
      finishService(t); log('info', `${t.num} saiu da área de comando (${NET.bounds[n.bname].label})`, t);
      removeTrain(t); return;
    }
    if (n.type === 'buffer') { t.headOff = e.len; t.v = 0; log('alarm', `${t.num} embateu no para-choques!`, t); SIM.stats.incidents++; break; }
    if (n.type === 'point' && !trailOK(h.e, n)) {
      if (h.e !== n.c && n.moving <= 0) {
        n.pos = h.e === n.nrm ? 'N' : 'R'; n.fail = 1800; SIM.stats.runthrough++; SIM.stats.incidents++;
        log('alarm', `${n.pname} talonada por ${t.num} — agulha avariada (30 min)`, t);
      } else { t.headOff = e.len; t.v = 0; break; }
    }
    const nx = nextState(h.e, h.d);
    t.headOff -= e.len; t.path.push({ e: nx.e, d: nx.d }); E(nx.e).occ.add(t.id);
    onEnterEdge(t, E(nx.e), e);
  }
  trimTail(t);
}

function trainStep(t, dt) {
  if (t.state === 'base') { t.v = 0; t.nextSig = -1; return; }
  if (t.fault > 0) { t.fault -= dt; t.v = Math.max(0, t.v - 1.2 * dt); if (t.v > 0) advance(t, t.v * dt); if (t.fault <= 0 && t.faultMsg) { log('radio', `${t.num}: avaria resolvida, retomo a marcha.`, t); t.faultMsg = null; } return; }
  if (t.state === 'swait') { t.v = 0; t.nextSig = -1; return; }
  if (t.state === 'dwell') {
    t.v = 0;
    if (t.revAt) {
      if (t.manWait) { if (manStart(t)) t.manWait = false; }
      else if (SIM.t >= t.revAt) {
        reverseTrain(t); t.revAt = 0; t.msgSig = -1;
        if (t.manEdge != null) { const e = E(t.manEdge); if (e.lock === t.manLock) e.lock = null; t.manEdge = null; }
        log('radio', `${t.num}: inversão concluída em ${NET.loc[t.plan[t.pi].loc].name}, pronto a partir.`, t);
      }
    }
    lookahead(t);
    if (!t.revAt && SIM.t >= t.dwellUntil) { t.state = 'run'; t.pendingDep = t.plan[t.pi]; t.pi++; }
    return;
  }
  if (t.state === 'term') {
    t.v = 0; t.nextSig = -1;
    if (t.rescued) { if (SIM.t >= t.termT + 600) { log('info', `${t.num}: ${t.cat === 'MERC' ? 'vagões resguardados' : 'passageiros transbordados'}; composição ${t.rescuedBy === 'SOC' ? 'rebocada pelo Socorro' : 'em marcha'} para a oficina`, t); removeTrain(t); } return; }
    const nx = t.svc.next && SIM.svcById[t.svc.next];
    // a set with a long wait does not stand on a running line: it goes to the sidings and is formed again for its next train
    if (nx && !t.svc.split && nx.plan[0].dep - SIM.t > 600) {
      const e = E(t.path[t.path.length - 1].e), st = NET.st[e.st];
      if (st && st.dirMain && (e.main || loneLoop(st))) { nx.linkedFrom = null; t.svc.next = null; return; }
    }
    // a double set due to be divided here: the rear unit leaves as empty stock
    if (t.svc.split && !t.splitDone && SIM.t >= t.termT + 120) splitTrain(t);
    const turn = t.cat === 'URB' || t.cat === 'VAC' ? 240 : t.cat === 'MERC' ? 1800 : 600;
    if (nx && SIM.t >= t.termT + turn) {
      const h = t.path[t.path.length - 1], n1 = nx.plan[1] && nx.plan[1].loc;
      if (!n1 || distTo(h.e, -h.d, n1) < distTo(h.e, h.d, n1)) reverseTrain(t);
      t._kind = null; t.svc = nx; t.num = nx.num; t.plan = nx.plan; t.pi = 0; nx.train = t; nx.spawned = true;
      t.plan[0].aarr = SIM.t; t.state = 'dwell'; t.dwellUntil = Math.max(SIM.t + 60, t.plan[0].dep); t.msgSig = -1;
      if (typeof onTrainRenumber === 'function') onTrainRenumber(t);
    } else if (!nx && SIM.t >= t.termT + 180) { log('info', `${t.num} recolhido ao parque em ${NET.loc[t.plan[t.plan.length - 1].loc].name}`, t); removeTrain(t); }
    return;
  }
  const vp = lookahead(t);
  if (t.v < vp) t.v = Math.min(vp, t.v + t.acc * dt * (1 - 0.5 * t.v / t.vmax));
  else t.v = Math.max(vp, t.v - (t.v - vp > 1.5 ? 1.6 : 1.0) * t.dec * dt);
  const near = t.stopDist !== null && E(t.path[t.path.length - 1].e).stTrack ? Math.min(6, stopGap(t.len, E(t.path[t.path.length - 1].e).len) * 0.4) : 6;
  if (t.v < 0.5 && t.stopDist !== null && t.stopDist > near / 2 && t.blockedBy !== 'sig' && t.blockedBy !== 'wrong' && t.blockedBy !== 'train') t.v = Math.min(0.6, Math.max(t.v, Math.min(vp + 0.3, 0.6)));
  if (t.v < 4 && t.v * dt > t.wall) t.v = Math.max(0, t.wall) / dt; // at walking pace it stops on the spot
  if (t.pendingDep && t.v > 0.3) { t.pendingDep.adep = SIM.t; t.delay = SIM.t - t.pendingDep.dep; t.pendingDep = null; }
  if (t.v > 0) advance(t, t.v * dt);
  if (!SIM.trains.includes(t)) return;
  if (t.shunt) { if (t.stopDist !== null && t.stopDist < 8 && t.v < 0.3) couple(t); return; }
  t.heldT = t.v < 0.1 && t.blockedBy === 'sig' ? (t.heldT || 0) + dt : 0;
  const tg = t.plan[t.pi];
  if (tg && tg.stop && t.stopDist !== null && (t.stopDist < near && t.v < 0.15 || t.stopDist < near / 2 + 0.3 && t.v < 0.7)) {
    t.v = 0; tg.aarr = SIM.t; t.delay = Math.max(t.delay, SIM.t - tg.t);
    if (t.pi === t.plan.length - 1) {
      if (t.cat === 'SOC') {
        t.state = 'swait'; t.swaitT = SIM.t;
        const ft = SIM.trains.find(x => x.id === t.rescue);
        if (ft && ft.severe) log('radio', `Socorro em ${NET.loc[tg.loc].name}: pronto para entrar no cantão do ${ft.num}. Aguardo autorização de marcha.`, t);
      } else { t.state = 'term'; t.termT = SIM.t; finishService(t); linkOnArrival(t); }
    }
    else {
      t.state = 'dwell'; t.dwellUntil = Math.max(SIM.t + (tg.loc.startsWith('h_') ? CAT[t.cat].dwell : CAT[t.cat].dwell + 15), tg.dep);
      if (tg.rev) startReversal(t, tg);
    }
  }
}
// a station with a single platform road off the running lines: it is needed for overtaking, not for storing sets
const loneLoop = st => st.tracks.filter(tr => tr.e.plat && !tr.e.main).length <= 1;
// a train that ends its service stays on its road if a later departure from here can use it
function linkOnArrival(t) {
  if (t.svc.next || t.rescued) return;
  const here = t.plan[t.plan.length - 1].loc;
  const dep = SIM.svc.filter(s => !s.spawned && !s.linkedFrom && s.origin === 'st' && s.cat === t.cat && s.plan[0].loc === here && s.plan[0].dep >= SIM.t - 900 && s.plan[0].dep <= SIM.t + 5400)
    .sort((a, b) => a.plan[0].dep - b.plan[0].dep)[0];
  if (!dep) return;
  t.svc.next = dep.id; dep.linkedFrom = t.svc.id;
  log('info', `${t.num} fica estacionado em ${NET.loc[here].name}, linha ${E(t.path[t.path.length - 1].e).tname}: forma o ${dep.num} das ${hhmm(dep.plan[0].dep)}`, t);
}

// ── reversals (inversão de marcha) ──────────────────────────────────────────
function startReversal(t, tg) {
  const man = CAT[t.cat].man;
  t.revAt = SIM.t + (man || 120); t.dwellUntil = Math.max(t.revAt + 60, tg.dep);
  if (!man) { log('radio', `${t.num}: inversão de marcha em ${NET.loc[tg.loc].name}, maquinista muda de cabine.`, t); return; }
  t.manWait = !manStart(t);
  if (t.manWait) log('warn', `${t.num} em ${NET.loc[tg.loc].name}: a locomotiva precisa de uma linha livre ao lado para contornar a composição. Liberte uma linha adjacente.`, t);
}
// the locomotive runs round its train: it needs the road alongside, which stays reserved meanwhile
function manStart(t) {
  const e0 = E(t.path[t.path.length - 1].e), st = NET.st[e0.st]; if (!st) return true;
  const me = st.tracks.find(x => x.e === e0); if (!me) return true;
  const nb = st.tracks.find(x => x !== me && Math.abs(x.y - me.y) === 16 && !x.e.occ.size && !x.e.lock && !x.e.fail && !x.e.term);
  if (!nb) return false;
  t.manLock = { state: 'man', r: { edges: [], pts: [] } }; t.manEdge = nb.e.id; nb.e.lock = t.manLock;
  t.revAt = SIM.t + CAT[t.cat].man; t.dwellUntil = Math.max(t.revAt + 60, t.plan[t.pi].dep);
  log('radio', `${t.num} em ${st.name}: inversão de marcha — a locomotiva contorna a composição pela linha ${nb.n} (${Math.round(CAT[t.cat].man / 60)} min).`, t);
  return true;
}

// the place that tells which way a departing train has to face: two ahead, unless it reverses at the first
const aimOf = plan => plan[1].rev || !plan[2] ? plan[1].loc : plan[2].loc;
// ── spawning ────────────────────────────────────────────────────────────────
function trySpawn(svc) {
  const c = CAT[svc.cat], len = svc.len || c.len;
  if (svc.origin === 'bound') {
    const b = NET.bounds[svc.plan[0].loc], e = E(b.inE);
    if (e.occ.size || e.lock) return false;
    const d = e.a === b.inFar ? 1 : -1;
    const t = makeTrain(svc, [{ e: e.id, d }], Math.min(e.len - 50, len + 400));
    t.v = Math.min(t.vmax, 22); t.pi = 1; svc.plan[0].apass = SIM.t; t.delay = SIM.t - svc.plan[0].t;
    log('info', `${svc.num} (${c.label}) entrou na área: ${b.label}`, t);
    return true;
  }
  const st = NET.st[svc.plan[0].loc], nextLoc = svc.plan[1].loc;
  // the last free roads are promised to trains on their way in (goods may also start from a terminal road)
  const free = svc.cat === 'MERC' ? st.tracks.filter(tr => !tr.e.occ.size && !tr.e.lock && !tr.e.fail && !tr.e.depot && tr.len >= len).length : freeTracksAt(st.id, 0);
  if (free - inboundTo(st.id) < 1) return false;
  const cands = st.tracks.filter(tr => !tr.e.depot && (tr.e.plat && !tr.e.occ.size && !tr.e.lock && tr.len >= len + FIT || ((svc.cat === 'MERC' || svc.cat === 'VAC') && !tr.e.occ.size && !tr.e.lock && tr.len >= len)));
  // the booked road first, then roads off the main lines; a main line only at the last moment, and its own direction first
  const lead = svc.plan[0].dep - SIM.t, dirE = distTo(st.tracks[0].e.id, 1, svc.plan[1].loc) < Infinity ? 1 : -1;
  const rank = tr => (tr.n === svc.plan[0].via ? 0 : 1) + (tr.e.main && st.dirMain ? ((dirE > 0) === (tr.y < st.y) ? 4 : 8) : 0) + (tr.e.grp && !tr.e.grp.includes(svc.cat) ? 2 : 0) + (tr.e.plat || svc.cat === 'MERC' ? 0 : 20);
  cands.sort((a, b) => rank(a) - rank(b));
  if (st.dirMain && st.tracks.some(tr => tr.e.plat && !tr.e.main)) for (let i = cands.length - 1; i >= 0; i--) { const q = rank(cands[i]) & 12; if (q && lead > (q >= 8 ? -240 : 210)) cands.splice(i, 1); }
  if (svc.cat === 'MERC') cands.sort((a, b) => b.e.term - a.e.term);
  // only roads that lead the short way to the next place and the one after it (not round a loop of lines)
  const farLoc = aimOf(svc.plan);
  // on single track no train is formed on a road that the others need to get past each other, however late it is
  if (innerSt(st.id) && !safeState(svc, st.id, svc.plan.map(p => p.loc)) && (SIM.t < svc.plan[0].dep + 900 || safeState(null, null))) return false;
  const dd = tr => Math.min(...[1, -1].map(d => reach(tr.e.id, d, nextLoc) ? distTo(tr.e.id, d, farLoc) : Infinity));
  const best = Math.min(...st.tracks.filter(tr => !tr.e.depot).map(dd));
  for (const tr of cands) {
    if (dd(tr) === Infinity || dd(tr) > best + LOOPSLACK) continue;
    for (const d of [1, -1].sort((a, b) => distTo(tr.e.id, a, farLoc) - distTo(tr.e.id, b, farLoc))) {
      if (!reach(tr.e.id, d, nextLoc) || !reach(tr.e.id, d, farLoc)) continue;
      // a set that another unit will join on the platform forms at the buffer end, leaving room behind it
      const joiner = SIM.svc.some(e => e.attach === svc.id);
      const t = makeTrain(svc, [{ e: tr.e.id, d }], joiner ? Math.min(tr.len - 20, len + 25) : tr.len - stopGap(len, tr.len));
      t.state = 'dwell'; t.dwellUntil = svc.plan[0].dep; svc.plan[0].aarr = SIM.t;
      log('info', `${svc.num} (${c.label}) formado em ${st.name}, linha ${tr.n}`, t);
      return true;
    }
  }
  if (!svc.spawnWarned && SIM.t > svc.plan[0].dep - 120) { svc.spawnWarned = true; log('warn', `${svc.num}: sem linha livre em ${st.name} para formar a composição`); }
  return false;
}

// ── faults ──────────────────────────────────────────────────────────────────
function rnd(a, b) { return a + Math.random() * (b - a); }
function injectFault() {
  const k = Math.random();
  if (k < 0.4) {
    const near = new Set();
    for (const t of SIM.trains) { if (t.v < 1 && t.nextSigDist > 400) continue; let cur = t.path[t.path.length - 1];
      for (let i = 0, d = -t.headOff; i < 30 && d < brakeDist(t) + 1500; i++) { const nx = nextState(cur.e, cur.d); if (!nx) break; d += E(cur.e).len; near.add(nx.e); cur = nx; } }
    const cands = NET.edges.filter(e => !e.st && e.len > 800 && !e.occ.size && !e.lock && !e.fail && e.sigA + e.sigB > -2 && !near.has(e.id));
    const e = cands[Math.floor(Math.random() * cands.length)]; if (!e) return;
    e.fail = rnd(900, 1500);
    log('alarm', `Avaria: falsa ocupação de CDV ${locOfEdge(e)}. Autorize os comboios a ultrapassar o sinal fechado em marcha à vista.`);
  } else if (k < 0.7) {
    const cands = NET.points.filter(n => !n.lock && !n.fail && !pointOcc(n) && SIM.trains.length);
    const n = cands[Math.floor(Math.random() * cands.length)]; if (!n) return;
    n.fail = rnd(900, 1800);
    log('alarm', `Avaria: ${n.pname} (${NET.st[n.st] ? NET.st[n.st].name : ''}) sem controlo, presa em ${n.pos === 'N' ? 'normal' : 'inversa'}. Equipa de manutenção a caminho.`);
  } else {
    const cands = SIM.trains.filter(t => t.state === 'run' && t.v > 5 && !t.fault && t.cat !== 'SOC' && !t.rescued && !t.shunt);
    const t = cands[Math.floor(Math.random() * cands.length)]; if (!t) return;
    // the first train failure of the shift, and some later ones, leave the train without traction
    const rescueOn = SIM.trains.some(x => x.severe) || !SOC.units.some(u => u.train && u.train.state === 'base');
    if (!rescueOn && (SIM.severeN || 0) < 3 && (!SIM.severeN || Math.random() < 0.2)) {
      SIM.severeN = (SIM.severeN || 0) + 1;
      const why = ['avaria grave de tração', 'rodado bloqueado', 'colhida de um veículo numa passagem de nível', 'embate numa árvore caída na via'][Math.floor(Math.random() * 4)];
      t.fault = Infinity; t.severe = true; t.failT = SIM.t; t.v = Math.min(t.v, 8); sectionOf(t);
      log('alarm', `${t.num}: ${why} ao km ${trainKm(t).toFixed(1)}${whereIs(E(t.path[t.path.length - 1].e))}. Comboio sem marcha — pede o Socorro.`, t);
    } else {
      t.fault = rnd(300, 700); t.faultMsg = true;
      log('radio', `Maquinista ${t.num}: avaria no material, imobilizado ao km ${trainKm(t).toFixed(1)}${whereIs(E(t.path[t.path.length - 1].e))}. Previsão ${Math.round(t.fault / 60)} min.`, t);
    }
  }
  SIM.stats.incidents++;
}
// where on the network an edge is, in words
function whereIs(e) { return e.st ? ` (${NET.st[e.st].name})` : e.ab ? ` (${NET.loc[e.ab[0]].name} – ${NET.loc[e.ab[1]].name})` : ''; }
function locOfEdge(e) {
  const a = N(e.a), b = N(e.b);
  return `ao km ${((a.km + b.km) / 2).toFixed(1)}${whereIs(e)}`;
}
function trainKm(t) {
  const h = t.path[t.path.length - 1], e = E(h.e), a = N(e.a), b = N(e.b);
  const f = Math.min(1, Math.max(0, t.headOff / e.len)); const fa = h.d > 0 ? f : 1 - f;
  return a.km + (b.km - a.km) * fa;
}

// ── ARS (automatic route setting) for desks left on automatic ───────────────
function freeTracksAt(stId, len) {
  const st = NET.st[stId]; if (!st) return 9;
  return st.tracks.filter(tr => !tr.e.occ.size && !tr.e.lock && !tr.e.fail && !tr.e.term && !tr.e.depot && tr.len >= len).length;
}
// free station tracks that a home signal can route into
function freeFrom(s, len, plat) {
  const seen = new Set();
  for (const id of s.routes) { const e = E(ROUTES[id].last.e); if (e.stTrack && !e.term && !e.depot && !e.occ.size && !e.lock && !e.fail && e.len >= (len || 0) && (!plat || e.plat)) seen.add(e.id); }
  return seen.size;
}
// free roads behind home signal s at station Y that can take train t: long enough, a platform if it stops,
// and leading on toward its next place unless it ends or reverses at Y
function freeFor(t, s, Y) {
  const plat = needsPlat(t, Y), i = t.plan.findIndex((p, k) => k >= t.pi && p.loc === Y);
  const nxt = i >= 0 && !t.plan[i].rev && t.plan[i + 1] ? t.plan[i + 1].loc : null;
  const seen = new Set();
  for (const id of s.routes) {
    const r = ROUTES[id], e = E(r.last.e);
    if (!e.stTrack || e.term || e.depot || e.occ.size || e.lock || e.fail || e.len < t.len + FIT || (plat && !e.plat)) continue;
    if (nxt && !reach(e.id, r.last.d, nxt)) continue;
    seen.add(e.id);
  }
  return seen.size;
}
// a passenger train that stops at Y can only be received on a platform road
const needsPlat = (t, Y) => !goods(t) && t.plan.some((p, i) => i >= t.pi && p.loc === Y && p.stop);
// trains already given a route toward station st (each will need a track there)
// (plus trains already standing at one of its home signals, whose routes have been used up)
let WAITIN = {};
function inboundTo(st) { let n = WAITIN[st] || 0; for (const a of SIM.active) if (a.r.exit >= 0 && S(a.r.exit).homeOf === st) n++; return n; }
const waitingAt = x => { if (x.nextSig < 0 || x.state !== 'run') return null; const s = S(x.nextSig); return s.homeOf && !s.route && !E(x.path[x.path.length - 1].e).stTrack ? s : null; };
// how long a train has been kept waiting for a route
const waitT = x => x.state === 'dwell' ? (x.revAt ? 0 : Math.max(0, SIM.t - x.dwellUntil)) : x.state === 'run' ? (x.heldT || 0) : 0;
const TURNB = new Map();
function turnBest(st, loc) {
  const k = st + '>' + loc; if (TURNB.has(k)) return TURNB.get(k);
  const b = Math.min(...NET.st[st].tracks.filter(x => !x.e.depot).map(x => Math.min(distTo(x.e.id, 1, loc), distTo(x.e.id, -1, loc))));
  TURNB.set(k, b); return b;
}
function canLeave(t, exitSig, loc) {
  if (exitSig < 0) return false;
  return S(exitSig).routes.some(id => { const r = ROUTES[id]; return !canSet(r) && (r.edges.some(x => LOCE[loc].has(x.e)) || reach(r.last.e, r.last.d, loc)); });
}
function arsTick() {
  socorroTick();
  WAITIN = {}; for (const x of SIM.trains) { const s = waitingAt(x); if (s) WAITIN[s.homeOf] = (WAITIN[s.homeOf] || 0) + 1; }
  // the train that has waited longest is served first; equal waits go by the priority table
  for (const t of [...SIM.trains].sort((a, b) => waitT(b) - waitT(a) || prioOf(a) - prioOf(b))) {
    if (t.nextSig < 0 || t.fault > 0 || t.revAt || t.shunt) continue;
    arsServe(t, S(t.nextSig), 0);
    // a train that runs through gets its exit route while it approaches, so it is not checked at every station
    let s = S(t.nextSig), D = t.nextSigDist;
    for (let k = 0; k < 2 && t.state === 'run'; k++) {
      const a = s.route; if (!a || a.state !== 'set' || a.r.exit < 0) break;
      D += a.r.L === undefined ? a.r.L = a.r.edges.reduce((q, x) => q + E(x.e).len, 0) : a.r.L;
      const s2 = S(a.r.exit); if (s2.kind !== 'main' || D > Math.max(1500, brakeDist(t) + 1300)) break;
      const Y = E(s2.e).st; if (Y && t.plan.some((p, i) => i >= t.pi && p.loc === Y && (p.stop || p.rev || i === t.plan.length - 1))) break;
      if (!s2.route) arsServe(t, s2, D);
      s = s2;
    }
  }
}
function arsServe(t, s, ahead) {
  for (let once = 0; once < 1; once++) {
    // automatic desks also deal with failed track circuits: authorise on-sight running after 2 min
    if (SIM.desks[s.desk] && SIM.desks[s.desk].auto && t.heldT > 120 && s.aspect === 0 && t.authSig !== s.id) {
      const sect = s.kind === 'auto' ? s.sect : s.route ? s.route.r.edges.map(x => x.e) : [];
      if (sect.some(id => E(id).fail) && !sect.some(id => E(id).occ.size)) { t.authSig = s.id; log('info', `Mesa ${s.desk} (ARS): ${t.num} autorizado a ultrapassar ${s.name} em marcha à vista`, t); continue; }
    }
    if (s.kind !== 'main' || s.route || !SIM.desks[s.desk] || !SIM.desks[s.desk].auto) continue;
    const ready = ahead > 0 || (t.state === 'dwell' ? SIM.t >= t.dwellUntil - 45 && (t.nextSigDist < 3500 || !!E(t.path[t.path.length - 1].e).stTrack) : t.state === 'run' && t.nextSigDist < 3500);
    if (!ready) continue;
    const tgt = t.plan[planIdxAt(t, s.id)]; if (!tgt) continue;
    if (t.svc.attach && t.state === 'run' && s.homeOf === t.plan[t.plan.length - 1].loc && tgt === t.plan[t.plan.length - 1]) {
      if (t.nextSigDist < 60 && t.v < 0.5) tryAttach(t);
      continue;
    }
    // a train still running in to stop at this platform gets its departure route only once it is dwelling
    if (t.state === 'run' && tgt.stop && E(s.e).st === tgt.loc) continue;
    const soft = [], cands = [], committed = !!s.homeOf && !E(s.e).dbl && !E(t.path[t.path.length - 1].e).stTrack;
    for (const id of s.routes) {
      const r = ROUTES[id]; if (!routeOK(t, r)) continue;
      const le = E(r.last.e); let score = r.div * 4;
      if (le.depot && t.cat !== 'SOC') continue;
      if (le.stTrack) {
        const fin = tgt === t.plan[t.plan.length - 1] && le.st === tgt.loc;
        // a goods terminal road only receives the freight that ends its run there
        if (le.term) { if (!(fin && t.cat === 'MERC')) continue; score -= 10; }
        else if (fin && t.cat === 'MERC' && NET.st[le.st].term && !t.rescued) continue; // a towed freight is left on any road
        // a train stops 15 m short of the end of the road: it must fit with its tail clear of the points behind it
        if (le.len < t.len + FIT) { if (tgt.stop && le.st === tgt.loc && !t.rescued) continue; score += 300; } // a towed set goes in anyway
        if (tgt.stop && le.st === tgt.loc && !le.plat && !goods(t)) continue;
        if (goods(t) && le.plat) score += 20;
        if (fin && le.main) score += 8;
        // a set that turns here for another service must be able to set off on it from this road without going round a loop
        if (fin && t.svc.next && SIM.svcById[t.svc.next]) {
          const nx = SIM.svcById[t.svc.next].plan, n1 = nx[1] && { loc: aimOf(nx) }; if (n1) {
            const dd = Math.min(distTo(le.id, 1, n1.loc), distTo(le.id, -1, n1.loc)), best = turnBest(le.st, n1.loc);
            if (dd > best + LOOPSLACK) continue;
          }
        }
        // the platform the timetable booked
        if (tgt.via && le.st === tgt.loc && le.tname === tgt.via) score -= 12;
        // platform groups: long-distance roads for long-distance trains, suburban roads for urbanos
        if (le.plat && le.st === tgt.loc && le.grp && !le.grp.includes(t.cat)) score += 8;
        // plain double-track station: each main road belongs to one direction (top = away from Porto)
        const stL = NET.st[le.st];
        if (stL.dirMain && le.main && (r.last.d > 0) !== (N(le.a).y < stL.y)) {
          // two-way running: the other main road may be used while nothing is due the other way
          if (!stL.bi || oppDue(t, le.st, r.last.d, 200)) { soft.push({ r, score: score + 20 }); continue; }
          score += 10;
        }
        // node stations: trains running through keep to the roads of their direction, so the two flows never lock each other
        const here = t.plan.find((p, i) => i >= t.pi && p.loc === le.st);
        if (stL.dirRoads && t.cat !== 'SOC' && !fin && !(here && here.rev) && !stL.dirRoads[r.last.d > 0 ? 'E' : 'W'].includes(le.tname)) {
          if (!stL.bi || oppDue(t, le.st, r.last.d, 200)) { soft.push({ r, score: score + 20 }); continue; }
          score += 10;
        }
        if (!tgt.stop && E(r.last.e).v < 80) score += 6;
        if (t.cat === 'SOC' && fin && !socReachFrom(t, le.id, r.last.d)) continue;
      }
      // via banalizada: which of the two tracks
      const T = TR(le.trk);
      if (T && T.ban && t.cat !== 'SOC') {
        if (r.last.d !== T.pref) { const w = contraWorth(t, T, r.last.d); if (!w) continue; score += w; }
        else if (trkFailed(T)) score += 20;
        if (T.kind && T.kind !== trainLineKind(t)) score += 14; // quadruple track: Minho pair and Douro pair
      }
      if (t.cat !== 'SOC' && (leadsToStranded(r) || heldForRescue(t, r))) continue;
      // a train already standing at a home signal on single track holds the line: let it in to any suitable road
      if (!committed && (singleRoadBlocked(t, r) || reservedForInbound(t, r))) continue;
      cands.push({ r, score });
    }
    if (!cands.length && soft.length) for (const c of soft) if (!oppDue(t, E(c.r.last.e).st, c.r.last.d, 120)) cands.push(c);
    cands.sort((a, b) => a.score - b.score);
    // a train longer than every road here is only let in with a clear run through and out the other side
    if (s.homeOf && t.cat !== 'SOC' && !t.rescued && cands.length && !(tgt.loc === s.homeOf && (tgt.stop || tgt.rev)) && cands.every(c => E(c.r.last.e).stTrack && E(c.r.last.e).len < t.len + FIT)) {
      const chain = throughChain(t, s.id); if (!chain) continue;
      for (const r of chain) if (!setRoute(r, true)) break;
      if (globalThis.ARSLOG) ARSLOG(t, chain[0], chain); continue;
    }
    // the booked road is taken but the train is still some way off: give the road time to clear before choosing another
    const patient = tgt.via && s.homeOf === tgt.loc && t.nextSigDist > 1100 && cands.length && E(cands[0].r.last.e).tname === tgt.via;
    for (const c of cands) {
      if (canSet(c.r)) { if (patient) break; continue; }
      if (c.r.exit >= 0) {
        const ex = S(c.r.exit), Y = ex.homeOf;
        // goods for a terminal road: only send it on once a terminal road there is free
        if (Y && t.cat === 'MERC' && !t.rescued && t.plan[t.plan.length - 1].loc === Y && NET.st[Y] && NET.st[Y].tracks.some(x => x.e.term) && !termFree(t, Y)) continue;
        // via única: only send a train toward a crossing station that can still receive it,
        // counting trains already dispatched toward it from either side
        if (Y && Y !== E(s.e).st && !E(c.r.last.e).dbl) {
          const inb = inboundTo(Y);
          const endsAtY = t.plan[t.plan.length - 1].loc === Y;
          const tFree = termFree(t, Y);
          // a one-road station on single track is no crossing: run through it to the next station that can hold the train
          if (NET.st[Y] && NET.st[Y].oneRoad && !endsAtY) {
            const chain = throughChain(t, c.r.exit);
            if (!chain || chainLocks(t, chain) || chainYields(t, chain)) continue;
            setRoute(c.r, true); if (globalThis.ARSLOG) ARSLOG(t, c.r, chain); for (const r of chain) if (!setRoute(r, true)) break;
            break;
          }
          if (!tFree && lockRisk(t, Y)) continue;
          if (!tFree && freeFor(t, ex, Y) - inb < 1) {
            const stopsAtY = t.plan.some((p, i) => i >= t.pi && p.loc === Y && p.stop);
            const chain = !stopsAtY && freeFrom(ex, 0) - inb > 0 ? throughChain(t, c.r.exit) : null;
            if (!chain || chainLocks(t, chain) || chainYields(t, chain)) continue;
            setRoute(c.r, true); if (globalThis.ARSLOG) ARSLOG(t, c.r, chain); for (const r of chain) if (!setRoute(r, true)) break;
            break;
          }
        }
      }
      // double track: never fill the last free track reachable from this approach with a train that cannot leave it
      if (s.homeOf && E(s.e).dbl) {
        const Y = s.homeOf, idx = t.plan.findIndex((p, i) => i >= t.pi && p.loc === Y), nxt = idx >= 0 ? t.plan[idx + 1] : null;
        if (nxt && freeFrom(s) < 2 && !canLeave(t, c.r.exit, nxt.loc)) continue;
      }
      if (setRoute(c.r, true)) { const T = TR(E(c.r.last.e).trk); if (T && T.ban && c.r.last.d !== T.pref) contraLog(t, T); }
      if (globalThis.ARSLOG) ARSLOG(t, c.r); break;
    }
  }
}

// ── via banalizada: when is it worth running on the other track? ────────────
let LDIR = null;
// +1 if the line from a to its neighbour b leaves a by the right-hand side of the panel, −1 by the left
function lineDir(a, b) {
  if (!LDIR) { LDIR = new Map(); for (const l of NET.lines) { const x = l.sa === 'E' ? 1 : -1, y = l.sb === 'E' ? 1 : -1; if (!LDIR.has(l.a + '|' + l.b)) { LDIR.set(l.a + '|' + l.b, x); LDIR.set(l.b + '|' + l.a, y); } } }
  return LDIR.get(a + '|' + b) || 0;
}
const isSt = l => NET.loc[l] && NET.loc[l].type !== 'halt';
const nextSt = (plan, i, step) => { for (let k = i + step; k >= 0 && k < plan.length; k += step) if (isSt(plan[k].loc)) return plan[k].loc; return null; };
// seconds a train needs from `from` metres before the end of a stretch of line to its end, stopping at its halts
function runTime(t, T, d, left, i0) {
  const v = Math.min(t.vmax, T.v / 3.6), Y = d > 0 ? T.b : T.a;
  let s = left / v + 10;
  for (let i = i0; i < t.plan.length; i++) { const p = t.plan[i]; if (p.loc === Y) { if (p.stop) s += v / (2 * t.dec); break; } if (NET.loc[p.loc].type === 'st') continue; if (p.stop) s += CAT[t.cat].dwell + v / (2 * t.acc) + v / (2 * t.dec); }
  if (t.v < 5) s += v / (2 * t.acc);
  return s;
}
const trkLen = T => T.len || (T.len = T.edges.reduce((a, id) => a + E(id).len, 0));
const trkFailed = T => T.edges.some(id => E(id).fail > 0 || [...E(id).occ].some(k => { const x = SIM.trains.find(q => q.id === k); return x && x.severe; }));
// metres from a train on track T to the end it is heading for
function leftOn(x, T, d) {
  const h = x.path[x.path.length - 1], order = d > 0 ? T.edges : [...T.edges].reverse(), i = order.indexOf(h.e);
  if (i < 0) return 0;
  let L = E(h.e).len - x.headOff; for (let k = i + 1; k < order.length; k++) L += E(order[k]).len;
  return L;
}
// is a train due through station Y in direction −d within the next `win` seconds (from beyond Y or standing at Y)?
function oppDue(t, Y, d, win, toward) {
  const due = (plan, pi, delay) => {
    for (let i = Math.max(0, pi - 1); i < plan.length; i++) {
      if (plan[i].loc !== Y) continue;
      const nx = nextSt(plan, i, 1), pv = nextSt(plan, i, -1);
      const dir = nx ? lineDir(Y, nx) : pv ? -lineDir(Y, pv) : 0;
      if (plan[i].rev && !toward) return plan[i].dep + Math.max(0, delay) < SIM.t + win; // it uses the station in both directions
      if (dir !== -d || (toward && nx !== toward)) return false;
      if (i < pi) return false;
      return plan[i].dep + Math.max(0, delay) < SIM.t + win;
    }
    return false;
  };
  for (const x of SIM.trains) { if (x === t || !x.plan || x.severe || x.state === 'base' || x.state === 'term') continue; if (due(x.plan, x.state === 'dwell' ? x.pi : x.pi, x.delay || 0)) return true; }
  for (const v of SIM.svc) { if (v.spawned || v.done || v.linkedFrom && !v.spawned && v.plan[0].dep > SIM.t + win) continue; if (v.plan[0].dep > SIM.t + win) continue; if (due(v.plan, 0, 0)) return true; }
  return false;
}
const SPEEDY = { AP: 0, IC: 1, INT: 1, IR: 2, CRZ: 2, URB: 3, REG: 3, ESP: 4, MERC: 5, VAC: 5 };
// 0 = no; otherwise the score for using track T against its normal direction (negative = better than the normal track)
function contraWorth(t, T, d) {
  const P = NET.trks[T.pair], Y = d > 0 ? T.b : T.a, X = d > 0 ? T.a : T.b, hs = S(d > 0 ? T.homeB : T.homeA);
  if (trkBusy(T, d) || trkFailed(T)) return 0;
  const i0 = t.state === 'dwell' ? t.pi + 1 : t.pi;
  const blocked = trkFailed(P) || !!trkBusy(P, d);
  if (NET.st[Y] && freeFor(t, hs, Y) - inboundTo(Y) < (blocked ? 1 : 1)) return 0;
  const tt = runTime(t, T, d, trkLen(T), i0);
  if (trkFailed(P)) return oppDue(t, Y, d, 60, X) ? 25 : 2; // single-line working round a failure: take turns
  // the slowest train ahead on the normal track
  let u = null, left = -1;
  for (const id of P.edges) for (const k of E(id).occ) { const x = SIM.trains.find(q => q.id === k); if (!x || x === t || x.plan === t.plan) continue; const p = x.path.find(q => q.e === id); if (p.d !== d) continue; const l = leftOn(x, P, d); if (l > left) { left = l; u = x; } }
  if (!u || (SPEEDY[t.cat] ?? 3) > (SPEEDY[u.cat] ?? 3)) return 0; // only a train of a faster kind (or the same kind, running through) gets past
  const eu = runTime(u, P, d, left, u.pi) + (u.plan.some(p => p.loc === Y && p.stop) ? 0 : 0);
  if (eu + 75 - tt < 50) return 0;              // it would not catch it before the next station
  if (tt > eu + 15) return 0;                   // it would not get past in time
  if (oppDue(t, Y, d, tt + 60, X)) return 0;    // the track is needed the other way
  return -30;
}
function contraLog(t, T) {
  const P = NET.trks[T.pair], d = T.dir; SIM.stats.contra++;
  const u = SIM.trains.find(x => x !== t && x.path.some(p => P.edges.includes(p.e) && p.d === d));
  if (u && !u.severe) (t.over = t.over || []).push({ u: u.id, P: P.id, Y: d > 0 ? T.b : T.a });
  log('info', `${t.num} segue pela via contrária entre ${NET.loc[d > 0 ? T.a : T.b].name} e ${NET.loc[d > 0 ? T.b : T.a].name}${u ? (u.severe ? `: a via normal está impedida pelo ${u.num}` : ` para ultrapassar o ${u.num}`) : ''}`, t);
}
// quadruple track Contumil – Ermesinde: one pair for the Minho line, one for the Douro line
function trainLineKind(t) {
  if (t._kind) return t._kind;
  const ls = t.plan.map(p => p.loc);
  return t._kind = ls.includes('VAL') ? 'D' : 'M';
}

// ── Socorro: diesel rescue units stabled at six bases ────────────
const SOC = { units: [], n: 0 };
const SOCBASES = [['CTM', 'Contumil'], ['OVR', 'Ovar'], ['NIN', 'Nine'], ['VCT', 'Viana do Castelo'], ['RGA', 'Régua'], ['SNV', 'Sernada do Vouga']];
function socorroInit() { SOC.units = SOCBASES.map(([base, name]) => ({ base, name, train: null, back: 0 })); for (const u of SOC.units) socorroHome(u); }
function socorroHome(u) {
  const tr = NET.st[u.base].tracks.find(x => x.e.depot);
  if (tr.e.occ.size || tr.e.lock) return false;
  const svc = { id: 'SOC-' + u.base, num: 'SOC-' + NET.st[u.base].short, cat: 'SOC', plan: [{ loc: u.base, t: SIM.t, dep: SIM.t, stop: true }], from: u.name, to: u.name, noStats: true, spawned: true };
  const t = makeTrain(svc, [{ e: tr.e.id, d: 1 }], tr.len / 2 + 11);
  t.state = 'base'; t.unit = u; u.train = t;
  return true;
}
const socAtBase = () => SOC.units.filter(u => u.train && u.train.state === 'base');
// the set is towed to the depot; the Socorro is back on its road S after the run home
function socorroReturns(u, fromLoc, alone) {
  const r = locRoute(fromLoc, u.base);
  u.back = SIM.t + 600 + Math.round((r ? r.dist : 20000) / ((alone ? 80 : 50) / 3.6));
  log('info', `${alone ? 'Socorro' : 'Socorro e composição'} em marcha para ${u.name} — Socorro disponível ~${hhmm(u.back)}`);
}
// shortest chain of locations between two places (Dijkstra over the lines between stations)
let ADJ = null;
const RTCACHE = new Map();
function locRoute(a, b) {
  if (!ADJ) {
    ADJ = {};
    for (const l of NET.lines) { const d = Math.abs(l.kmB - l.kmA) * 1000; (ADJ[l.a] = ADJ[l.a] || []).push([l.b, d]); (ADJ[l.b] = ADJ[l.b] || []).push([l.a, d]); }
  }
  const key = a + '>' + b; if (RTCACHE.has(key)) return RTCACHE.get(key);
  const dist = { [a]: 0 }, prev = {}, done = new Set();
  let res = null;
  for (;;) {
    let u = null; for (const k in dist) if (!done.has(k) && (u === null || dist[k] < dist[u])) u = k;
    if (u === null) break; if (u === b) { const path = [b]; while (path[0] !== a) path.unshift(prev[path[0]]); res = { path, dist: dist[b] }; break; }
    done.add(u);
    for (const [v, dd] of ADJ[u] || []) { const d = dist[u] + dd; if (dist[v] === undefined || d < dist[v]) { dist[v] = d; prev[v] = u; } }
  }
  RTCACHE.set(key, res); return res;
}
function deskOf(t) { return t.nextSig >= 0 ? S(t.nextSig).desk : 1; }
const deskAuto = d => SIM.desks[d] && SIM.desks[d].auto;

// rescue path: no reversals, wrong-line allowed, ends on the first circuit the stranded train occupies
function shuntPathFrom(e0, d0, self, ft, loose, lockOwn) {
  const key = (e, d) => e * 2 + (d > 0 ? 1 : 0);
  if (E(e0).occ.has(ft.id)) return { edges: [], pts: [], len: 0 };
  const prev = new Map([[key(e0, d0), null]]), q = [{ e: e0, d: d0, L: 0 }];
  while (q.length) {
    const cur = q.shift(), ed = E(cur.e), nid = endNode(ed, cur.d), n = N(nid), outs = [];
    if (n.type === 'point') { if (cur.e === n.c) outs.push([n.nrm, 'N'], [n.rev, 'R']); else outs.push([n.c, cur.e === n.nrm ? 'N' : 'R']); }
    else if (n.edges.length === 2) outs.push([n.edges[0] === cur.e ? n.edges[1] : n.edges[0], null]);
    for (const [ne, pos] of outs) {
      const e2 = E(ne), d = e2.a === nid ? 1 : -1, k = key(ne, d), L = cur.L + e2.len;
      if (prev.has(k) || L > 60000) continue;
      if ([...e2.occ].some(id => id !== self && id !== ft.id)) continue;
      if (!loose) {
        const own = l => l && ft.ownLocks && ft.ownLocks.has(l); // the stranded train's own route is fine
        if (e2.lock && e2.lock !== lockOwn && !e2.occ.has(ft.id) && !own(e2.lock)) continue;
        if (pos && n.pos !== pos && ((n.lock && !own(n.lock)) || n.fail || n.moving > 0 || pointOcc(n))) continue;
      }
      prev.set(k, { pk: key(cur.e, cur.d), e: ne, d, pt: pos ? { n: nid, pos } : null });
      if (e2.occ.has(ft.id)) {
        const list = []; let kk = k;
        while (prev.get(kk)) { const r = prev.get(kk); list.unshift(r); kk = r.pk; }
        return { edges: list.map(r => ({ e: r.e, d: r.d })), pts: list.map((r, i) => r.pt && { n: r.pt.n, pos: r.pt.pos, k: i }).filter(Boolean), len: L };
      }
      q.push({ e: ne, d, L });
    }
  }
  return null;
}
// the stations either side of a stranded train, in the order it was running
function sectionOf(ft) {
  // routes set ahead of it (it may have been given several sections at once) are of no use now
  let cur = ft.path[ft.path.length - 1];
  for (let i = 0, n = 0; i < 80 && n < 6; i++) {
    const sg = sigAtEnd(E(cur.e), cur.d);
    if (sg >= 0) { n++; const a = S(sg).route; if (a && a.state === 'set') releaseRoute(a); }
    const nx = nextState(cur.e, cur.d); if (!nx) break; cur = nx;
  }
  // the route it was running on stays locked; a rescue run may use it
  ft.ownLocks = new Set([...SIM.active].filter(a => a.r.edges.some(x => E(x.e).occ.has(ft.id))));
  ft.secB = null; ft.secA = null;
  for (let i = Math.min(ft.pi, ft.plan.length) - 1; i >= 0; i--) if (NET.loc[ft.plan[i].loc].type === 'st') { ft.secB = ft.plan[i].loc; break; }
  for (let i = ft.pi; i < ft.plan.length; i++) if (NET.loc[ft.plan[i].loc].type === 'st') { ft.secA = ft.plan[i].loc; break; }
  ft.secSingle = !E(ft.path[ft.path.length - 1].e).dbl;
}
// free roads at station Y from which the Socorro could still reach the stranded train
function usefulFree(Y, ft) {
  if (!Y || !NET.st[Y]) return 9;
  return NET.st[Y].tracks.filter(tr => !tr.e.term && !tr.e.depot && !tr.e.occ.size && !tr.e.lock && !tr.e.fail &&
    (shuntPathFrom(tr.e.id, 1, -1, ft, true) || shuntPathFrom(tr.e.id, -1, -1, ft, true))).length;
}
// would this train, after reaching Y, have to run through a stranded train's section?
function heldForRescue(t, r) {
  if (!E(S(r.entry).e).stTrack) return false; // only hold trains that are still at a station
  for (const ft of SIM.trains) {
    if (!ft.severe || !ft.secB || !ft.secA) continue;
    const rest = t.plan.slice(t.state === 'dwell' ? t.pi + 1 : t.pi).map(p => p.loc);
    const iB = rest.indexOf(ft.secB), iA = rest.indexOf(ft.secA);
    // single track: the Socorro must find a free road at every station on its way, so a train that could go no further is not let into the last one
    const Z = r.exit >= 0 && !E(r.last.e).oneway ? S(r.exit).homeOf : null;
    if (Z && t.cat !== 'SOC' && iA >= 0 && iB >= 0 && SIM.trains.some(s => s.cat === 'SOC' && s.state === 'run' && s.plan.length > 1 && s.plan[s.plan.length - 1].loc !== Z && [ft.secA, ft.secB].includes(s.plan[s.plan.length - 1].loc) && s.plan.slice(s.pi).some(p => p.loc === Z)) && freeTracksAt(Z, 0) - inboundTo(Z) <= 1) return true;
    let Y = null;
    if (iB >= 0 && iA > iB) Y = ft.secB; else if (ft.secSingle && iA >= 0 && iB > iA) Y = ft.secA;
    if (!Y || rest[0] !== Y) continue;
    if ((ft.useful ? ft.useful[Y] : 9) <= 1) return true;
  }
  return false;
}
function rescueTarget(s) { return SIM.trains.find(x => x.id === s.rescue); }
function socReachFrom(s, eid, d) {
  const ft = rescueTarget(s); if (!ft) return true;
  return !!(shuntPathFrom(eid, d, s.id, ft, true) || shuntPathFrom(eid, -d, s.id, ft, true));
}
// nearest station either side of the stranded train from which the Socorro can reach it
function rescueStation(ft, base) {
  if (ft.secB === undefined) sectionOf(ft);
  const back = ft.secB, ahead = ft.secA;
  const here = E(ft.path[ft.path.length - 1].e).st;
  const cands = [...new Set([here, ahead, back].filter(id => id && NET.st[id]))].map(id => ({ id, r: locRoute(base, id) })).filter(c => c.r).sort((a, b) => a.r.dist - b.r.dist);
  const viable = c => NET.st[c.id].tracks.some(tr => !tr.e.term && (shuntPathFrom(tr.e.id, 1, -1, ft, true) || shuntPathFrom(tr.e.id, -1, -1, ft, true)));
  // the stations to try, best first
  return [...cands.filter(viable), ...cands.filter(c => !viable(c))].map(c => ({ id: c.id, dist: c.r.dist }));
}
// the Socorro's trip on the track graph: normal running rules, plus a cab change on any station road
function socPlan(s, X, ft) {
  const key = (e, d) => e * 2 + (d > 0 ? 1 : 0), h = s.path[s.path.length - 1];
  const dist = new Map(), prev = new Map(), open = [];
  // binary heap on cost
  const hpush = x => { open.push(x); let i = open.length - 1; while (i > 0) { const j = (i - 1) >> 1; if (open[j][0] <= open[i][0]) break; [open[i], open[j]] = [open[j], open[i]]; i = j; } };
  const hpop = () => { const top = open[0], last = open.pop(); if (open.length) { open[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < open.length && open[l][0] < open[m][0]) m = l; if (r < open.length && open[r][0] < open[m][0]) m = r; if (m === i) break; [open[i], open[m]] = [open[m], open[i]]; i = m; } } return top; };
  const push = (e, d, c, p) => { const k = key(e, d); if (c > 600000 || (dist.has(k) && dist.get(k) <= c)) return; dist.set(k, c); prev.set(k, p); hpush([c, e, d]); };
  push(h.e, h.d, 0, null); push(h.e, -h.d, 200, { from: null, rev: 'start' });
  let found = null;
  while (open.length && !found) {
    const [c, e, d] = hpop(), k = key(e, d); if (c > dist.get(k)) continue;
    const ed = E(e);
    if (ed.stTrack && ed.st === X && !ed.term && shuntPathFrom(e, d, s.id, ft, true)) { found = k; break; }
    for (const nx of succAll(e, d)) push(nx.e, nx.d, c + E(nx.e).len, { from: k, e: nx.e });
    if (ed.stTrack && !ed.term && ed.st !== X) push(e, -d, c + 2500, { from: k, rev: true });
  }
  if (found === null) return null;
  const chain = []; let k = found;
  while (k !== null && k !== undefined) { const p = prev.get(k); chain.unshift({ k, p }); k = p ? p.from : null; }
  const startRev = chain[0].p && chain[0].p.rev === 'start';
  const plan = [{ loc: s.unit.base, stop: true }];
  for (const { k: kk, p } of chain) {
    const e = E(kk >> 1), last = plan[plan.length - 1];
    if (p && p.rev === true) { last.rev = true; last.stop = true; continue; }
    if (e.stTrack && e.st !== last.loc) plan.push({ loc: e.st, stop: false });
  }
  plan[plan.length - 1].stop = true;
  return { plan, startRev, dist: dist.get(found) };
}
function requestRescue(ft) {
  if (!ft || !ft.severe || ft.rescueReq) return false;
  const free = socAtBase();
  if (!free.length) { if (ft.socWarned) return false; ft.socWarned = true; log('warn', `Nenhum Socorro disponível — todos em missão ou em regresso. ${ft.num} aguarda.`); return false; }
  // the nearest base first; the first one with a path on the track wins
  const cands = free.map(u => ({ u, Xs: rescueStation(ft, u.base).filter(x => x.dist < 400000) })).filter(c => c.Xs.length).sort((a, b) => Math.min(...a.Xs.map(x => x.dist)) - Math.min(...b.Xs.map(x => x.dist)));
  let u = null, X = null, sp = null;
  for (const c of cands.slice(0, 3)) {
    for (const x of c.Xs) { sp = socPlan(c.u.train, x.id, ft); if (sp) { u = c.u; X = x.id; break; } }
    if (sp) break;
  }
  if (!sp) { if (!ft.socWarned) log('warn', `Socorro: nenhuma base tem caminho até ao ${ft.num}.`); ft.socWarned = true; return false; }
  const s = u.train;
  if (sp.startRev) reverseTrain(s);
  const plan = sp.plan;
  let tt = SIM.t + 300, prevLoc = u.base;
  for (const [i, p] of plan.entries()) {
    if (i) { const r = locRoute(prevLoc, p.loc); tt += (r ? r.dist : 5000) / (75 / 3.6) + (plan[i - 1].rev ? 240 : 0); } prevLoc = p.loc;
    p.t = p.dep = Math.round(tt);
  }
  plan[0].t = SIM.t; plan[0].dep = SIM.t + 300;
  SOC.n++;
  s.svc = { id: 'SOC' + SOC.n, num: s.num, cat: 'SOC', plan, from: u.name, to: NET.loc[X].name, noStats: true, spawned: true, title: `Socorro ao ${ft.num}` };
  s.plan = plan; s.pi = 0; s.rescue = ft.id; s.apWarn = false;
  ft.rescueReq = true;
  // a route already set in front of the stranded train is of no use now
  if (ft.nextSig >= 0 && S(ft.nextSig).route && S(ft.nextSig).route.state === 'set') releaseRoute(S(ft.nextSig).route);
  if (plan.length > 1) {
    s.state = 'dwell'; s.dwellUntil = plan[0].dep; plan[0].aarr = SIM.t;
  } else { s.state = 'swait'; s.swaitT = SIM.t + 300; }
  log('radio', `CCO → Socorro de ${u.name}: avançar para ${NET.loc[X].name} em socorro do ${ft.num}. Saída ${hhmm(plan[0].dep)}.`, s);
  return true;
}
// authorise the last stretch: points set, roads reserved, on sight at 30 km/h up to the stranded train
const shuntingTo = ft => SIM.trains.some(x => x.shunt === ft.id);
function tryApproach(s, manual, enRoute) {
  const ft = rescueTarget(s); if (!ft || !ft.severe || shuntingTo(ft) || (s.state !== 'swait' && !enRoute)) return false;
  const h0 = s.path[s.path.length - 1];
  const fw = shuntPathFrom(h0.e, h0.d, s.id, ft, false), bw = shuntPathFrom(h0.e, -h0.d, s.id, ft, false);
  let p = fw;
  if (bw && (!fw || bw.len < fw.len)) { reverseTrain(s); p = shuntPathFrom(s.path[s.path.length - 1].e, s.path[s.path.length - 1].d, s.id, ft, false); }
  if (!p) {
    if (enRoute) return false;
    if (manual || !s.apWarn) log('warn', `Socorro: sem percurso livre até ao ${ft.num} — há via ocupada, encravada ou agulha sem controlo pelo caminho.`, s);
    s.apWarn = true; return false;
  }
  startShunt(s, ft, p);
  log('info', `Marcha de socorro autorizada: o Socorro avança à vista (máx. 30 km/h), ${Math.round(p.len)} m até ao ${ft.num}`, s);
  return true;
}
// reserve the path (points set, roads locked) and run on sight up to the stranded train
function startShunt(s, ft, p) {
  const a = { r: { edges: p.edges, pts: p.pts, entry: -1, exit: -1 }, state: 'shunt' };
  for (const x of p.edges) E(x.e).lock = a;
  for (const q of p.pts) { const n = N(q.n); if (n.pos !== q.pos) { n.pos = q.pos; n.moving = 5; } n.lock = a; }
  SIM.active.add(a); s.shuntLock = a; s.shunt = ft.id; s.state = 'run'; s.onSight = true;
}
// a train standing close behind (or, on single track, facing) the stranded one can push it instead
function findAssistant(ft) {
  let best = null;
  for (const x of SIM.trains) {
    if (x === ft || x.severe || x.cat === 'SOC' || x.shunt || x.rescued || x.revAt || x.v > 0.5 || (x.state !== 'run' && x.state !== 'dwell')) continue;
    const h = x.path[x.path.length - 1], p = shuntPathFrom(h.e, h.d, x.id, ft, false);
    if (!p || p.len >= 5000 || (best && p.len >= best.p.len)) continue;
    // the pair must fit a road at the first station with platforms ahead, or it would have to be towed for miles
    const k = rescueEnd(ft, ft.len + x.len + 10), first = rescueEnd(ft, 0);
    if (NET.loc[ft.plan[k].loc].type !== 'bound' && k !== first) continue;
    best = { x, p };
  }
  return best;
}
function assist(ft) {
  if (shuntingTo(ft)) return false;
  const b = findAssistant(ft); if (!b) { log('warn', `Nenhum comboio em posição de empurrar o ${ft.num} (tem de estar parado atrás dele, com via livre até lá).`); return false; }
  const x = b.x;
  if (x.nextSig >= 0 && S(x.nextSig).route && S(x.nextSig).route.state === 'set') releaseRoute(S(x.nextSig).route);
  if (x.state === 'dwell') { x.pendingDep = null; }
  startShunt(x, ft, b.p); x.assisting = true; ft.rescueReq = true;
  log('radio', `CCO → ${x.num}: avance à vista e acople ao ${ft.num} para o rebocar (${Math.round(b.p.len)} m). Os passageiros dos dois comboios transbordam na estação seguinte.`, x);
  return true;
}
function shuntLook(t) {
  const ft = SIM.trains.find(x => x.id === t.shunt), b = t.dec;
  t.wall = 1e9; let vp = Math.min(30 / 3.6, t.vmax);
  const lim = (dist, vt) => { const v = Math.sqrt(vt * vt + 2 * b * Math.max(0, dist)); if (v < vp) vp = v; };
  t.nextSig = -1; t.nextSigDist = 1e9; t.stopDist = null; t.blockedBy = null; t.cpl = null;
  if (!ft) return 0;
  const h = t.path[t.path.length - 1];
  let cur = { e: h.e, d: h.d }, ds = -t.headOff;
  for (let steps = 0; steps < 60; steps++) {
    const ed = E(cur.e);
    if (ed.occ.has(ft.id)) {
      const iv = occInterval(ft, ed.id), gap = cur.d > 0 ? iv[0] : ed.len - iv[1];
      t.stopDist = ds + gap - 6; t.cpl = { e: cur.e, d: cur.d }; lim(t.stopDist, 0); break;
    }
    const dEnd = ds + ed.len, n = N(endNode(ed, cur.d));
    if (n.type === 'buffer' || n.type === 'boundary') { lim(dEnd - 8, 0); break; }
    if (n.type === 'point' && !trailOK(cur.e, n)) { lim(dEnd - 20, 0); break; }
    const nx = nextState(cur.e, cur.d); if (!nx) { lim(dEnd - 10, 0); break; }
    const ne = E(nx.e);
    if (ne.occ.size && !ne.occ.has(t.id) && !ne.occ.has(ft.id)) { lim(dEnd - 30, 0); t.blockedBy = 'train'; break; }
    cur = nx; ds = dEnd; if (ds > 3000) break;
  }
  return vp;
}
// stretch of edge eid occupied by train tr, in edge coordinates measured from node a
function occInterval(tr, eid) {
  const covered = trainCovered(tr), tailOff = covered - tr.len, last = tr.path.length - 1;
  for (let i = 0; i <= last; i++) {
    const p = tr.path[i]; if (p.e !== eid) continue;
    const e = E(p.e), o0 = i === 0 ? Math.max(0, tailOff) : 0, o1 = i === last ? tr.headOff : e.len;
    return p.d > 0 ? [o0, o1] : [e.len - o1, e.len - o0];
  }
  return [0, E(eid).len];
}
function releaseShunt(s) {
  const a = s.shuntLock; if (!a) return;
  for (const x of a.r.edges) if (E(x.e).lock === a) E(x.e).lock = null;
  for (const p of a.r.pts) if (N(p.n).lock === a) N(p.n).lock = null;
  SIM.active.delete(a); s.shuntLock = null;
}
// couple the Socorro to the stranded train; the pair continues in the stranded train's direction
function couple(s) {
  const ft = SIM.trains.find(x => x.id === s.shunt); if (!ft || !s.cpl) return;
  const fEl = ft.path.find(p => p.e === s.cpl.e), rear = !!fEl && fEl.d === s.cpl.d;
  const back = s.shuntLock;
  releaseShunt(s); s.shunt = null;
  for (const p of s.path) E(p.e).occ.delete(s.id);
  if (s.attaching) return joinUnit(s, ft, rear);
  if (rear) {
    const sTail = trainCovered(s) - s.len, path = s.path.slice();
    if (path[path.length - 1].e === ft.path[0].e) path.pop();
    ft.path = path.concat(ft.path);
    ft.len = Math.round(trainCovered(ft) - Math.max(0, sTail));
  } else {
    const fTail = trainCovered(ft) - ft.len;
    reverseTrain(s);
    const path = s.path.slice(); if (path.length && path[0].e === ft.path[ft.path.length - 1].e) path.shift();
    if (path.length) { ft.path = ft.path.concat(path); ft.headOff = s.headOff; }
    ft.len = Math.round(trainCovered(ft) - Math.max(0, fTail));
  }
  for (const p of ft.path) E(p.e).occ.add(ft.id);
  // after a head-to-head coupling the pair runs back over the approach path: keep it locked until passed
  if (!rear && back) {
    // only up to the first signal facing the pair: from there on it gets ordinary routes
    const all = back.r.edges.slice().reverse().map(x => ({ e: x.e, d: -x.d })), N0 = all.length, edges = [];
    const hi = all.findIndex(x => x.e === ft.path[ft.path.length - 1].e);
    for (const [i, x] of all.entries()) { edges.push(x); if (i >= hi && sigAtEnd(E(x.e), x.d) >= 0) break; }
    const n = edges.length;
    const pts = back.r.pts.map(p => ({ n: p.n, pos: p.pos, k: N0 - 1 - p.k })).filter(p => p.k < n);
    const a = { r: { edges, pts, entry: -1, exit: -1 }, state: 'used', ri: 0, seen: [], timer: 0 };
    for (const x of edges) if (!E(x.e).lock) E(x.e).lock = a;
    for (const p of a.r.pts) if (!N(p.n).lock) N(p.n).lock = a;
    SIM.active.add(a);
  }
  SIM.trains.splice(SIM.trains.indexOf(s), 1);
  if (s.cat === 'SOC') { s.unit.train = null; ft.socUnit = s.unit; }
  else { s.svc.done = true; if (s.svc.next) { const nx = SIM.svcById[s.svc.next]; if (nx) nx.linkedFrom = null; } }
  ft.rescuedBy = s.cat === 'SOC' ? 'SOC' : s.num;
  if (typeof onTrainGone === 'function') onTrainGone(s);
  ft.fault = 0; ft.severe = false; ft.rescued = true; ft.vmax = Math.min(ft.vmax, 50 / 3.6); ft.acc = Math.min(ft.acc, 0.25);
  ft.authSig = -1; ft.onSight = false; ft.faultMsg = null; ft.msgSig = -1;
  // the service ends at the next station with platforms (and a road long enough): passengers change trains there
  let i = rescueEnd(ft, ft.len);
  ft.plan = ft.svc.plan = ft.plan.filter((p, k) => k < ft.pi || k === i || (k < i && NET.loc[p.loc].type !== 'halt' && (p.stop = false, true)));
  i = ft.plan.length - 1;
  const last = ft.plan[i]; last.stop = NET.loc[last.loc].type !== 'bound'; ft.svc.to = NET.loc[last.loc].name;
  if (ft.svc.next) { const nx = SIM.svcById[ft.svc.next]; if (nx) nx.linkedFrom = null; ft.svc.next = null; }
  log('radio', `${s.cat === 'SOC' ? 'Socorro' : s.num} acoplado ${rear ? 'à cauda' : 'à frente'} do ${ft.num}. Rebocado a 50 km/h até ${NET.loc[last.loc].name}, onde termina o serviço.`, ft);
}
// ── station work: dividing and joining sets ─────────────────────────────────
// the rear unit of a double set leaves as the empty-stock service named in svc.split
function splitTrain(t) {
  t.splitDone = true;
  const ecs = SIM.svcById[t.svc.split]; if (!ecs || ecs.spawned) return;
  const half = Math.round(t.len / 2);
  ecs.len = t.len;
  const r = makeTrain(ecs, t.path.map(p => ({ e: p.e, d: p.d })), t.headOff);
  reverseTrain(r); r.len = half; ecs.len = half; trimTail(r);
  t.len -= half; trimTail(t);
  ecs.spawned = true; r.state = 'dwell'; r.pi = 0; ecs.plan[0].aarr = SIM.t; r.dwellUntil = Math.max(SIM.t + 120, ecs.plan[0].dep);
  log('info', `${t.num}: desacoplamento em ${NET.loc[t.plan[t.plan.length - 1].loc].name}, linha ${E(t.path[t.path.length - 1].e).tname} — a unidade de cauda segue como ${ecs.num} para ${ecs.to}`, t);
}
// the set that a joining unit couples to: the train standing at X that runs (or will run) service id
function joinHost(t) {
  const X = t.plan[t.plan.length - 1].loc, id = t.svc.attach;
  return SIM.trains.find(h => h !== t && (h.svc.id === id || h.svc.next === id) && E(h.path[h.path.length - 1].e).st === X && (h.state === 'term' || h.state === 'dwell'));
}
// a joining unit at the station's entry signal: authorise the shunt on to the occupied road
function tryAttach(t, manual) {
  t.attachT = t.attachT || SIM.t;
  if (!manual && SIM.t > t.attachT + 600) {
    log('warn', `${t.num}: acoplamento anulado — o ${t.svc.attach} parte em unidade simples; a unidade fica resguardada em ${NET.loc[t.plan[t.plan.length - 1].loc].name}`, t);
    t.svc.attach = null; return false;
  }
  const h = joinHost(t);
  if (!h) { if (manual) log('warn', `${t.num}: a composição a que deve acoplar ainda não está em ${NET.loc[t.plan[t.plan.length - 1].loc].name}`, t); return false; }
  const hd = t.path[t.path.length - 1], p = shuntPathFrom(hd.e, hd.d, t.id, h, false);
  if (!p) { if (manual) log('warn', `${t.num}: sem percurso livre até ao ${h.num} para acoplar`, t); return false; }
  if (t.nextSig >= 0 && S(t.nextSig).route && S(t.nextSig).route.state === 'set') releaseRoute(S(t.nextSig).route);
  startShunt(t, h, p); t.attaching = true;
  log('info', `Manobra de acoplamento autorizada: ${t.num} entra à vista na linha ${E(h.path[h.path.length - 1].e).tname} para acoplar ao ${h.num}`, t);
  return true;
}
function joinUnit(s, ft, rear) {
  // the two units stand 6 m apart when they couple
  if (rear) {
    const path = s.path.slice();
    if (path[path.length - 1].e === ft.path[0].e) path.pop();
    ft.path = path.concat(ft.path);
  } else {
    reverseTrain(s);
    const path = s.path.slice(); if (path.length && path[0].e === ft.path[ft.path.length - 1].e) path.shift();
    if (path.length) ft.path = ft.path.concat(path);
    ft.headOff = s.headOff;
  }
  ft.len = Math.round(ft.len + s.len + 6);
  for (const p of ft.path) E(p.e).occ.add(ft.id);
  trimTail(ft);
  SIM.trains.splice(SIM.trains.indexOf(s), 1);
  s.svc.done = true;
  if (typeof onTrainGone === 'function') onTrainGone(s);
  log('radio', `${s.num} acoplado ao ${ft.num} em ${NET.st[E(ft.path[ft.path.length - 1].e).st].name}: composição dupla de ${ft.len} m`, ft);
}

// roads at Y from which a train can leave toward N2
const RCACHE = new Map();
function roadsToward(Y, N2) {
  const k = Y + '>' + N2; if (RCACHE.has(k)) return RCACHE.get(k);
  const dd = tr => Math.min(distTo(tr.e.id, 1, N2), distTo(tr.e.id, -1, N2));
  const roads = NET.st[Y].tracks.filter(tr => !tr.e.term && !tr.e.depot), best = Math.min(...roads.map(dd));
  const r = roads.filter(tr => dd(tr) < Infinity && dd(tr) <= best + LOOPSLACK).map(tr => tr.e.id);
  RCACHE.set(k, r); return r;
}
// a station whose only road onto a single-track line is taken by a train that cannot go on locks the line.
// Don't take that road while the station at the far end is full and has a train waiting to come this way.
function singleRoadBlocked(t, r) {
  const le = E(r.last.e); if (!le.stTrack) return false;
  const Y = le.st, idx = t.plan.findIndex((p, i) => i >= t.pi && p.loc === Y), nxt = idx >= 0 ? t.plan[idx + 1] : null;
  if (!nxt || t.plan[idx].rev || roadsToward(Y, nxt.loc).length !== 1) return false;
  const sx = sigAtEnd(le, r.last.d); if (sx < 0) return false;
  for (const id of S(sx).routes) {
    const r1 = ROUTES[id];
    if (E(r1.last.e).dbl || r1.exit < 0 || !(r1.edges.some(x => LOCE[nxt.loc].has(x.e)) || reach(r1.last.e, r1.last.d, nxt.loc))) continue;
    for (const x of r1.edges) {
      const e = E(x.e);
      for (const tid of e.occ) { const y = SIM.trains.find(q => q.id === tid); if (y && y !== t && nextStation(y) === Y) return true; }
      if (e.lock && e.lock.r && e.lock.r.exit >= 0 && S(e.lock.r.exit).homeOf === Y) return true;
    }
    const Z = S(r1.exit).homeOf; if (!Z || !NET.st[Z] || freeFrom(S(r1.exit), 0) > 0) return false;
    return SIM.trains.some(x => x !== t && E(x.path[x.path.length - 1].e).st === Z && nextStation(x) === Y);
  }
  return false;
}
// ── via única: safe states ──────────────────────────────────────────────────
// A train may only be sent on to station Y if, with it there, every train on the single line could still run clear
// of it one after another (each needs a free road at every station on its way out). That way no chain of crossing
// stations ever fills up with trains facing each other.
let INNER = null;
const innerSt = id => { // stations all of whose lines are single track; the others are where trains leave the single line
  if (!INNER) { INNER = {}; for (const k in NET.st) INNER[k] = true; for (const e of NET.edges) if (e.ab && e.dbl) for (const k of e.ab) INNER[k] = false; }
  return !!INNER[id];
};
const capOf = id => NET.st[id].tracks.filter(tr => !tr.e.term && !tr.e.depot && !tr.e.fail).length;
// the single-track stations a train still has to go through (its next service included, if it turns round there)
function wayOut(x) {
  // a train that already holds a route out of its station counts as being at the next one, whose road it is about to take
  const at = E(x.path[x.path.length - 1].e).st, a = at && x.nextSig >= 0 && x.state !== 'term' && S(x.nextSig).route, gone = !!a && a.state === 'set' && a.r.exit >= 0 && !!S(a.r.exit).homeOf && S(a.r.exit).homeOf !== at;
  const here = gone ? null : at, out = [];
  let plan = x.plan, i = x.state === 'dwell' ? x.pi + 1 : x.state === 'term' ? plan.length : x.pi, pos = here || null, svc = x.svc;
  while (gone && plan[i] && plan[i].loc === at) i++;
  for (let g = 0; g < 4; g++) {
    for (; i < plan.length; i++) { const l = plan[i].loc; if (NET.loc[l].type === 'halt') continue; if (NET.loc[l].type === 'bound' || !innerSt(l)) return { pos, out }; if (l === here && !out.length && pos === here) continue; if (!pos) { pos = l; continue; } out.push(l); }
    const nx = svc && svc.next && SIM.svcById[svc.next]; if (!nx) break; svc = nx; plan = nx.plan; i = 1;
  }
  return { pos, out };
}
function safeState(t, Y, born) {
  const use = {}, list = [];
  const put = (pos, out) => { use[pos] = (use[pos] || 0) + 1; list.push({ pos, out }); };
  for (const x of SIM.trains) {
    if (!x.plan || x.state === 'base' || x.cat === 'SOC' || x === t && Y) continue;
    const w = wayOut(x); if (w.pos && innerSt(w.pos)) put(w.pos, w.out);
  }
  if (t && Y) { // t (or a train about to be formed) standing at Y
    let out = born ? born.filter(l => NET.loc[l].type !== 'halt') : wayOut(t); if (!born) out = [out.pos, ...out.out];
    const k = out.indexOf(Y); out = k >= 0 ? out.slice(k + 1) : []; const j = out.findIndex(l => !NET.st[l] || !innerSt(l)); if (j >= 0) out = out.slice(0, j);
    put(Y, out);
  }
  const free = {}; const fr = l => free[l] === undefined ? free[l] = capOf(l) - (use[l] || 0) : free[l];
  for (let again = true; again && list.length;) {
    again = false;
    for (let i = list.length - 1; i >= 0; i--) if (list[i].out.every(l => fr(l) >= (l === list[i].pos ? 0 : 1))) { free[list[i].pos] = fr(list[i].pos) + 1; list.splice(i, 1); again = true; }
  }
  return !list.length;
}
// fairness: a train that has long been waiting for a road at Y must not lose it again and again to trains coming the
// other way: while it waits, others are only sent to Y if a road is left over for it
function starves(t, Y) {
  const w = waitT(t); if (w > 900) return false;
  if (!SIM.trains.some(x => x !== t && x.plan && !x.severe && waitT(x) > 420 && waitT(x) > w && E(x.path[x.path.length - 1].e).stTrack && E(x.path[x.path.length - 1].e).st !== Y && nextStation(x) === Y)) return false;
  let used = 0; for (const x of SIM.trains) if (x !== t && x.plan && x.state !== 'base') { const h = E(x.path[x.path.length - 1].e).st; if (h ? h === Y : nextStation(x) === Y) used++; }
  return capOf(Y) - used < 2;
}
function lockRisk(t, Y) {
  if (!NET.st[Y] || !innerSt(Y)) return false;
  if (starves(t, Y)) return true;
  if (safeState(t, Y)) return false;
  return safeState(null, null) || wouldLock(t, Y);
}
// a long freight reserves several sections at once: it gives way to a passenger train due on any of them soon
function chainYields(t, chain) {
  if (t.cat !== 'MERC' || waitT(t) > 1800) return false;
  const secs = new Set(); for (const r of chain) for (const x of r.edges) { const e = E(x.e); if (e.ab && !e.dbl) secs.add(e.ab[0] + '|' + e.ab[1]); }
  if (!secs.size) return false;
  for (const x of SIM.trains) {
    if (x === t || goods(x) || !x.plan || x.severe || x.state === 'term' || x.state === 'base') continue;
    let a = null, from = Math.max(0, x.pi - (x.state === 'run' ? 1 : 0));
    for (let i = from; i < x.plan.length; i++) {
      const p = x.plan[i]; if (NET.loc[p.loc].type === 'halt') continue;
      if (a && (secs.has(a.loc + '|' + p.loc) || secs.has(p.loc + '|' + a.loc)) && !(x.state === 'run' && E(x.path[x.path.length - 1].e).ab && a === x.plan[x.pi - 1])) return true;
      a = p; if (p.dep + Math.max(0, x.delay) > SIM.t + 540) break;
    }
  }
  return false;
}
// the station a through-chain ends at must not be left locked
function chainLocks(t, chain) {
  const lr = chain[chain.length - 1], Z = lr.exit >= 0 ? S(lr.exit).homeOf : null;
  return !!Z && lockRisk(t, Z);
}
function nextStation(x) {
  if (!x.plan) return null;
  const here = E(x.path[x.path.length - 1].e).st;
  // one-road stations are passed, never crossed at: look beyond them
  for (let i = x.state === 'dwell' ? x.pi + 1 : x.pi; i < x.plan.length; i++) { const l = x.plan[i].loc; if (NET.loc[l].type === 'st' && l !== here && !NET.st[l].oneRoad) return l; }
  return null;
}
function stationAfter(x, W) {
  const i = x.plan.findIndex((p, k) => k >= x.pi && p.loc === W); if (i < 0) return null;
  for (let k = i + 1; k < x.plan.length; k++) { const l = x.plan[k].loc; if (NET.loc[l].type === 'st' && !NET.st[l].oneRoad) return l; }
  return null;
}
// the next two crossing stations a train goes to, those of its next service included if it turns round where it ends
function onward(x) {
  if (!x.plan) return [];
  const here = E(x.path[x.path.length - 1].e).st, i = x.state === 'dwell' ? x.pi + 1 : x.state === 'term' ? x.plan.length : x.pi, nx = x.svc && x.svc.next && SIM.svcById[x.svc.next];
  const L = [...x.plan.slice(i), ...(nx ? nx.plan : [])].map(p => p.loc).filter(l => NET.loc[l].type === 'st' && !NET.st[l].oneRoad), out = [];
  for (const l of L) if ((out.length || l !== here) && l !== out[out.length - 1]) out.push(l);
  return out.slice(0, 2);
}
// taking the last road at crossing station Y locks the line if every road at the station after Y
// is held by trains waiting to come to Y
function wouldLock(t, Y) {
  const i = t.plan.findIndex((p, k) => k >= t.pi && p.loc === Y); if (i < 0) return false;
  let W = null, Wprev = Y;
  for (let k = i + 1; k < t.plan.length; k++) { const l = t.plan[k].loc; if (NET.loc[l].type !== 'st') continue; if (NET.st[l].oneRoad) { Wprev = l; continue; } W = l; break; }
  if (!W || !NET.st[W]) return false;
  const Rw = roadsToward(W, Wprev); if (!Rw.length) return false;
  return Rw.every(id => {
    const e = E(id); let xs = [...e.occ].map(tid => SIM.trains.find(y => y.id === tid));
    // a road reserved but not yet reached counts for the train the route was set for
    if (!xs.length && e.lock && e.lock.r && e.lock.r.entry >= 0) xs = SIM.trains.filter(y => y.nextSig === e.lock.r.entry || y.path.some(p => e.lock.r.edges.some(q => q.e === p.e)));
    // a train still running in to W counts if its next crossing after W is Y
    return xs.length > 0 && xs.every(x => { if (!x || x === t) return false; const q = onward(x); return q[0] === Y || (q[0] === W && q[1] === Y); });
  });
}
// trains already signalled toward Y over a single line were promised a road there: don't take it from them
function reservedForInbound(t, r) {
  const le = E(r.last.e); if (!le.stTrack) return false;
  const Y = le.st, idx = t.plan.findIndex((p, i) => i >= t.pi && p.loc === Y), nxt = idx >= 0 && t.plan[idx + 1] ? t.plan[idx + 1].loc : null;
  if (!nxt) return false;
  const R = roadsToward(Y, nxt); if (!R.includes(le.id)) return false;
  const inbT = new Set();
  const toR = hs => hs.homeOf === Y && !E(hs.e).dbl && hs.routes.some(id => R.includes(ROUTES[id].last.e));
  for (const a of SIM.active) {
    if (a.r.exit < 0 || !toR(S(a.r.exit))) continue;
    const x = a.state === 'set' ? SIM.trains.find(y => y.nextSig === a.r.entry) : SIM.trains.find(y => a.r.edges.some(q => E(q.e).occ.has(y.id)));
    if (!x || x === t || E(x.path[x.path.length - 1].e).st === Y) continue;
    inbT.add(x);
  }
  // trains standing at Y's home signals on single track, their routes used up
  for (const x of SIM.trains) { const hs = waitingAt(x); if (hs && x !== t && toR(hs)) inbT.add(x); }
  if (!inbT.size) return false;
  // can every train on its way in still get a road it can use (platform, length) once t has taken this one?
  const free = R.filter(id => id !== le.id && !E(id).occ.size && !E(id).lock && !E(id).fail);
  const usable = x => free.filter(id => E(id).len >= x.len + FIT && (!needsPlat(x, Y) || E(id).plat));
  const xs = [...inbT].sort((a, b) => usable(a).length - usable(b).length), taken = new Set();
  for (const x of xs) { const id = usable(x).find(id => !taken.has(id)); if (id === undefined) return true; taken.add(id); }
  return false;
}
// can a train on (e0, d0) run to edge target without reversing?
function reachEdge(e0, d0, target) {
  const seen = new Set(), q = [[e0, d0]];
  while (q.length) {
    const [e, d] = q.shift(), k = e * 2 + (d > 0 ? 1 : 0); if (seen.has(k) || seen.size > 30000) continue; seen.add(k);
    if (e === target) return true;
    for (const nx of succAll(e, d)) q.push([nx.e, nx.d]);
  }
  return false;
}
// plan index where a rescued consist of length len ends its run
function rescueEnd(ft, len) {
  const fh = ft.path[ft.path.length - 1];
  const fits = id => NET.st[id].tracks.some(tr => !tr.e.depot && tr.len >= len && (!tr.e.term || ft.cat === 'MERC') && reachEdge(fh.e, fh.d, tr.e.id));
  const stopHere = id => NET.loc[id].type === 'bound' || (NET.loc[id].type === 'st' && (NET.st[id].pax || ft.cat === 'MERC') && fits(id));
  let i = Math.min(ft.pi, ft.plan.length - 1); while (i < ft.plan.length - 1 && !stopHere(ft.plan[i].loc)) i++;
  return i;
}
// keep other trains out of a section where a train is stranded
function leadsToStranded(r) {
  if (!SIM.trains.some(x => x.severe) || E(r.last.e).stTrack) return false; // a route into a station road stops there
  let cur = r.last;
  for (let i = 0; i < 40; i++) {
    const e0 = E(cur.e);
    for (const id of e0.occ) { const x = SIM.trains.find(y => y.id === id); if (x && x.severe) return true; }
    const nx = nextState(cur.e, cur.d); if (!nx || E(nx.e).stTrack) return false;
    cur = nx;
  }
  return false;
}
function socorroTick() {
  if (socAtBase().length) for (const t of SIM.trains) if (t.severe && !t.rescueReq && SIM.t > t.failT + 150 && deskAuto(deskOf(t)) && SIM.t > (t.nextReq || 0)) { t.nextReq = SIM.t + 120; requestRescue(t); break; }
  for (const ft of SIM.trains) if (ft.severe) ft.useful = { [ft.secB]: usefulFree(ft.secB, ft), [ft.secA]: usefulFree(ft.secA, ft) };
  for (const ft of SIM.trains) {
    if (!ft.severe || SIM.t < ft.failT + 600 || SIM.t < (ft.nextAssist || 0) || !deskAuto(deskOf(ft)) || shuntingTo(ft)) continue;
    const s = SOC.units.map(u => u.train).find(x => x && x.rescue === ft.id && x.state !== 'base');
    if (s && !s.apWarn && (s.heldT || 0) < 600) continue; // the Socorro is making progress
    ft.nextAssist = SIM.t + 60;
    if (findAssistant(ft) && assist(ft)) log('info', `Mesa ${deskOf(ft)} (ARS): o Socorro não chega ao ${ft.num}; socorro pelo comboio seguinte`);
  }
  for (const u of SOC.units) socorroUnitTick(u);
}
function socorroUnitTick(u) {
  const s = u.train;
  // the stranded train was taken away by another train: the Socorro goes home from where it stands
  if (s && s.rescue && s.state !== 'base' && !s.shunt && (s.state === 'swait' || s.state === 'dwell') && !SIM.trains.some(x => x.id === s.rescue && x.severe)) {
    const here = E(s.path[s.path.length - 1].e).st || u.base;
    log('info', `Socorro dispensado — regressa a ${u.name}`, s);
    removeTrain(s); u.train = null; socorroReturns(u, here, true);
    return;
  }
  // held on its way for 5 min: go straight there on sight if a clear path exists from here (wrong-line if need be)
  if (s && s.state === 'run' && !s.shunt && s.v < 0.1 && (s.heldT || 0) > 300 && SIM.t > (s.nextTry || 0)) {
    s.nextTry = SIM.t + 30;
    const sg = s.nextSig >= 0 ? S(s.nextSig) : null;
    if (sg && sg.route && sg.route.state === 'set') releaseRoute(sg.route);
    if (tryApproach(s, false, true)) log('info', 'Socorro retido: segue diretamente em marcha à vista até ao comboio imobilizado', s);
  }
  if (s && s.state === 'swait' && SIM.t > s.swaitT + 30 && SIM.t > (s.nextTry || 0)) {
    const st = NET.st[s.plan[s.plan.length - 1].loc];
    if (deskAuto(st ? st.desk : 1)) { s.nextTry = SIM.t + 20; if (tryApproach(s)) log('info', `Mesa ${st.desk} (ARS): marcha de socorro autorizada`, s); }
  }
}

// ── main tick ───────────────────────────────────────────────────────────────
let arsAcc = 0;
function simStep(dt) {
  SIM.t += dt;
  updateInterlocking(dt);
  for (const svc of SIM.svc) if (!svc.spawned && !svc.linkedFrom && SIM.t >= svc.spawnT) { if (trySpawn(svc)) svc.spawned = true; }
  for (const t of [...SIM.trains]) trainStep(t, dt);
  arsAcc += dt; if (arsAcc >= 2) { arsAcc = 0; arsTick(); }
  if (SIM.faults && SIM.t >= SIM.nextFault) { injectFault(); SIM.nextFault = SIM.t + rnd(18, 35) * 60; }
  for (const u of SOC.units) if (!u.train && u.back && SIM.t >= u.back && socorroHome(u)) { u.back = 0; log('info', `Socorro de regresso à base de ${u.name} — disponível.`); }
  if (Math.floor(SIM.t) % 20 === 0) for (const t of SIM.trains) { const k = trainKm(t); const l = t.hist[t.hist.length - 1]; if (!l || SIM.t - l[0] >= 19) t.hist.push([SIM.t, k]); }
  if (SIM.t >= SIM.tEnd && !SIM.over) { SIM.over = true; SIM.paused = true; if (typeof onShiftEnd === 'function') onShiftEnd(); }
}

</script>
