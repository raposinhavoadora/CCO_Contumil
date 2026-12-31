import re
i=s.index("  const IR = {"); j=s.index("  if (k === 'wk') { IR.PV(",i); s=s[:i]+s[i:j].replace("=> one('","=> sure('")+s[j:]
r("  // InterRegionais with a reversal, because","  // the services that were asked for always run: if there is no good path near the wanted time, a wider search, then the best there is\n  const sure = (line, num, cat, ways, times, stopFn, o, lo, hi, max) => {\n    for (const t of times) {\n      const s = mkSvc(num, cat, ways, t, stopFn, o), P0 = s.plan; let ok = false;\n      if (!touches(s)) { drop(s); continue; }\n      for (const [a, b, m] of [[lo, hi, max], [lo - 60, hi + 80, max + 30], [lo - 60, hi + 80, undefined]]) {\n        s.plan = P0.map(p => Object.assign({}, p)); // the search stays inside the shift\n        const lo1 = Math.max(a, Math.min(0, Math.ceil((A + 900 - P0[P0.length - 1].t) / 60))), hi1 = Math.min(b, Math.max(0, Math.floor((Z - 1800 - P0[0].dep) / 60)));\n        if (pathIn(s, lo1, hi1, { max: m })) { ok = true; break; }\n      }\n      if (ok && touches(s)) add(line, s); else drop(s);\n    }\n  };\n  // InterRegionais with a reversal, because")
# plan building separated from adding the train, so that trains can be extended
r("""function mkSvc(num, cat, ways, t0, stopFn, o) {
  o = o || {}; const c = CAT[cat],""","""function mkSvc(num, cat, ways, t0, stopFn, o) { return addSvc(num, cat, mkPlan(cat, ways, t0, stopFn), o || {}); }
function mkPlan(cat, ways, t0, stopFn) {
  const c = CAT[cat],""")
r("""    prevStop = stop;
  });
  return addSvc(num, cat, plan, o);
}""","""    prevStop = stop;
  });
  return plan;
}
"""+open('south_fn.js').read())
r("const svc = { id: String(num), num: String(num), cat,","const svc = { id: String(num), num: String(o.num || num), cat,")
r("const MARGIN = { URB: 1.1,","const MARGIN = { FTG: 1.08, IC: 1.12, NOT: 1.18, URB: 1.1,")
# CP trains that are carried further: their paths are booked after the fixed ones
r("  for (const s of SIM.svc) if (!douroIR.includes(s)) occupy(s);","""  const ends = (s, a, b) => s.plan[0].loc === a && s.plan[s.plan.length - 1].loc === b;
  const evora = SIM.svc.filter(s => s.cat === 'IC' && (ends(s, 'ORI', 'EVO') || ends(s, 'EVO', 'ORI')));
  const oeste = SIM.svc.filter(s => ends(s, 'CDR', 'TVD') || ends(s, 'TVD', 'CDR'));
  for (const s of SIM.svc) if (!douroIR.includes(s) && !evora.includes(s) && !oeste.includes(s)) occupy(s);
  for (const s of evora) { if (s.plan[0].loc === 'ORI') extendEnd(s, ['EVO', 'ELV'], none, 'Intercidades Lisboa → Évora → Elvas'); else extendStart(s, ['ELV', 'EVO'], none, 'Intercidades Elvas → Évora → Lisboa'); s.line = 'Lisboa – Elvas'; occupy(s); }
  // Torres Vedras – Meleças is served by buses during the works on the Linha do Oeste: here the trains run through
  for (const s of oeste) { const ir = s.cat === 'IR' ? only('MLV', 'MAF', 'MLC') : all; if (s.plan[0].loc === 'CDR') extendEnd(s, ['TVD', 'MLC'], ir, `${CAT[s.cat].label} Caldas da Rainha → Mira Sintra-Meleças`); else extendStart(s, ['MLC', 'TVD'], ir, `${CAT[s.cat].label} Mira Sintra-Meleças → Caldas da Rainha`); occupy(s); }""")
r("  // Gaia ⇄ Barcelos, urbano, all stops, every hour",open('south_tt.js').read()+"  // Gaia ⇄ Barcelos, urbano, all stops, every hour")
# freight
i=s.index("  const goods = {"); j=s.index("  }[k];",i)+len("  }[k];")
s=s[:i]+open('goods.js').read()+s[j:]
# trains added where there is room, after everything else has its path
r("\n  // trains that left before the shift are already on their way",open('more_tt.js').read()+"\n  // trains that left before the shift are already on their way")
s=s.replace("one('Mercadorias', n, 'MERC', ways, [t], none, { len, op, title: `${op}: ${load}` }, -40, 60, 80);","one('Mercadorias', n, 'MERC', ways, [t], none, { len, op, title: `${op}: ${load}` }, -45, 75, 90);")

r("if (!touches(s) || !pathIn(s, lo, hi, { max })) { drop(s); return false; }","if (!touches(s) || !pathIn(s, lo, hi, { max })) { if (touches(s)) (SIM.dropped = SIM.dropped || []).push(`${s.num} ${s.plan[0].loc}>${s.plan[s.plan.length - 1].loc} wait ${Math.round((s.pathWait || 0) / 60)} crowd ${Math.round(crowd(s.plan))}`); drop(s); return false; }") # DROPPED

r("    const cost = tr => (tr.e.grp && !tr.e.grp.includes(s.cat) ? 4 : 0)","    const nxS = end ? null : nextSt(s.plan, i, 1);\n    const cost = tr => (nxS && !p.rev && !leadsPair(s, tr.e, side(next) === 'E' ? 1 : -1, nxS) ? 8 : 0) + (tr.e.grp && !tr.e.grp.includes(s.cat) ? 4 : 0)")
