
'use strict';
// ─────────────────────────────────────────────────────────────────────────────
// NETWORK MODEL
// nodes   : track joints, points (3 legs), buffers, boundaries
// edges   : track circuits (CDV). len in metres, v = line speed km/h
// signals : at the end of an edge, facing trains travelling along it toward node n
// Left-hand running (Portugal): on double track the upper track carries trains
// travelling away from Porto (rightwards on the diagram).
// ─────────────────────────────────────────────────────────────────────────────
const DX = 12, CX = 14;
const NET = { nodes: [], edges: [], signals: [], st: {}, halts: [], loc: {}, bounds: {}, points: [], lines: [], trks: [] };

function mkNode(x, y, km, o) {
  const n = Object.assign({ id: NET.nodes.length, x, y, km, edges: [], type: 'joint' }, o || {});
  NET.nodes.push(n); return n;
}
function mkEdge(a, b, len, o) {
  const e = Object.assign({ id: NET.edges.length, a: a.id, b: b.id, len: Math.max(25, Math.round(len)), v: 80,
    pts: null, occ: new Set(), lock: null, st: null, plat: null, halts: [], sigA: -1, sigB: -1, fail: 0 }, o || {});
  a.edges.push(e.id); b.edges.push(e.id); NET.edges.push(e); return e;
}
function mkSig(e, n, kind, name, desk) {
  const s = { id: NET.signals.length, e: e.id, n: n.id, kind, name, desk, aspect: 0, route: null, fleet: false };
  NET.signals.push(s);
  if (n.id === e.a) e.sigA = s.id; else e.sigB = s.id;
  return s;
}

// ── stations ────────────────────────────────────────────────────────────────
function fan(st, s, xEdge, list) {
  const end = s < 0 ? 'W' : 'E';
  const leadY = st.tracks[list[0]].y;
  let prev = st.tracks[list[0]][end];
  for (let k = 1; k < list.length; k++) {
    const p = mkNode(xEdge + s * k * DX, leadY, st.km);
    mkEdge(p, prev, 40, { v: st.vt, st: st.id });
    mkEdge(p, st.tracks[list[k]][end], 60, { v: 40, st: st.id, div: true });
    prev = p;
  }
  return { node: prev, w: list.length - 1 };
}
function buildConn(st, s, xEdge, c) {
  const off = c.off || 0;
  if (c.t === 'S') {
    const F = fan(st, s, xEdge, c.tr);
    const P = mkNode(xEdge + s * (F.w + 2 + Math.abs(off) / 24) * DX, F.node.y + off, st.km);
    mkEdge(F.node, P, 50, { v: st.vt, st: st.id });
    return { t: 'S', node: P };
  }
  const T = fan(st, s, xEdge, c.top), B = fan(st, s, xEdge, c.bot);
  const xc = xEdge + s * (Math.max(T.w, B.w) + 1.5 + Math.abs(off) / 24) * DX;
  const yT = T.node.y + off, yB = B.node.y + off, km = st.km, o = { v: st.vt, st: st.id };
  const c2T = mkNode(xc, yT, km), c2B = mkNode(xc + s * CX, yB, km);
  const c1B = mkNode(xc + s * 2 * CX, yB, km), c1T = mkNode(xc + s * 3 * CX, yT, km);
  const PT = mkNode(xc + s * 4.4 * CX, yT, km), PB = mkNode(xc + s * 4.4 * CX, yB, km);
  mkEdge(T.node, c2T, 40, o); mkEdge(c2T, c1T, 60, o); mkEdge(c1T, PT, 40, o);
  mkEdge(B.node, c2B, 40, o); mkEdge(c2B, c1B, 40, o); mkEdge(c1B, PB, 40, o);
  mkEdge(c2T, c2B, 60, { v: 60, st: st.id, div: true });
  mkEdge(c1T, c1B, 60, { v: 60, st: st.id, div: true });
  return { t: 'D', top: PT, bot: PB };
}
function station(sp) {
  const st = Object.assign({ tracks: [], ports: { W: [], E: [] }, vt: 100, w: 150 }, sp);
  NET.st[st.id] = st;
  NET.loc[st.id] = { id: st.id, name: st.name, km: st.km, type: 'st' };
  const xw = st.x - st.w / 2, xe = st.x + st.w / 2;
  st.x1 = xw; st.x2 = xe;
  st.tr.forEach((t, i) => {
    const y = st.y + t.dy;
    const W = mkNode(xw, y, st.km), E = mkNode(xe, y, st.km);
    const e = mkEdge(W, E, t.len, { v: t.v || (t.main ? st.vt : 60), st: st.id, plat: t.p || null, tname: t.n || String(i + 1), stTrack: true,
      main: !!t.main, term: !!t.term, depot: !!t.depot, grp: t.grp || null });
    st.tracks.push({ W, E, e, y, i, len: t.len, p: t.p || null, n: t.n || String(i + 1) });
  });
  st.half = Math.max(...st.tr.map(t => t.len)) / 2 + 150;
  st.term = st.tr.some(t => t.term); st.pax = st.tr.some(t => t.p);
  st.oneRoad = !!st.onePlat || st.tr.filter(t => !t.term && !t.depot).length === 1; // cannot be a crossing point
  st.y1 = Math.min(...st.tracks.map(t => t.y)); st.y2 = Math.max(...st.tracks.map(t => t.y));
  for (const side of ['W', 'E']) {
    const s = side === 'W' ? -1 : 1, xEdge = side === 'W' ? xw : xe;
    for (const c of (st[side] || [])) st.ports[side].push(buildConn(st, s, xEdge, c));
    // a road end that gets points from two sides: move the points 20 m out, clear of a train standing at the platform
    st.tracks.forEach(t => {
      const end = t[side]; if (end.edges.length !== 3) return;
      const q = mkNode(end.x + s * 5, end.y, st.km);
      for (const id of end.edges.filter(id => id !== t.e.id)) {
        const e = NET.edges[id]; if (e.a === end.id) e.a = q.id; else e.b = q.id; q.edges.push(id);
      }
      end.edges = [t.e.id];
      q.forceC = mkEdge(end, q, 20, { v: st.vt, st: st.id }).id; // the road side is the common leg of this point
    });
    st.tracks.forEach(t => {
      const end = t[side];
      if (end.edges.length === 1) end.type = 'buffer';
      else mkSig(t.e, end, 'main', `${st.short} S${t.n}${side === 'E' ? '▸' : '◂'}`, st.desk);
    });
  }
  return st;
}

// ── plain line ──────────────────────────────────────────────────────────────
function polyAt(path, cum, d) {
  for (let i = 1; i < path.length; i++) {
    if (d <= cum[i] || i === path.length - 1) {
      const f = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
      return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * f, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * f];
    }
  }
}
function track(nA, nB, via, kmA, kmB, L, cuts, o) {
  const path = [[nA.x, nA.y], ...via, [nB.x, nB.y]];
  const cum = [0];
  for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const tot = cum[cum.length - 1];
  const fr = [0, ...cuts, 1];
  const nodes = fr.map((f, i) => {
    if (i === 0) return nA; if (i === fr.length - 1) return nB;
    const p = polyAt(path, cum, f * tot); return mkNode(p[0], p[1], kmA + (kmB - kmA) * f);
  });
  const edges = [];
  for (let i = 0; i < fr.length - 1; i++) {
    const pts = [[nodes[i].x, nodes[i].y]];
    for (let k = 1; k < path.length - 1; k++) { const f = cum[k] / tot; if (f > fr[i] && f < fr[i + 1]) pts.push(path[k]); }
    pts.push([nodes[i + 1].x, nodes[i + 1].y]);
    edges.push(mkEdge(nodes[i], nodes[i + 1], L * (fr[i + 1] - fr[i]), { v: o.v, pts: pts.length > 2 ? pts : null, line: o.line, under: !!o.under, tunnel: !!o.tunnel, lav: !!o.lav, ab: o.ab }));
  }
  return { nodes, edges, fr, path, cum, tot };
}
function addHalts(trks, halts, kmA, kmB, L) {
  const out = [];
  for (const h of halts || []) {
    const f = (h.km - kmA) / (kmB - kmA);
    const hid = 'h_' + h.n.replace(/\W/g, ''), old = NET.loc[hid];
    const rec = old ? old.rec : { id: hid, name: h.n, km: h.km, marks: [], x: 0, y: 0, y2: 0 };
    trks.forEach((T, ti) => {
      for (let i = 0; i < T.fr.length - 1; i++) if (f >= T.fr[i] && f < T.fr[i + 1]) {
        // keep the stop marker clear of circuit joints so a stopping train never straddles it
        const e = T.edges[i]; rec.marks.push({ e: e.id, off: Math.min(Math.max((f - T.fr[i]) * L, Math.min(90, e.len * 0.4)), e.len - Math.min(90, e.len * 0.4)) }); e.halts.push(rec.id);
        const p = polyAt(T.path, T.cum, f * T.tot); if (ti === 0 && !old) { rec.x = p[0]; rec.y = p[1]; } rec.y2 = Math.max(rec.y2 || p[1], p[1]);
      }
    });
    if (!old) { NET.halts.push(rec); NET.loc[rec.id] = { id: rec.id, name: h.n, km: h.km, type: 'halt', rec }; }
    out.push({ id: rec.id, km: h.km });
  }
  return out;
}
// every line between two places, with its chainage and halts: the timetable builds its running times from these
function recLine(a, b, kmA, kmB, halts, o) { NET.lines.push({ a, b, kmA, kmB, halts: halts || [], v: o.v || 100, sa: o.sa || 'E', sb: o.sb || 'W' }); }
let autoN = 100;
function lineLen(A, B, o) { return o.len || Math.max(500, Math.abs((o.kmB ?? B.km) - (o.kmA ?? A.km)) * 1000 - A.half - B.half); }
// the inner points of a centre line moved h px to its left (T) and right (B)
function offsetVia(c, h) {
  const T = [], B = [], dir = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  for (let i = 1; i < c.length - 1; i++) {
    const a = dir(c[i - 1], c[i]), b = dir(c[i], c[i + 1]), n = [a[1] + b[1], -a[0] - b[0]], l = Math.hypot(n[0], n[1]) || 1, u = [n[0] / l, n[1] / l];
    const m = h / Math.max(0.5, u[0] * a[1] - u[1] * a[0]);
    T.push([c[i][0] + u[0] * m, c[i][1] + u[1] * m]); B.push([c[i][0] - u[0] * m, c[i][1] - u[1] * m]);
  }
  return { T, B };
}
// double line: A (west/E port index ia) → B (W port index ib)
function dline(A, ia, B, ib, o) {
  o = Object.assign({}, o, { ab: [A.id, B.id] });
  if (!A.ports.E[ia] || !B.ports.W[ib] || !A.ports.E[ia].top || !B.ports.W[ib].top) throw new Error('double line ' + A.id + '-' + B.id);
  const pA = A.ports.E[ia], pB = B.ports.W[ib], L = lineLen(A, B, o), kA = o.kmA ?? A.km, kB = o.kmB ?? B.km;
  const nb = Math.max(1, Math.round(L / (o.blk || 2800)));
  const cuts = []; for (let i = 1; i < nb; i++) cuts.push(i / nb);
  // keep bend points strictly between the two throats, so the drawn line never doubles back on itself
  const xa = pA.top.x + 25, xb = pB.top.x - 25;
  const via = (o.via || []).map(p => [Math.min(xb, Math.max(xa, p[0])), p[1]]);
  // o.viaT / o.viaB: explicit bends for each track; otherwise the bends keep the two tracks 16 px apart on slopes and verticals too
  const off = via.length ? offsetVia([[pA.top.x, (pA.top.y + pA.bot.y) / 2], ...via, [pB.top.x, (pB.top.y + pB.bot.y) / 2]], 8) : { T: [], B: [] };
  const T = track(pA.top, pB.top, o.viaT || off.T, kA, kB, L, cuts, o);
  const Bt = track(pA.bot, pB.bot, o.viaB || off.B, kA, kB, L, cuts, o);
  // left-hand running: the upper track carries trains rightwards. With o.ban (via banalizada) both tracks are
  // signalled in both directions and either may be used either way; otherwise each is signalled one way only
  const mkT = (X, up, pr) => { const k = { id: NET.trks.length, a: A.id, b: B.id, edges: X.edges.map(e => e.id), pref: pr, dir: pr, ban: !!o.ban, v: o.v || 100, kind: o.kind || null, grp: o.grp || null, up }; NET.trks.push(k); X.edges.forEach(e => { e.trk = k.id; e.dbl = true; if (!o.ban) e.oneway = pr; }); return k; };
  const kT = mkT(T, true, 1), kB2 = mkT(Bt, false, -1); kT.pair = kB2.id; kB2.pair = kT.id;
  const sg = (k, e, n, kind, nm, desk, d) => { const s = mkSig(e, n, kind, nm, desk); s.trk = k.id; s.d = d; return s.id; };
  for (let i = 1; i < nb; i++) {
    sg(kT, T.edges[i - 1], T.nodes[i], 'auto', 'S' + autoN, A.desk, 1);
    if (o.ban) sg(kT, T.edges[i], T.nodes[i], 'auto', 'S' + autoN + 'c', A.desk, -1);
    autoN++;
    sg(kB2, Bt.edges[i], Bt.nodes[i], 'auto', 'S' + autoN, A.desk, -1);
    if (o.ban) sg(kB2, Bt.edges[i - 1], Bt.nodes[i], 'auto', 'S' + autoN + 'c', A.desk, 1);
    autoN++;
  }
  const nn = o.sn || '';
  kT.homeB = sg(kT, T.edges[T.edges.length - 1], pB.top, 'main', `${B.short} E1${nn}▸`, B.desk, 1);
  kB2.homeA = sg(kB2, Bt.edges[0], pA.bot, 'main', `${A.short} E2${nn}◂`, A.desk, -1);
  if (o.ban) {
    kT.homeA = sg(kT, T.edges[0], pA.top, 'main', `${A.short} E1${nn}◂`, A.desk, -1);
    kB2.homeB = sg(kB2, Bt.edges[Bt.edges.length - 1], pB.bot, 'main', `${B.short} E2${nn}▸`, B.desk, 1);
  }
  recLine(A.id, B.id, kA, kB, addHalts([T, Bt], o.halts, kA, kB, L), o);
}
// double line leaving A and B from the same side and turning through 180° (A above B); xt = x of the outer bend.
// West side: the outer track carries trains toward A, the inner one toward B. East side (o.side 'E'): the reverse.
function uline(A, pa, B, pb, o) {
  o = Object.assign({}, o, { ab: [A.id, B.id] });
  const L = lineLen(A, B, o), kA = o.kmA ?? A.km, kB = o.kmB ?? B.km;
  const nb = Math.max(1, Math.round(L / (o.blk || 2800))), cuts = [];
  for (let i = 1; i < nb; i++) cuts.push(i / nb);
  if (o.side === 'E') {
    const Out = track(pa.top, pb.bot, [[o.xt, pa.top.y], [o.xt, pb.bot.y]], kA, kB, L, cuts, o);
    const In = track(pa.bot, pb.top, [[o.xt - 16, pa.bot.y], [o.xt - 16, pb.top.y]], kA, kB, L, cuts, o);
    Out.edges.forEach(e => { e.oneway = 1; e.dbl = true; }); In.edges.forEach(e => { e.oneway = -1; e.dbl = true; });
    for (let i = 1; i < nb; i++) {
      mkSig(Out.edges[i - 1], Out.nodes[i], 'auto', 'B' + (autoN++), A.desk);
      mkSig(In.edges[i], In.nodes[i], 'auto', 'B' + (autoN++), A.desk);
    }
    mkSig(Out.edges[Out.edges.length - 1], pb.bot, 'main', `${B.short} E1▸`, B.desk);
    mkSig(In.edges[0], pa.bot, 'main', `${A.short} E2▸`, A.desk);
    recLine(A.id, B.id, kA, kB, addHalts([Out, In], o.halts, kA, kB, L), o);
    return;
  }
  const Out = track(pa.top, pb.bot, [[o.xt, pa.top.y], [o.xt, pb.bot.y]], kA, kB, L, cuts, o);
  const In = track(pa.bot, pb.top, [[o.xt + 16, pa.bot.y], [o.xt + 16, pb.top.y]], kA, kB, L, cuts, o);
  In.edges.forEach(e => { e.oneway = 1; e.dbl = true; }); Out.edges.forEach(e => { e.oneway = -1; e.dbl = true; });
  for (let i = 1; i < nb; i++) {
    mkSig(In.edges[i - 1], In.nodes[i], 'auto', 'B' + (autoN++), A.desk);
    mkSig(Out.edges[i], Out.nodes[i], 'auto', 'B' + (autoN++), A.desk);
  }
  mkSig(In.edges[In.edges.length - 1], pb.top, 'main', `${B.short} E1◂`, B.desk);
  mkSig(Out.edges[0], pa.top, 'main', `${A.short} E2◂`, A.desk);
  recLine(A.id, B.id, kA, kB, addHalts([In, Out], o.halts, kA, kB, L), o);
}
// single line between two S ports
function sline(A, pa, B, pb, o) {
  o = Object.assign({}, o, { ab: [A.id, B.id] });
  if (!pa || !pb || !pa.node || !pb.node) throw new Error('single line ' + A.id + '-' + B.id);
  const nA = pa.node, nB = pb.node, L = lineLen(A, B, o);
  const n = Math.max(1, Math.ceil(L / 3200)), cuts = [];
  for (let i = 1; i < n; i++) cuts.push(i / n);
  const T = track(nA, nB, o.via || [], o.kmA ?? A.km, o.kmB ?? B.km, L, cuts, o);
  mkSig(T.edges[T.edges.length - 1], nB, 'main', `${B.short} E${o.hb || 1}${nB.x > T.nodes[T.nodes.length - 2].x ? '▸' : '◂'}`, B.desk);
  mkSig(T.edges[0], nA, 'main', `${A.short} E${o.ha || 2}${nA.x > T.nodes[1].x ? '▸' : '◂'}`, A.desk);
  o.sa = nA.x > A.x ? 'E' : 'W'; o.sb = nB.x > B.x ? 'E' : 'W';
  recLine(A.id, B.id, o.kmA ?? A.km, o.kmB ?? B.km, addHalts([T], o.halts, o.kmA ?? A.km, o.kmB ?? B.km, L), o);
}
// boundary (fronteira da área de comando)
function boundary(name, label, port, kind, side, via, far, A) {
  const mk = (p, dy) => { const n = mkNode(far[0], far[1] + dy, A.km + (side === 'E' ? 3 : -3), { type: 'boundary', bname: name }); return n; };
  const b = { name, label, x: far[0], y: far[1], side };
  recLine(A.id, name, A.km, A.km + (side === 'E' ? 3 : -3), [], { v: 100, sa: side });
  if (kind === 'S') {
    const fn = mk(port.node, 0);
    const T = track(port.node, fn, via, A.km, A.km + (side === 'E' ? 3 : -3), 3000, [], { v: 100 });
    mkSig(T.edges[0], port.node, 'main', `${A.short} E${side === 'E' ? '2◂' : '1▸'}`, A.desk);
    b.inE = T.edges[0].id; b.inFar = fn.id; b.outFar = [fn.id];
  } else {
    // west side: arrivals on top track, departures on bottom; east side the reverse
    const ft = mk(port.top, -8), fb = mk(port.bot, 8);
    const T = track(ft, port.top, via.map(p => [p[0], p[1] - 8]), A.km - 3, A.km, 3000, [], { v: 100 });
    const Bt = track(fb, port.bot, via.map(p => [p[0], p[1] + 8]), A.km - 3, A.km, 3000, [], { v: 100 });
    T.edges[0].oneway = side === 'W' ? 1 : -1; Bt.edges[0].oneway = side === 'W' ? -1 : 1; T.edges[0].dbl = Bt.edges[0].dbl = true;
    if (side === 'W') {
      mkSig(T.edges[0], port.top, 'main', `${A.short} E3▸`, A.desk);
      b.inE = T.edges[0].id; b.inFar = ft.id; b.outFar = [fb.id];
    } else {
      mkSig(Bt.edges[0], port.bot, 'main', `${A.short} E3◂`, A.desk);
      b.inE = Bt.edges[0].id; b.inFar = fb.id; b.outFar = [ft.id];
    }
  }
  NET.bounds[name] = b; NET.loc[name] = { id: name, name: label, km: A.km + (side === 'E' ? 3 : -3), type: 'bound' };
  return b;
}

// ── geometry helpers ────────────────────────────────────────────────────────
function dirFrom(n, e) {
  let p;
  if (e.pts) p = e.a === n.id ? e.pts[1] : e.pts[e.pts.length - 2];
  else { const o = NET.nodes[e.a === n.id ? e.b : e.a]; p = [o.x, o.y]; }
  const dx = p[0] - n.x, dy = p[1] - n.y, l = Math.hypot(dx, dy) || 1;
  return [dx / l, dy / l];
}
function finalizePoints() {
  for (const n of NET.nodes) {
    if (n.edges.length > 3) console.error('node with >3 edges', n);
    if (n.edges.length !== 3) continue;
    const es = n.edges.map(id => NET.edges[id]), vs = es.map(e => dirFrom(n, e));
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
    let ci = 0, best = 9;
    for (let i = 0; i < 3; i++) { const s = vs.reduce((acc, v, j) => j === i ? acc : acc + dot(vs[i], v), 0); if (s < best) { best = s; ci = i; } }
    if (n.forceC != null) ci = n.edges.indexOf(n.forceC);
    const o = [0, 1, 2].filter(i => i !== ci);
    const ni = dot(vs[ci], vs[o[0]]) < dot(vs[ci], vs[o[1]]) ? o[0] : o[1], ri = o[0] === ni ? o[1] : o[0];
    Object.assign(n, { type: 'point', c: es[ci].id, nrm: es[ni].id, rev: es[ri].id, pos: 'N', moving: 0, fail: 0, pname: '' });
    NET.points.push(n);
  }
  // number points per station (AG = agulha)
  const cnt = {};
  for (const p of NET.points) {
    const e = NET.edges[p.c]; const sid = e.st || NET.edges[p.nrm].st || '?';
    cnt[sid] = (cnt[sid] || 0) + 1; p.st = sid; p.pname = `${NET.st[sid] ? NET.st[sid].short : ''} AG${cnt[sid]}`;
  }
}

// flat crossings (atravessamentos): in a station marked flatX, two throat circuits whose drawn
// segments cross are the same piece of ground — a route over one is refused while the other is
// reserved or occupied (see canSet)
function flatCrossings() {
  const segs = st => NET.edges.filter(e => e.st === st.id && !e.stTrack);
  const X = (p, q, r, s) => {
    const d = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]); if (Math.abs(d) < 1e-9) return false;
    const t = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / d, u = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / d;
    return t > 0.02 && t < 0.98 && u > 0.02 && u < 0.98;
  };
  let n = 0;
  for (const st of Object.values(NET.st)) {
    if (!st.flatX) continue;
    const es = segs(st);
    for (let i = 0; i < es.length; i++) for (let j = i + 1; j < es.length; j++) {
      const a = es[i], b = es[j];
      if (a.a === b.a || a.a === b.b || a.b === b.a || a.b === b.b) continue;
      const pa = [N0(a.a), N0(a.b)], pb = [N0(b.a), N0(b.b)];
      if (X(pa[0], pa[1], pb[0], pb[1])) { (a.xing = a.xing || []).push(b.id); (b.xing = b.xing || []).push(a.id); n++; }
    }
  }
  return n;
}
const N0 = id => [NET.nodes[id].x, NET.nodes[id].y];

