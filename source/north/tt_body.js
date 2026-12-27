'use strict';
// ─────────────────────────────────────────────────────────────────────────────
// HORÁRIO — the CP public timetable (valid from 13 December 2026; Vouga: the previous one), three shifts.
// Every passenger train of that timetable that touches a shift is here with its number and its times; places it runs
// through are interpolated. Added on top: the extra services asked for, the trains beyond Pocinho, cruise specials,
// freight, and the Marco – Régua regionals (in real life on buses during works until March 2027).
// ─────────────────────────────────────────────────────────────────────────────
const TTL = '@L@'.split('|');
const TTD = '@T@'.split('~');

let LINEBY = null;
function lineOf(a, b) {
  if (!LINEBY) { LINEBY = new Map(); for (const l of NET.lines) { const k = l.a + '|' + l.b; if (!LINEBY.has(k)) LINEBY.set(k, l); } }
  const l = LINEBY.get(a + '|' + b); if (l) return { l, fwd: true };
  const r = LINEBY.get(b + '|' + a); if (r) return { l: r, fwd: false };
  throw new Error('no line ' + a + ' – ' + b);
}
const halfKey = l => [l.a, l.b];
let HALTL = null; // halt → the line it is on
function lineOfHalt(h) { if (!HALTL) { HALTL = {}; for (const l of NET.lines) for (const x of l.halts) (HALTL[x.id] = HALTL[x.id] || []).push(l); } return HALTL[h]; }
// stations (and boundaries) in order between the given waypoints; a halt may be a waypoint too
function through(ways) {
  const out = [];
  for (let i = 1; i < ways.length; i++) { const r = locRoute(ways[i - 1], ways[i]); if (!r) throw new Error('no way ' + ways[i - 1] + ' – ' + ways[i]); r.path.forEach((x, k) => { if (!out.length || k) out.push(x); }); }
  return out;
}
// every place on the way, with the chainage it is reached at (kmIn) and left from (kmOut)
function corridor(ways) {
  const L = through(ways), out = [{ loc: L[0], kmIn: 0, kmOut: 0, v: 100 }];
  for (let i = 1; i < L.length; i++) {
    const { l, fwd } = lineOf(L[i - 1], L[i]), k0 = fwd ? l.kmA : l.kmB, k1 = fwd ? l.kmB : l.kmA;
    const last = out[out.length - 1]; last.kmOut = k0; last.v = l.v;
    for (const h of l.halts.slice().sort((p, q) => Math.abs(p.km - k0) - Math.abs(q.km - k0))) out.push({ loc: h.id, kmIn: h.km, kmOut: h.km, v: l.v });
    out.push({ loc: L[i], kmIn: k1, kmOut: k1, v: l.v });
  }
  return out;
}
// which side of a station the line to a neighbour leaves by
function sideTo(st, nb) { const { l, fwd } = lineOf(st, nb); return fwd ? l.sa : l.sb; }
// a train reverses where it arrives and leaves by the same side
function markReversals(plan) {
  const idx = plan.map((p, i) => i).filter(i => NET.loc[plan[i].loc].type !== 'halt');
  for (let k = 1; k < idx.length - 1; k++) {
    const p = plan[idx[k]]; if (NET.loc[p.loc].type !== 'st') continue;
    if (sideTo(p.loc, plan[idx[k - 1]].loc) === sideTo(p.loc, plan[idx[k + 1]].loc)) { p.rev = true; p.stop = true; }
  }
}
const T = (h, m) => h * 3600 + m * 60;
function addSvc(num, cat, plan, o) {
  o = o || {}; const c = CAT[cat];
  const svc = { id: String(num), num: String(num), cat, op: o.op || c.op, plan, len: o.len, title: o.title, line: o.line, real: !!o.real,
    origin: NET.loc[plan[0].loc].type === 'bound' ? 'bound' : 'st', next: null, linkedFrom: null };
  svc.spawnT = svc.origin === 'bound' ? plan[0].t : plan[0].dep - 480;
  svc.from = NET.loc[plan[0].loc].name; svc.to = NET.loc[plan[plan.length - 1].loc].name;
  if (SIM.svcById[svc.id]) throw new Error('duplicate train number ' + svc.id);
  SIM.svc.push(svc); SIM.svcById[svc.id] = svc;
  return svc;
}
// running time (s) over `m` metres at line speed v, from a stand and/or to a stand
function runSec(c, vline, m, from, to) { const v = Math.min(c.vmax, vline) / 3.6; return m / v + (from ? v / (2 * c.acc) : 0) + (to ? v / (2 * c.dec) : 0); }

// a real train: its published stops, with the places in between worked out
function realSvc(row, k) {
  const [num, cat, days, t0, s] = row.split('|'); if (!days.includes(k)) return null;
  const st = []; let t = +t0;
  for (let i = 0; i < s.length;) {
    const loc = TTL[parseInt(s.slice(i, i + 2), 36)]; i += 2;
    let d; if (s[i] === 'z') { d = parseInt(s.slice(i + 1, i + 3), 36); i += 3; } else d = parseInt(s[i++], 36);
    t += d; const l = st[st.length - 1];
    if (l && l.loc === loc) l.dep = t * 60; else st.push({ loc, arr: t * 60, dep: t * 60 });
  }
  return realPlan(num, cat, st, { real: true, line: lineName(num, cat, st) });
}
function realPlan(num, cat, st, o) {
  const c = CAT[cat], plan = [];
  // stations between two stops: through the lines of the halts involved
  const ends = l => NET.loc[l].type === 'halt' ? lineOfHalt(l) : null;
  for (let i = 0; i < st.length; i++) {
    const a = st[i - 1], b = st[i];
    let mids = [];
    if (a) {
      const la = ends(a.loc), lb = ends(b.loc);
      if (la && lb && la.some(l => lb.includes(l))) mids = [];
      else {
        const As = la ? la.flatMap(l => [l.a, l.b]) : [a.loc], Bs = lb ? lb.flatMap(l => [l.a, l.b]) : [b.loc];
        let best = null;
        for (const p of new Set(As)) for (const q of new Set(Bs)) {
          const r = locRoute(p, q); if (!r) continue;
          const da = la ? Math.min(...la.filter(l => l.a === p || l.b === p).map(l => Math.abs((l.a === p ? l.kmA : l.kmB) - l.halts.find(h => h.id === a.loc).km))) : 0;
          const db = lb ? Math.min(...lb.filter(l => l.a === q || l.b === q).map(l => Math.abs((l.a === q ? l.kmA : l.kmB) - l.halts.find(h => h.id === b.loc).km))) : 0;
          const D = da * 1000 + r.dist + db * 1000; if (!best || D < best.D - 1) best = { D, da: da * 1000, db: db * 1000, r };
        }
        let d = best.da; best.r.path.forEach((x, k) => {
          if (k) { const { l } = lineOf(best.r.path[k - 1], x); d += Math.abs(l.kmB - l.kmA) * 1000; }
          if (x !== a.loc && x !== b.loc) mids.push({ loc: x, f: best.D ? d / best.D : 0.5 });
        });
      }
    }
    const last = i === st.length - 1, first = i === 0, bound = NET.loc[b.loc].type === 'bound';
    // the timetable gives departures; a long stay (waiting to be overtaken or to cross) shows as slack
    let arr = b.arr;
    if (!first && !last && !bound && b.dep === b.arr) {
      const est = a.dep + legSec(c, a.loc, b.loc, mids) * 1.12, dw = c.dwell + (NET.loc[b.loc].type === 'halt' ? 0 : 10);
      // the long-distance trains carry their recovery time on the way, not standing at a platform
      arr = b.dep - est > (cat === 'AP' || cat === 'IC' ? 540 : 240) ? Math.max(a.dep + 60, Math.round(est / 60) * 60) : b.dep - dw;
    } else if (!first && !last && b.dep - b.arr < c.dwell) arr = b.dep - c.dwell;
    if (a) arr = Math.max(arr, a.dep + 30);
    for (const m of mids) { const x = a.dep + (arr - a.dep) * m.f; plan.push({ loc: m.loc, t: Math.round(x / 15) * 15, dep: Math.round(x / 15) * 15, stop: false }); }
    plan.push(bound ? { loc: b.loc, t: b.arr, dep: b.arr, stop: false } : { loc: b.loc, t: first ? b.dep : arr, dep: last ? arr : b.dep, stop: true });
  }
  if (!SIM.fits) SIM.fits = 1;
  // goods-only places and stations without platforms are never stops
  markReversals(plan);
  return addSvc(num, cat, plan, o);
}
function legSec(c, a, b, mids) {
  const pts = [a, ...mids.map(m => m.loc), b]; let s = 0;
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i - 1], q = pts[i], hp = NET.loc[p].type === 'halt', hq = NET.loc[q].type === 'halt';
    const l = hp ? lineOfHalt(p).find(l => hq ? l.halts.some(h => h.id === q) : l.a === q || l.b === q) : hq ? lineOfHalt(q).find(l => l.a === p || l.b === p) : lineOf(p, q).l;
    if (!l) { s += 120; continue; }
    const km = x => x === l.a ? l.kmA : x === l.b ? l.kmB : l.halts.find(h => h.id === x).km;
    s += runSec(c, l.v, Math.abs(km(p) - km(q)) * 1000, i === 1, i === pts.length - 1);
  }
  return s;
}
const LNAMES = { BRG: 'Braga', GMR: 'Guimarães', MCN: 'Marco', PNF: 'Marco', CAI: 'Marco', AVR: 'Aveiro', OVR: 'Aveiro', LCB: 'Leixões' };
function lineName(num, cat, st) {
  const a = st[0].loc, b = st[st.length - 1].loc;
  if (cat === 'VG') return 'Vouga'; if (cat === 'AP') return 'Alfa Pendular'; if (cat === 'IC') return 'Intercidades'; if (cat === 'INT') return 'Celta';
  if (a === 'LCB' || b === 'LCB' || /^159/.test(num)) return 'Leixões'; if (/^154/.test(num)) return 'Marco';
  if (cat === 'URB') return LNAMES[a] && a !== 'BRG' && a !== 'GMR' ? LNAMES[a] : LNAMES[b] || LNAMES[a] || 'Braga';
  return st.some(s => ['RGA', 'MCN'].includes(s.loc)) ? 'Douro' : st.some(s => ['VCT', 'BCL', 'VLC'].includes(s.loc)) ? 'Minho' : 'Aveiro';
}

// a made-up train: running times from line speed, train performance and stopping pattern, plus recovery time
const MARGIN = { URB: 1.1, REG: 1.14, IR: 1.14, CRZ: 1.2, ESP: 1.2, VGH: 1.25, MERC: 1.2 };
function mkSvc(num, cat, ways, t0, stopFn, o) {
  o = o || {}; const c = CAT[cat], cor = corridor(ways), plan = []; let t = t0, prevStop = true;
  const sides = new Set(); { const q = cor.map(x => ({ loc: x.loc })); markReversals(q); q.forEach((p, i) => { if (p.rev) sides.add(i); }); }
  cor.forEach((x, i) => {
    const L = NET.loc[x.loc], first = i === 0, last = i === cor.length - 1, rev = sides.has(i), st = NET.st[x.loc];
    let stop = L.type === 'bound' ? false : first || last || rev || !!stopFn(L, x.loc);
    if (stop && !first && !last && !rev && st && !st.pax) stop = false; // goods-only places
    if (!first) {
      const p = cor[i - 1]; t += (runSec(c, p.v, Math.abs(x.kmIn - p.kmOut) * 1000, prevStop, stop) + (L.type === 'st' ? 12 : 0)) * (MARGIN[cat] || 1.15);
    }
    if (L.type === 'halt' && !stop) { prevStop = false; return; }
    if (stop) {
      const arr = first ? t : Math.round(t / 60) * 60, dw = first || last ? 0 : rev ? (c.man || 120) + 120 : c.dwell + (L.type === 'halt' ? 0 : 15);
      const dep = first ? t : last ? arr : Math.ceil((Math.max(t, arr) + dw) / 60) * 60;
      plan.push({ loc: x.loc, t: arr, dep, stop: true, rev }); t = dep;
    } else plan.push({ loc: x.loc, t: Math.round(t / 30) * 30, dep: Math.round(t / 30) * 30, stop: false });
    prevStop = stop;
  });
  return addSvc(num, cat, plan, o);
}

// ── paths on single track (canais em via única) ─────────────────────────────
// each single line between two stations holds one train at a time: sections in use, from the plans made so far
let SECT = null;
function singleKey(a, b) {
  const e = singleKey.m || (singleKey.m = (() => { const m = new Map(); for (const l of NET.lines) m.set(l.a + '|' + l.b, l); const dbl = new Set(NET.edges.filter(e => e.ab && e.dbl).map(e => e.ab[0] + '|' + e.ab[1])); for (const e of NET.edges) if (e.ab && !e.dbl && !dbl.has(e.ab[0] + '|' + e.ab[1])) { const l = m.get(e.ab[0] + '|' + e.ab[1]); if (l) l.single = true; } return m; })());
  const l = e.get(a + '|' + b) || e.get(b + '|' + a); return l && l.single ? l.a + '|' + l.b : null;
}
function sections(plan) {
  const out = []; let pr = null;
  plan.forEach((p, i) => { if (NET.loc[p.loc].type === 'halt') return; if (pr !== null) { const k = singleKey(plan[pr].loc, p.loc); if (k) out.push({ k, i0: pr, i1: i, a: plan[pr].dep, b: p.t }); } pr = i; });
  return out;
}
let STOCC = null; // trains standing or passing at each crossing station, by time
function occupy(s) {
  for (const q of sections(s.plan)) (SECT[q.k] = SECT[q.k] || []).push([q.a, q.b, s.num]);
  s.plan.forEach((p, i) => { if (NET.st[p.loc] && innerSt(p.loc)) (STOCC[p.loc] = STOCC[p.loc] || []).push([i ? p.t : p.dep - 480, i === s.plan.length - 1 ? p.t + 300 : p.dep]); });
}
// a crossing station must keep a road free: penalty for standing where the others already fill it
function crowd(P) {
  let c = 0;
  P.forEach((p, i) => {
    if (!NET.st[p.loc] || !innerSt(p.loc)) return;
    const a = (i ? p.t : p.dep - 480) - 90, b = (i === P.length - 1 ? p.t + 300 : p.dep) + 90, cap = capOf(p.loc), L = (STOCC[p.loc] || []).filter(q => q[0] < b && q[1] > a);
    let m = 0; for (const q of L) { const x = Math.max(a, q[0]); m = Math.max(m, L.filter(r => r[0] <= x && r[1] >= x).length); }
    if (m >= cap) c += 3600; else if (m >= cap - 1 && b - a > 480) c += 900 + (b - a);
  });
  return c;
}
// run the plan through the sections in use from departure t0 + dt: waits at a station until the line ahead is clear
function tryPath(plan, dt, gap) {
  const P = plan.map(p => Object.assign({}, p, { t: p.t + dt, dep: p.dep + dt })); let wait = 0;
  for (const q of sections(P)) {
    let a = P[q.i0].dep, len = P[q.i1].t - P[q.i0].dep, moved = true, w = 0;
    while (moved) { moved = false; for (const [x, y] of SECT[q.k] || []) if (a < y + gap && a + len > x - gap) { const n = y + gap; w += n - a; a = n; moved = true; } }
    if (!w) continue;
    const st = NET.st[P[q.i0].loc]; if (!st || st.oneRoad) wait += 3600;
    if (w > 0) { w = Math.ceil(w / 30) * 30; wait += w; P[q.i0].dep += w; for (let j = q.i0 + 1; j < P.length; j++) { P[j].t += w; P[j].dep += w; } }
    // sections() computed its times before the wait: later ones shift with it
    return Object.assign(tryPathFrom(P, gap, wait), {});
  }
  return { P, wait };
}
function tryPathFrom(P, gap, wait) { const r = tryPath(P, 0, gap); return { P: r.P, wait: r.wait + wait }; }
// choose the departure (within lo … hi minutes of the planned one) that meets the fewest crossings
function pathIn(s, lo, hi, o) {
  o = o || {}; let best = null;
  for (let m = lo; m <= hi; m++) {
    const r = tryPath(s.plan, m * 60, o.gap || 120), cost = r.wait + crowd(r.P) + Math.abs(m) * (o.w || 6) + (o.endBy !== undefined ? Math.max(0, r.P[o.endIdx].t - o.endBy) * 4 : 0);
    if (!best || cost < best.cost) best = { cost, P: r.P, wait: r.wait, crowd: crowd(r.P) };
  }
  s.plan = best.P; s.spawnT = s.origin === 'bound' ? s.plan[0].t : s.plan[0].dep - 480; s.pathWait = best.wait;
  if (o.max !== undefined && (best.wait > o.max * 60 || best.crowd >= 3600)) return null; // no usable path: the train does not run
  occupy(s); return s;
}

const SCN = {
  wk: { id: 'wk', k: 'T', day: 'Terça-feira', label: 'Ponta da manhã', t0: T(5, 30), t1: T(10, 0),
    note: 'O horário real da CP num dia útil: urbanos de Braga, Guimarães, Marco, Aveiro e Leixões, Alfa Pendular, Intercidades, Celta e Vouguinha. Mais Gaia ⇄ Barcelos, Braga ⇄ Viana, os InterRegionais com inversão e as mercadorias.' },
  sat: { id: 'sat', k: 'S', day: 'Sábado', label: 'Manhã calma', t0: T(7, 0), t1: T(11, 30),
    note: 'Horário real de sábado, menos urbanos. Comboios de cruzeiro para Barca d’Alva, o Comboio Histórico do Douro e o Vouguinha histórico.' },
  fri: { id: 'fri', k: 'F', day: 'Sexta-feira', label: 'Ponta da tarde', t0: T(16, 30), t1: T(21, 0),
    note: 'Saída de fim de semana: a ponta da tarde mais carregada, com composições duplas, Alfas a ultrapassar urbanos pela via contrária e o regresso dos cruzeiros.' },
};
function buildTimetable(scn) {
  SIM.svc = []; SIM.svcById = {}; SECT = {}; STOCC = {};
  const k = scn.id, A = scn.t0, Z = scn.t1, pick = (wk, sat, fri) => ({ wk, sat, fri })[k];
  const all = () => true, none = () => false, only = (...ids) => (L, id) => ids.includes(id) || ids.includes(L.name);
  const touches = s => s.plan[0].dep <= Z - 180 && s.plan[s.plan.length - 1].t >= A + 120;

  // ════ O HORÁRIO DA CP ════
  for (const row of TTD) realSvc(row, scn.k);
  const LENS = { 730: 130, 731: 130, 620: 140, 621: 140 }; // the Intercidades to Valença and Guimarães run short to fit the stations there
  for (const n in LENS) if (SIM.svcById[n]) SIM.svcById[n].len = LENS[n];
  // first the trains whose path is fixed all the way, then the Douro trains, whose Marco – Régua times are worked out here
  const douroIR = SIM.svc.filter(s => s.plan.some(p => p.loc === 'MCN') && s.plan.some(p => p.loc === 'RGA'));
  for (const s of SIM.svc) if (!douroIR.includes(s)) occupy(s);
  for (const s of douroIR) {
    const iM = s.plan.findIndex(p => p.loc === 'MCN'), iR = s.plan.findIndex(p => p.loc === 'RGA');
    if (iM < iR) { // down: fixed as far as Marco, then fitted in
      const head = s.plan.slice(0, iM), tail = s.plan.slice(iM), r = tryPath(tail, 0, 60); s.plan = [...head, ...r.P]; s.pathWait = r.wait; occupy(s);
    } else pathIn(s, -45, 0, { w: 2, endIdx: iM, endBy: s.plan[iM].t }); // up: must be at Marco in time for its path to Porto
    s.title = s.plan.some(p => p.loc === 'BDA') ? 'InterRegional Porto ⇄ Barca d’Alva' : undefined;
  }
  const add = (line, s) => { s.line = line; return s; };
  // Marco – Régua regionals (all stops)
  const mr = [[4101, 370], [4111, 520], [4113, 620], [4115, 865], [4117, 1120], [4119, 1235]], rm = [[4112, 435], [4114, 592], [4116, 795], [4118, 985], [4120, 1192], [4106, 1315]];
  for (const [n, m] of mr) if (m * 60 < Z && m * 60 > A - 3600) add('Douro', pathIn(mkSvc(n, 'REG', ['MCN', 'RGA'], m * 60, all, { title: 'Regional Marco → Régua' }), -5, 20));
  for (const [n, m] of rm) if (m * 60 > A && m * 60 < Z + 4500) add('Douro', pathIn(mkSvc(n, 'REG', ['RGA', 'MCN'], m * 60 - 3900, all, { title: 'Regional Régua → Marco' }), -20, 8));

  // ════ SERVIÇOS ADICIONAIS ════
  const drop = s => { SIM.svc.splice(SIM.svc.indexOf(s), 1); delete SIM.svcById[s.id]; };
  // o.max: longest total wait at crossings (min) that still makes a usable path
  const place = (line, s, lo, hi, max) => { if (!touches(s) || !pathIn(s, lo, hi, { max })) { drop(s); return false; } add(line, s); return touches(s) || drop(s); };
  const every = (line, base, cat, ways, off, step, stopFn, o, lo, hi, max) => { let i = 0; for (let m = Math.floor((A / 60 - 60) / step) * step + off; m * 60 < Z - 900; m += step) place(line, mkSvc(base + 2 * i++, cat, ways, m * 60, stopFn, o), lo, hi, max); };
  const one = (line, num, cat, ways, times, stopFn, o, lo, hi, max) => (times || []).forEach((t, i) => place(line, mkSvc(num + 2 * i, cat, ways, t, stopFn, o), lo ?? -15, hi ?? 15, max ?? 45));
  // the services that were asked for always run: if there is no good path near the wanted time, a wider search, then the best there is
  const sure = (line, num, cat, ways, times, stopFn, o, lo, hi, max) => {
    for (const t of times) {
      const s = mkSvc(num, cat, ways, t, stopFn, o), P0 = s.plan; let ok = false;
      if (!touches(s)) { drop(s); continue; }
      for (const [a, b, m] of [[lo, hi, max], [lo - 60, hi + 80, max + 30], [lo - 60, hi + 80, undefined]]) {
        s.plan = P0.map(p => Object.assign({}, p)); // the search stays inside the shift
        const lo1 = Math.max(a, Math.min(0, Math.ceil((A + 900 - P0[P0.length - 1].t) / 60))), hi1 = Math.min(b, Math.max(0, Math.floor((Z - 1800 - P0[0].dep) / 60)));
        if (pathIn(s, lo1, hi1, { max: m })) { ok = true; break; }
      }
      if (ok && touches(s)) add(line, s); else drop(s);
    }
  };
  // InterRegionais with a reversal, because the direct curves do not exist. First one train of each, then the return
  const irgv = only('GMR', 'VZL', 'STS', 'LSD', 'FML', 'NIN', 'BCL', 'BRS', 'VCT');
  const irpv = only('POC', 'VRG', 'TUA', 'PNH', 'RGA', 'ERD', 'ARG', 'MST', 'MCN', 'LVR', 'CAI', 'PNF', 'Paredes', 'ERM', 'Trofa', 'LSD', 'FML', 'NIN', 'BCL', 'BRS', 'VCT', 'Âncora-Praia', 'CAM', 'VNC', 'VLC');
  const irbv = only('BRG', 'NIN', 'BCL', 'VCT', 'CAM', 'VLC');
  const IR = {
    PV: t => sure('IR Douro – Minho', 881, 'IR', ['POC', 'ERM', 'VLC'], [t], irpv, { title: 'InterRegional Pocinho → Valença (inverte em Ermesinde)' }, -90, 130, 65),
    VP: t => sure('IR Douro – Minho', 880, 'IR', ['VLC', 'ERM', 'POC'], [t], irpv, { title: 'InterRegional Valença → Pocinho (inverte em Ermesinde)' }, -90, 130, 65),
    BV: t => sure('IR Braga – Vigo', 861, 'IR', ['BRG', 'NIN', 'TUI'], [t], irbv, { title: 'InterRegional Braga → Vigo (inverte em Nine)', op: 'CP · Renfe', len: 70 }, -75, 75, 30),
    VB: t => sure('IR Braga – Vigo', 860, 'IR', ['TUI', 'NIN', 'BRG'], [t], irbv, { title: 'InterRegional Vigo → Braga (inverte em Nine)', op: 'CP · Renfe', len: 70 }, -75, 75, 30),
    GV: t => sure('IR Guimarães – Viana', 871, 'IR', ['GMR', 'LSD', 'NIN', 'VCT'], [t], irgv, { title: 'InterRegional Guimarães → Viana do Castelo (inverte em Lousado)' }, -75, 75, 25),
    VG: t => sure('IR Guimarães – Viana', 870, 'IR', ['VCT', 'NIN', 'LSD', 'GMR'], [t], irgv, { title: 'InterRegional Viana do Castelo → Guimarães (inverte em Lousado)' }, -75, 75, 25),
  };
  const bvU = (n, ways, t) => sure('Braga – Viana', n, 'URB', ways, [t], all, { title: ways[0] === 'BRG' ? 'Urbano Braga → Viana do Castelo (inverte em Nine)' : 'Urbano Viana do Castelo → Braga (inverte em Nine)' }, -50, 60, 20);
  if (k === 'wk') { IR.PV(T(5, 0)); IR.VB(T(7, 30)); IR.GV(T(7, 40)); bvU(16501, ['BRG', 'NIN', 'VCT'], T(6, 40)); bvU(16500, ['VCT', 'NIN', 'BRG'], T(8, 30)); IR.VP(T(6, 20)); IR.BV(T(8, 40)); IR.VG(T(9, 20)); }
  if (k === 'sat') one('Cruzeiros do Douro', 13021, 'CRZ', ['SB', 'CMP', 'BDA'], [T(7, 55)], only('CMP', 'RGA', 'PNH', 'BDA'), { title: 'Especial de cruzeiro São Bento → Barca d’Alva' }, -45, 50, 75);
  if (k === 'sat') { IR.VP(T(8, 0)); IR.BV(T(8, 40)); IR.VG(T(9, 40)); bvU(16501, ['BRG', 'NIN', 'VCT'], T(9, 45)); bvU(16500, ['VCT', 'NIN', 'BRG'], T(8, 0)); IR.PV(T(7, 10)); IR.VB(T(9, 40)); IR.GV(T(7, 40)); }
  if (k === 'fri') { IR.PV(T(15, 0)); IR.VB(T(18, 40)); IR.GV(T(17, 30)); bvU(16501, ['BRG', 'NIN', 'VCT'], T(18, 40)); bvU(16500, ['VCT', 'NIN', 'BRG'], T(17, 0)); IR.VP(T(16, 40)); IR.BV(T(17, 10)); IR.VG(T(19, 0)); }
  // Gaia ⇄ Barcelos, urbano, all stops, every hour
  every('Gaia – Barcelos', 16301, 'URB', ['GAI', 'CMP', 'NIN', 'BCL'], 28, 60, all, { title: 'Urbano Gaia → Barcelos' }, -14, 16, 10);
  every('Gaia – Barcelos', 16300, 'URB', ['BCL', 'NIN', 'CMP', 'GAI'], 12, 60, all, { title: 'Urbano Barcelos → Gaia' }, -20, 25, 10);
  // Douro cruises: the passengers go one way by river and the other by train
  const cr = only('CMP', 'RGA', 'PNH', 'POC', 'BDA');
  if (k === 'wk') one('Cruzeiros do Douro', 13011, 'CRZ', ['CMP', 'POC'], [T(8, 5)], cr, { title: 'Especial de cruzeiro Porto → Régua → Pocinho' }, -10, 25);
  if (k === 'sat') {
    one('Cruzeiros do Douro', 13022, 'CRZ', ['BDA', 'RGA'], [T(8, 30)], only('POC', 'PNH', 'RGA'), { title: 'Especial de cruzeiro Barca d’Alva → Régua (embarque)' }, -20, 25);
    one('Comboio histórico', 13031, 'ESP', ['RGA', 'TUA'], [T(9, 45)], only('PNH'), { title: 'Comboio Histórico do Douro Régua → Tua (locomotiva a vapor)', len: 110 }, -15, 25);
  }
  if (k === 'fri') {
    one('Cruzeiros do Douro', 13032, 'CRZ', ['BDA', 'CMP'], [T(15, 40)], cr, { title: 'Especial de cruzeiro Barca d’Alva → Porto Campanhã' }, -20, 25);
    one('Cruzeiros do Douro', 13034, 'CRZ', ['RGA', 'CMP', 'SB'], [T(17, 40)], only('CMP'), { title: 'Especial de cruzeiro Régua → Porto São Bento' }, -15, 25);
  }
  // Vouguinha histórico: Aveiro – Macinhata (museum)
  if (k === 'sat') one('Vouga', 13051, 'VGH', ['AVV', 'MCA'], [T(9, 12)], only('EIR', 'AGD'), { title: 'Vouguinha histórico Aveiro → Macinhata (museu)' }, -10, 25);

  // ════ MERCADORIAS ════  [number, operator, waypoints, departure, train length, load]
  const goods = {
    wk: [[62501, 'Medway', ['LXS', 'ERM', 'TUI'], T(5, 25), 340, 'contentores Leixões → Vigo'], [62500, 'Renfe Mercancías', ['TUI', 'ERM', 'LXS'], T(6, 25), 340, 'contentores Vigo → Leixões'],
      [54001, 'Medway', ['LIS', 'CMP', 'LXS'], T(6, 20), 460, 'contentores Entroncamento → Leixões'], [54002, 'Medway', ['LXS', 'CMP', 'LIS'], T(9, 5), 460, 'contentores Leixões → Entroncamento'],
      [57001, 'Captrain', ['LXS', 'CMP', 'LIS'], T(5, 45), 440, 'contentores Leixões → Sines'],
      [69101, 'Medway', ['LIS', 'CMP', 'LEA'], T(5, 50), 320, 'cimento → terminal Cimpor, Leandro'], [69102, 'Medway', ['LEA', 'CMP', 'LIS'], T(9, 10), 320, 'vagões vazios de cimento'],
      [69201, 'Takargo', ['LXS', 'ERM', 'LEA'], T(7, 5), 380, 'biletes de aço → Siderurgia Nacional, Leandro'],
      [69301, 'Captrain', ['LIS', 'CMP', 'TAD'], T(8, 20), 320, 'contentores → terminal de Tadim'],
      [69601, 'Medway', ['LXS', 'ERM', 'SPC'], T(6, 5), 320, 'contentores → terminal de S. Martinho do Campo'], [69602, 'Medway', ['SPC', 'ERM', 'LXS'], T(9, 0), 320, 'contentores → Leixões'],
      [55001, 'Takargo', ['PAV', 'PCA', 'CMP', 'LXS'], T(7, 40), 400, 'granéis Porto de Aveiro → Leixões']],
    sat: [[62501, 'Medway', ['LXS', 'ERM', 'TUI'], T(7, 20), 340, 'contentores Leixões → Vigo'], [54001, 'Medway', ['LIS', 'CMP', 'LXS'], T(8, 10), 460, 'contentores Entroncamento → Leixões'],
      [69401, 'Takargo', ['PCA', 'CMP', 'DRQ'], T(7, 25), 290, 'pasta de papel Cacia → Portucel Viana, Darque'],
      [69701, 'Medway', ['CTM', 'ERM', 'GOD'], T(6, 40), 175, 'cimento → terminal Cimpor, Godim'],
      [69802, 'Medway', ['IRV', 'ERM', 'LXS'], T(9, 20), 235, 'agroalimentar Irivo → Leixões']],
    fri: [[62503, 'Medway', ['LXS', 'ERM', 'TUI'], T(19, 50), 340, 'contentores Leixões → Vigo'], [62502, 'Renfe Mercancías', ['TUI', 'ERM', 'LXS'], T(17, 0), 340, 'contentores Vigo → Leixões'],
      [54003, 'Medway', ['LIS', 'CMP', 'LXS'], T(16, 50), 460, 'contentores Entroncamento → Leixões'], [54004, 'Medway', ['LXS', 'CMP', 'LIS'], T(20, 5), 460, 'contentores Leixões → Entroncamento'],
      [69302, 'Captrain', ['TAD', 'CMP', 'LIS'], T(20, 10), 320, 'contentores Tadim → Sines'],
      [69402, 'Takargo', ['DRQ', 'CMP', 'PCA'], T(17, 25), 290, 'pasta de papel Darque → Cacia'],
      [69702, 'Medway', ['GOD', 'ERM', 'CTM'], T(18, 20), 175, 'vagões vazios de cimento'],
      [69202, 'Takargo', ['LEA', 'ERM', 'LXS'], T(18, 50), 380, 'aço Siderurgia Nacional → Leixões'],
      [55002, 'Takargo', ['LXS', 'CMP', 'PCA', 'PAV'], T(16, 40), 400, 'Leixões → Porto de Aveiro']],
  }[k];
  for (const [n, op, ways, t, len, load] of goods) one('Mercadorias', n, 'MERC', ways, [t], none, { len, op, title: `${op}: ${load}` }, -40, 60, 80);

  // trains that left before the shift are already on their way
  SIM.svc = SIM.svc.filter(s => touches(s) && cutIn(s, A + 90));
  SIM.svcById = {}; for (const s of SIM.svc) SIM.svcById[s.id] = s;
  // rotações: a set that arrives forms a later departure of the same kind
  const arrivals = SIM.svc.filter(s => NET.loc[s.plan[s.plan.length - 1].loc].type === 'st').sort((a, b) => a.plan[a.plan.length - 1].t - b.plan[b.plan.length - 1].t);
  const lenOf = s => s.len || CAT[s.cat].len;
  for (const a of arrivals) {
    if (['VAC', 'CRZ', 'MERC'].includes(a.cat)) continue;
    const last = a.plan[a.plan.length - 1], turn = a.cat === 'URB' || a.cat === 'VG' ? 300 : 600;
    const dep = SIM.svc.filter(s => s !== a && !s.linkedFrom && s.origin === 'st' && s.cat === a.cat && s.op === a.op && lenOf(s) === lenOf(a) && s.plan[0].loc === last.loc && s.plan[0].dep >= last.t + turn && s.plan[0].dep <= last.t + (a.cat === 'URB' ? 2700 : 5400) && turnFeasible(a, s))
      .sort((x, y) => x.plan[0].dep - y.plan[0].dep)[0];
    if (dep) { a.next = dep.id; dep.linkedFrom = a.id; }
  }
  // double sets at the peak, on Braga, Marco and Aveiro trains into Porto in the morning and out of it in the evening.
  // the whole rotation runs double, since the set is never divided during the day
  if (k !== 'sat') {
    const DBL = /^(152|155|157|156)/, heavy = s => s.cat === 'URB' && DBL.test(s.num) && (k === 'wk' ? ['SB', 'CMP'].includes(s.plan[s.plan.length - 1].loc) && s.plan[s.plan.length - 1].t > T(7, 0) && s.plan[s.plan.length - 1].t < T(9, 20)
      : ['SB', 'CMP'].includes(s.plan[0].loc) && s.plan[0].dep > T(17, 0) && s.plan[0].dep < T(19, 40));
    for (const s of SIM.svc) if (!s.linkedFrom) { const ch = [s]; while (ch[ch.length - 1].next) ch.push(SIM.svcById[ch[ch.length - 1].next]); if (ch.some(heavy) && ch.every(x => x.cat === 'URB' && DBL.test(x.num))) for (const x of ch) x.len = 122; }
  }
  bookPlatforms();
  SIM.svc.sort((a, b) => a.plan[0].t - b.plan[0].t);
}
// can a set arriving on service a turn round for service b without going round a loop of lines?
function turnFeasible(a, b) {
  const X = b.plan[0].loc, prev = a.plan[a.plan.length - 2], n1 = b.plan[1] && { loc: aimOf(b.plan) };
  if (!prev || !n1 || !NET.st[X]) return true;
  const roads = NET.st[X].tracks.filter(tr => !tr.e.depot && (tr.e.plat || a.cat === 'MERC'));
  const near = fn => { const ds = roads.map(fn), best = Math.min(...ds); return roads.filter((_, i) => ds[i] <= best + LOOPSLACK && ds[i] < Infinity); };
  const arr = near(tr => Math.min(distTo(tr.e.id, 1, prev.loc), distTo(tr.e.id, -1, prev.loc)));
  const dep = new Set(near(tr => Math.min(distTo(tr.e.id, 1, n1.loc), distTo(tr.e.id, -1, n1.loc))));
  return arr.some(tr => dep.has(tr));
}
// platform booking at the big stations: each stop gets a road (linha) it can reach from where it comes from and leave toward where it goes
function bookPlatforms() {
  const BIG = ['CMP', 'SB', 'NIN', 'BRG', 'GMR', 'AVR', 'OVR', 'GAI', 'CTM', 'ERM', 'MCN', 'VCT', 'RGA'], busy = {};
  const stops = [];
  for (const s of SIM.svc) s.plan.forEach((p, i) => { if (p.stop && BIG.includes(p.loc) && s.cat !== 'VAC' && s.cat !== 'MERC') stops.push({ s, p, i }); });
  stops.sort((a, b) => a.p.t - b.p.t);
  for (const { s, p, i } of stops) {
    if (p.via) continue;
    const st = NET.st[p.loc], len = s.len || CAT[s.cat].len, prev = s.plan[i - 1], next = s.plan[i + 1], next2 = s.plan[i + 2];
    const end = i === s.plan.length - 1, nx = end && s.next ? SIM.svcById[s.next].plan : null;
    const side = q => { const L = NET.loc[q.loc]; if (L.type !== 'halt') return sideTo(p.loc, q.loc); const l = lineOfHalt(q.loc).find(l => l.a === p.loc || l.b === p.loc); return l ? (l.a === p.loc ? l.sa : l.sb) : null; };
    const ok = tr => {
      if (!tr.e.plat || tr.len < len + FIT) return false;
      const by = (q, q2) => !q || [q, q2].every(x => !x || distTo(tr.e.id, side(q) === 'E' ? 1 : -1, x.loc) < Infinity);
      return by(prev) && by(next, next2) && (!nx || by(nx[1], nx[2]));
    };
    const cands = st.tracks.filter(ok); if (!cands.length) continue;
    // through trains keep to the roads of their direction, and each kind of train to its group of roads
    const dir = prev && next && !p.rev ? (side(next) === 'E' ? 'E' : 'W') : null;
    const cost = tr => (tr.e.grp && !tr.e.grp.includes(s.cat) ? 4 : 0) + (dir && st.dirRoads && !st.dirRoads[dir].includes(tr.n) ? 3 : 0) + (dir && st.dirMain ? (tr.e.main ? ((dir === 'E') === (tr.y < st.y) ? (p.dep - p.t > 240 ? 7 : 0) : 14) : 1) : 0)
      + ((end || !prev) && tr.e.main && st.dirMain ? ((!prev ? side(next) === 'E' : side(prev) === 'W') === (tr.y < st.y) ? 8 : 14) : 0);
    const b = busy[p.loc] = busy[p.loc] || {}, from = p.t - (i ? 90 : st.dirMain ? 240 : 480); let until = nx && !(st.dirMain && loneLoop(st) && nx[0].dep - p.t > 780) ? nx[0].dep + 90 : end ? p.t + 330 : p.dep + 90;
    const clash = tr => (b[tr.n] || []).reduce((n, [x, y]) => n + Math.max(0, Math.min(y, until) - Math.max(x, from)), 0);
    const tr = cands.sort((x, y) => cost(x) * 60 + clash(x) - cost(y) * 60 - clash(y))[0];
    // a set does not wait long on a running line: it goes to the sidings and a new one is formed for the next train
    if (nx && st.dirMain && (tr.e.main || loneLoop(st)) && nx[0].dep - p.t > 780) { SIM.svcById[s.next].linkedFrom = null; s.next = null; until = p.t + 330; p.via = tr.n; (b[tr.n] = b[tr.n] || []).push([from, until]); continue; }
    p.via = tr.n; (b[tr.n] = b[tr.n] || []).push([from, until]);
    if (nx) nx[0].via = tr.n;
  }
}
// start a service at a later place on its way, at a given time
function cutStart(s, start, t0) {
  const i = s.plan.findIndex(p => p.loc === start), shift = t0 - s.plan[i].dep;
  s.plan = s.plan.slice(i); for (const p of s.plan) { p.t += shift; p.dep += shift; }
  Object.assign(s.plan[0], { stop: true, t: t0, dep: t0, rev: false });
  s.origin = 'st'; s.orig = s.orig || s.from; s.from = NET.loc[start].name; s.spawnT = t0 - 480;
  return s;
}
function cutIn(s, t0) {
  if (s.plan[0].dep >= t0) return true;
  if (s.cat === 'VAC') return false;
  const len = s.len || CAT[s.cat].len;
  const fits = id => NET.st[id] && NET.st[id].tracks.some(tr => !tr.e.depot && !tr.e.term && tr.len >= len + FIT && (s.cat === 'MERC' || tr.e.plat));
  const i = s.plan.findIndex((p, j) => j > 0 && j < s.plan.length - 1 && p.dep >= t0 && fits(p.loc));
  if (i < 0) return false;
  cutStart(s, s.plan[i].loc, s.plan[i].dep);
  return true;
}

</script>
