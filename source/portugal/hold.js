// ── resguardo: on ordinary double track a slower train waits in a loop for a faster one to pass ──
const loopsAt = Y => { const st = NET.st[Y]; return st ? (st._loops || (st._loops = st.tracks.filter(tr => !tr.e.main && !tr.e.term && !tr.e.depot))) : []; };
const hasLoop = (t, Y, plat) => loopsAt(Y).some(tr => tr.len >= t.len + FIT && (!plat || tr.e.plat));
function etaAt(x, i) { const nowLate = x.plan[x.pi] ? SIM.t - x.plan[x.pi].t : 0; return x.plan[i].t + Math.max(0, x.state === 'dwell' ? SIM.t - x.plan[x.pi].dep : Math.max(x.delay > 60 ? x.delay : 0, nowLate)); }
const PAIRS = new Map();
function pairOf(a, b) { const k = a + '|' + b; if (!PAIRS.has(k)) PAIRS.set(k, NET.trks.find(T => T.kind && (T.a === a && T.b === b || T.a === b && T.b === a)) || null); return PAIRS.get(k); }
// the faster train that would catch t up between Y and the next station with a loop for it, if t went on from Y at time `go`
function overtaker(t, Y, go) {
  const i = t.plan.findIndex((p, k) => k >= t.pi && p.loc === Y); if (i < 0 || t.plan[i].rev) return null;
  let z = -1, L = -1;
  for (let k = i + 1; k < t.plan.length; k++) { const l = t.plan[k].loc; if (NET.loc[l].type !== 'st') continue; if (z < 0) z = k; L = k; if (t.plan[k].rev || hasLoop(t, l, t.plan[k].stop && !goods(t))) break; }
  if (z < 0) return null;
  const Z = t.plan[z].loc, rank = SPEEDY[t.cat] ?? 3, runT = t.plan[L].t - t.plan[i].dep; let best = null, be = Infinity;
  for (const x of SIM.trains) {
    if (x === t || !x.plan || x.severe || x.fault > 0 || x.rescued || (x.state !== 'run' && x.state !== 'dwell') || (SPEEDY[x.cat] ?? 3) >= rank) continue;
    if (t.svc.real && x.svc.real && (t.delay || 0) < 150 && (x.delay || 0) < 150) continue; // two punctual CP trains: their timetable already keeps them apart
    const j = x.plan.findIndex((p, k) => k >= x.pi && p.loc === Y); if (j < 0 || x.plan[j].rev) continue;
    if (x.state === 'dwell' && j === x.pi) { if (x.plan[j].dep - SIM.t > 420) continue; }
    let q = j + 1; while (x.plan[q] && NET.loc[x.plan[q].loc].type === 'halt') q++;
    if (!x.plan[q] || x.plan[q].loc !== Z) continue;
    const e = etaAt(x, j) + (x.plan[j].dep - x.plan[j].t); if (e > go + (goods(t) ? 960 : 360) || e >= be) continue;
    if (pairOf(Y, Z) && trainLineKind(t, pairOf(Y, Z)) !== trainLineKind(x, pairOf(Y, Z))) continue; // on four tracks the two run side by side
    let jl = -1, il = -1; for (let k = L; k > i; k--) { const m = x.plan.findIndex((p, n) => n > j && p.loc === t.plan[k].loc); if (m >= 0) { jl = m; il = k; break; } }
    if (jl < 0) continue;
    const xL = e + (x.plan[jl].t - x.plan[j].dep), tL = go + (il === L ? runT : t.plan[il].t - t.plan[i].dep) + (t.plan[i].stop ? 0 : 40);
    if (xL < tL + 60) { best = x; be = e; }
  }
  return best;
}
const stillBehind = (x, Y) => SIM.trains.includes(x) && !x.severe && x.plan.some((p, k) => k >= x.pi && p.loc === Y) && !(E(x.path[x.path.length - 1].e).ab && x.plan[x.pi - 1] && x.plan[x.pi - 1].loc === Y);
