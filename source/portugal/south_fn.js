// keep a train standing at place i of its plan until `until`, moving the rest of its times with it
function holdAt(s, i, until) { const d = until - s.plan[i].dep; if (d <= 0) return; s.plan[i].dep += d; for (let j = i + 1; j < s.plan.length; j++) { s.plan[j].t += d; s.plan[j].dep += d; } }
// carry a CP train on beyond its published end, or start it before its published beginning, fitting the added part
// between the trains already on the single track
function extendEnd(s, ways, stopFn, title) {
  const last = s.plan[s.plan.length - 1], c = CAT[s.cat], tail = mkPlan(s.cat, ways, Math.ceil((last.t + c.dwell + 15) / 60) * 60, stopFn), r = tryPath(tail, 0, 60);
  last.dep = r.P[0].dep; last.stop = true; s.plan.push(...r.P.slice(1)); s.to = NET.loc[s.plan[s.plan.length - 1].loc].name; s.pathWait = r.wait; if (title) s.title = title;
}
function extendStart(s, ways, stopFn, title) {
  const first = s.plan[0], head = mkPlan(s.cat, ways, 0, stopFn), run = head[head.length - 1].t; let best = null;
  for (let m = 0; m <= 60; m++) { const r = tryPath(head, first.dep - 60 - run - m * 60, 60), a = r.P[r.P.length - 1].t; if (a > first.dep - 30) continue; const cost = r.wait + m * 10; if (!best || cost < best.cost) best = { cost, P: r.P, wait: r.wait }; }
  if (!best) return;
  first.t = best.P[best.P.length - 1].t; s.plan.unshift(...best.P.slice(0, -1)); s.plan[0].t = s.plan[0].dep; s.from = NET.loc[s.plan[0].loc].name; s.spawnT = s.plan[0].dep - 480; s.pathWait = best.wait; if (title) s.title = title;
}
