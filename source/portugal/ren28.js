
'use strict';
// ─────────────────────────────────────────────────────────────────────────────
// RENDER — mimic panel (quadro sinóptico) on canvas, minimap, hit testing
// ─────────────────────────────────────────────────────────────────────────────
const COL = {
  idle: '#4f6072', idleSt: '#6d7f92', route: '#2fdc6a', occ: '#ff4848', fail: '#ff9a1f', cancel: '#9ff0bd',
  red: '#ff3b3b', yel: '#ffd23a', grn: '#2fdc6a', sigOff: '#26313d', text: '#c9d4df', dim: '#6f8296', faint: '#45566a',
  ip: '#3fb0c9', plat: '#9fb0c2', urb: '#3fd08a', reg: '#5aa9ff', ir: '#8fa8ff', ld: '#c79bff', ap: '#ff7ad1', int: '#ffd23a',
  crz: '#2cc7b8', vg: '#ff9f80', esp: '#b8e07a', merc: '#d7955a', vac: '#9aa5b1', soc: '#f4f7fa', shunt: '#7fd8ec',
  idleBi: '#4a6496', idleBiSt: '#6782b8', idleMet: '#7a6650', idleMetSt: '#97805f', dark: '#46556a', river: '#1d4f7a',
};
const VIEW = { x: 6000, y: 640, z: 0.5, W: 800, H: 600, dpr: 1, k: 1 };
const UI = { entry: null, hoverExit: null, selTrain: null, blink: false, mouse: null };

const w2s = (x, y) => [(x - VIEW.x) * VIEW.z + VIEW.W / 2, (y - VIEW.y) * VIEW.z + VIEW.H / 2];
const s2w = (x, y) => [(x - VIEW.W / 2) / VIEW.z + VIEW.x, (y - VIEW.H / 2) / VIEW.z + VIEW.y];

function edgePts(e) { return e.pts || [[N(e.a).x, N(e.a).y], [N(e.b).x, N(e.b).y]]; }
function polyLen(p) { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; }
// point at fraction f (0 = node a, 1 = node b) along the drawn polyline
function edgeAt(e, f) {
  const p = edgePts(e), L = polyLen(p); let d = Math.max(0, Math.min(1, f)) * L;
  for (let i = 1; i < p.length; i++) {
    const s = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (d <= s || i === p.length - 1) { const k = s ? d / s : 0; return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k, p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]]; }
    d -= s;
  }
}
function edgeSlice(e, f0, f1) {
  const p = edgePts(e), L = polyLen(p), out = [edgeAt(e, f0).slice(0, 2)];
  let acc = 0;
  for (let i = 1; i < p.length - 1; i++) { acc += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); const f = acc / L; if (f > Math.min(f0, f1) && f < Math.max(f0, f1)) out.push(p[i]); }
  if (f0 > f1) { const mid = out.slice(1).reverse(); out.length = 1; out.push(...mid); }
  out.push(edgeAt(e, f1).slice(0, 2));
  return out;
}
// signal glyph position: just in rear of its node, on the driver's left
function sigPos(s) {
  if (s._p) return s._p;
  const n = N(s.n), e = E(s.e), u = dirFrom(n, e); // u points back along the approach
  const tx = -u[0], ty = -u[1];
  const lx = ty, ly = -tx; // left of travel on screen (y down)
  s._p = { x: n.x + u[0] * 6, y: n.y + u[1] * 6, lx, ly, tx, ty };
  return s._p;
}
function trainLine(t) {
  // world polyline from tail to head
  const out = []; let covered = trainCovered(t), tailOff = covered - t.len;
  t.path.forEach((p, i) => {
    const e = E(p.e);
    const o0 = i === 0 ? Math.max(0, tailOff) : 0, o1 = i === t.path.length - 1 ? t.headOff : e.len;
    const fa = o => p.d > 0 ? o / e.len : 1 - o / e.len;
    const seg = edgeSlice(e, fa(o0), fa(o1));
    out.push(...(out.length ? seg.slice(1) : seg));
  });
  return out;
}
function headInfo(t) {
  const h = t.path[t.path.length - 1], e = E(h.e);
  const f = h.d > 0 ? t.headOff / e.len : 1 - t.headOff / e.len;
  const p = edgeAt(e, f); const dx = p[2] * h.d, dy = p[3] * h.d, l = Math.hypot(dx, dy) || 1;
  return { x: p[0], y: p[1], dx: dx / l, dy: dy / l };
}

let cv, cx, mini, mx, miniBase = null, STBYSIZE = [];
function initRender() {
  STBYSIZE = Object.values(NET.st).sort((a, b) => b.tracks.length - a.tracks.length || b.w - a.w);
  cv = document.getElementById('cv'); cx = cv.getContext('2d');
  mini = document.getElementById('mini'); mx = mini.getContext('2d');
  // world bounds
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const n of NET.nodes) { x0 = Math.min(x0, n.x); y0 = Math.min(y0, n.y); x1 = Math.max(x1, n.x); y1 = Math.max(y1, n.y); }
  VIEW.bounds = [x0 - 480, y0 - 40, x1 + 480, y1 + 40];
  resize(); window.addEventListener('resize', resize);
}
function resize() {
  const r = cv.getBoundingClientRect(); VIEW.dpr = window.devicePixelRatio || 1;
  VIEW.W = r.width; VIEW.H = r.height;
  cv.width = Math.round(r.width * VIEW.dpr); cv.height = Math.round(r.height * VIEW.dpr);
  const m = mini.getBoundingClientRect(); mini.width = m.width * VIEW.dpr; mini.height = m.height * VIEW.dpr;
  miniBase = null;
}
// The network is twenty times wider than tall, so the panel is stretched vertically as it is zoomed out:
// tracks stay some 6 px apart and the lines do not collapse into one band. Every y in NET is base y × VIEW.k.
const stretchFor = z => Math.min(6, Math.max(1, Math.round(5 / z) / 10));
function stretch(k) {
  const f = k / VIEW.k; if (f === 1) return; VIEW.k = k;
  for (const n of NET.nodes) n.y *= f;
  const seen = new Set(), P = p => { if (p && !seen.has(p)) { seen.add(p); p[1] *= f; } };
  for (const e of NET.edges) if (e.pts) e.pts.forEach(P);
  for (const st of STBYSIZE) { st.y *= f; st.y1 *= f; st.y2 *= f; }
  for (const h of NET.halts) h.y *= f;
  for (const b in NET.bounds) NET.bounds[b].y *= f;
  if (NET.decor) { NET.decor.river.forEach(P); for (const l of NET.decor.labels) l[2] *= f; }
  for (const s of NET.signals) s._p = null;
}
// zoom to z keeping the point under (sx, sy) where it is
function zoomTo(z, sx, sy) {
  const [wx, wy] = s2w(sx, sy), by = wy / VIEW.k;
  VIEW.z = Math.min(4, Math.max(0.05, z)); stretch(stretchFor(VIEW.z));
  VIEW.x = wx - (sx - VIEW.W / 2) / VIEW.z; VIEW.y = by * VIEW.k - (sy - VIEW.H / 2) / VIEW.z;
}
// the box is in base coordinates; room is left for the desk buttons at the top
function fitView(x0, y0, x1, y1) {
  const top = 74; let z = Math.min(4, Math.max(0.05, VIEW.W / (x1 - x0)));
  while (z > 0.05 && (y1 - y0) * stretchFor(z) * z > VIEW.H - top) z *= 0.96;
  VIEW.z = z; stretch(stretchFor(z)); VIEW.x = (x0 + x1) / 2; VIEW.y = (y0 + y1) / 2 * VIEW.k - top / 2 / z;
}
// what a desk shows: its stations, every signal it works and the signal each of its routes leads to, so that both ends of a route can be clicked
function deskBox(d) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const id in NET.st) { const st = NET.st[id]; if (st.desk !== d) continue; x0 = Math.min(x0, st.x1 - 70); x1 = Math.max(x1, st.x2 + 70); y0 = Math.min(y0, st.y1 / VIEW.k - 50); y1 = Math.max(y1, st.y2 / VIEW.k + 40); }
  const sg = new Set(); for (const s of NET.signals) if (s.desk === d) { sg.add(s); for (const id of s.routes || []) if (ROUTES[id].exit >= 0) { const q = S(ROUTES[id].exit); if (Math.abs(N(q.n).x - N(s.n).x) < 900) sg.add(q); } }
  for (const s of sg) { const n = N(s.n); x0 = Math.min(x0, n.x - 60); x1 = Math.max(x1, n.x + 60); y0 = Math.min(y0, n.y / VIEW.k - 30); y1 = Math.max(y1, n.y / VIEW.k + 30); }
  return [x0, y0, x1, y1];
}

function edgeColor(e) {
  if (e.fail > 0) return UI.blink ? COL.fail : '#7a4a10';
  if (e.occ.size) return COL.occ;
  if (e.lock) { if (e.lock.state === 'cancel') return UI.blink ? COL.cancel : COL.idle; if (e.lock.state === 'shunt' || e.lock.state === 'man') return COL.shunt; return COL.route; }
  if (e.gauge === 'met') return e.st ? COL.idleMetSt : COL.idleMet;
  if (e.bi) return e.st ? COL.idleBiSt : COL.idleBi;
  return e.st ? COL.idleSt : COL.idle;
}
function connectedAt(e, nid) {
  const n = N(nid); if (n.type !== 'point') return true;
  if (e.id === n.c) return true;
  return n.pos === 'N' ? e.id === n.nrm : e.id === n.rev;
}

function draw() {
  const { W, H, dpr, z } = VIEW;
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx.fillStyle = '#04070c'; cx.fillRect(0, 0, W, H);
  cx.setTransform(dpr * z, 0, 0, dpr * z, dpr * (W / 2 - VIEW.x * z), dpr * (H / 2 - VIEW.y * z));
  const px = 1 / z; // one screen pixel in world units
  const [vx0, vy0] = s2w(-40, -40), [vx1, vy1] = s2w(W + 40, H + 40);
  const vis = (x, y) => x > vx0 && x < vx1 && y > vy0 && y < vy1;
  cx.lineCap = 'round'; cx.lineJoin = 'round';

  // station plates; names are left out where they would overlap a bigger station's (zoomed out)
  cx.textAlign = 'center'; cx.textBaseline = 'alphabetic';
  const labels = [];
  for (const st of STBYSIZE) {
    if (!vis(st.x, st.y) && !vis(st.x1, st.y) && !vis(st.x2, st.y)) continue;
    cx.fillStyle = 'rgba(63,176,201,0.045)';
    cx.fillRect(st.x1 - 6, st.y1 - 10, st.x2 - st.x1 + 12, st.y2 - st.y1 + 20);
    cx.font = `600 ${13 * px}px 'Barlow Condensed', sans-serif`;
    const nm = st.name.toUpperCase(), w = cx.measureText(nm).width, ly = st.y1 - 15 * px - 4;
    const box = [st.x - w / 2 - 4 * px, ly - 13 * px, st.x + w / 2 + 4 * px, ly + 2 * px];
    if (labels.some(b => b[0] < box[2] && box[0] < b[2] && b[1] < box[3] && box[1] < b[3])) continue;
    labels.push(box);
    cx.fillStyle = COL.text;
    cx.fillText(nm, st.x, ly);
    if (z > 0.55) {
      cx.font = `500 ${9.5 * px}px 'IBM Plex Mono', monospace`; cx.fillStyle = COL.faint;
      cx.fillText(`${st.short} · km ${st.km.toFixed(1)} · M${st.desk}${st.term ? ' · terminal' : ''}${st.yard ? ' · base' : ''}${st.tracks.some(t => t.e.depot) ? ' · Socorro' : ''}`, st.x, st.y2 + 14 * px + 4);
    }
  }
  // the Douro and the orientation labels (bridges, curves): drawn under the track
  if (NET.decor) {
    const rv = NET.decor.river;
    cx.strokeStyle = COL.river; cx.globalAlpha = 0.45; cx.lineWidth = 30; cx.lineJoin = 'round'; cx.lineCap = 'round';
    cx.beginPath(); rv.forEach((q, i) => i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1])); cx.stroke(); cx.globalAlpha = 1;
    if (z > 0.18) for (const [txt, x, y, al] of NET.decor.labels) {
      cx.font = `${txt === txt.toUpperCase() ? 600 : 500} ${(txt === txt.toUpperCase() ? 12 : 10) * px}px 'Barlow', sans-serif`;
      cx.fillStyle = txt === txt.toUpperCase() ? '#4f87b5' : COL.faint; cx.textAlign = al === 'l' ? 'left' : al === 'r' ? 'right' : 'center';
      cx.fillText(txt, x, y);
    }
  }
  // edges
  for (const e of NET.edges) {
    const a = N(e.a), b = N(e.b);
    if (!vis(a.x, a.y) && !vis(b.x, b.y) && !(e.pts && e.pts.some(p => vis(p[0], p[1])))) continue;
    let p = edgePts(e).map(q => q.slice());
    const gap = 7 * px;
    for (const [end, idx] of [[e.a, 0], [e.b, p.length - 1]]) {
      if (!connectedAt(e, end)) {
        const o = idx === 0 ? p[1] : p[p.length - 2], q = p[idx], l = Math.hypot(o[0] - q[0], o[1] - q[1]) || 1;
        const g = Math.min(gap, l * 0.45); p[idx] = [q[0] + (o[0] - q[0]) / l * g, q[1] + (o[1] - q[1]) / l * g];
      }
    }
    cx.strokeStyle = edgeColor(e);
    cx.lineWidth = (e.stTrack ? 3.2 : 3) * px;
    if (e.tunnel) cx.setLineDash([7 * px, 4 * px]);
    cx.beginPath(); cx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) cx.lineTo(p[i][0], p[i][1]); cx.stroke();
    cx.setLineDash([]);
    // CDV joints
    if (z > 0.7) { cx.fillStyle = '#04070c'; for (const q of [p[0], p[p.length - 1]]) cx.fillRect(q[0] - 0.6 * px, q[1] - 2.2 * px, 1.2 * px, 4.4 * px); }
    if (e.plat && z > 0.35) {
      cx.strokeStyle = COL.plat; cx.lineWidth = 1.4 * px;
      cx.beginPath(); cx.moveTo(a.x + 10, a.y + 4.5 * px + 1); cx.lineTo(b.x - 10, b.y + 4.5 * px + 1); cx.stroke();
    }
    if (e.stTrack && z > 0.5) {
      cx.font = `500 ${9 * px}px 'IBM Plex Mono', monospace`; cx.fillStyle = e.plat ? COL.dim : COL.faint; cx.textAlign = 'right';
      cx.fillText(e.tname, a.x - 3 * px, a.y + 3 * px);
    }
  }
  // direction the block of each via banalizada is turned to; amber against the usual direction
  if (z > 0.3) for (const T of NET.trks) {
    if (!T.ban) continue;
    const contra = T.dir !== T.pref, busy = T.edges.some(id => E(id).occ.size || E(id).lock);
    for (const f of T.edges.length > 5 ? [0.2, 0.5, 0.8] : [0.5]) {
      const e = E(T.edges[Math.floor(f * T.edges.length)]), p = edgeAt(e, 0.5); if (!vis(p[0], p[1])) continue;
      const l = Math.hypot(p[2], p[3]) || 1, ux = p[2] / l * T.dir, uy = p[3] / l * T.dir, s = (contra ? 5.5 : 4) * px;
      cx.fillStyle = contra ? COL.fail : busy ? '#04070c' : '#7f9bd1';
      cx.beginPath(); cx.moveTo(p[0] + ux * s, p[1] + uy * s); cx.lineTo(p[0] - ux * s - uy * s * 0.9, p[1] - uy * s + ux * s * 0.9); cx.lineTo(p[0] - ux * s + uy * s * 0.9, p[1] - uy * s - ux * s * 0.9); cx.fill();
    }
  }
  // halts
  if (z > 0.3) for (const h of NET.halts) {
    if (!vis(h.x, h.y)) continue;
    cx.strokeStyle = COL.plat; cx.lineWidth = 1.2 * px;
    cx.beginPath(); cx.moveTo(h.x, h.y - 12 * px); cx.lineTo(h.x, h.y + 12 * px); cx.stroke();
    if (z > 0.55) { cx.save(); cx.translate(h.x + 3 * px, h.y + 16 * px); cx.rotate(0.6); cx.font = `500 ${9.5 * px}px 'Barlow', sans-serif`; cx.fillStyle = COL.dim; cx.textAlign = 'left'; cx.fillText(h.name, 0, 0); cx.restore(); }
  }
  // boundaries
  for (const k in NET.bounds) {
    const b = NET.bounds[k]; cx.font = `600 ${12 * px}px 'Barlow Condensed', sans-serif`; cx.fillStyle = COL.ip; cx.textAlign = b.side === 'W' ? 'right' : 'left';
    cx.fillText(b.label.toUpperCase(), b.x + (b.side === 'W' ? -10 : 10) * px, b.y + 4 * px);
  }
  // route preview (hovered exit)
  if (UI.hoverRoute) {
    cx.strokeStyle = COL.ip; cx.lineWidth = 6 * px; cx.globalAlpha = 0.35;
    for (const x of UI.hoverRoute.edges) { const p = edgePts(E(x.e)); cx.beginPath(); cx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) cx.lineTo(p[i][0], p[i][1]); cx.stroke(); }
    cx.globalAlpha = 1;
  }
  // points
  for (const n of NET.points) {
    if (!vis(n.x, n.y) || (z < 0.11 && !n.fail)) continue;
    if (n.fail > 0) { cx.strokeStyle = COL.fail; cx.lineWidth = 1.6 * px; cx.beginPath(); cx.arc(n.x, n.y, 6 * px, 0, 7); cx.stroke(); }
    else if (n.moving > 0 && UI.blink) { cx.fillStyle = '#ffffff'; cx.beginPath(); cx.arc(n.x, n.y, 3 * px, 0, 7); cx.fill(); }
    if (z > 2.4) { cx.font = `500 ${8 * px}px 'IBM Plex Mono', monospace`; cx.fillStyle = COL.faint; cx.textAlign = 'center'; cx.fillText(n.pname.split(' ')[1] || '', n.x, n.y - 7 * px); }
  }
  // signals
  const exitSet = new Set(), exitNodes = new Set();
  if (UI.entry !== null) for (const id of S(UI.entry).routes) { const r = ROUTES[id]; if (r.exit >= 0) exitSet.add(r.exit); else exitNodes.add(r.endNode); }
  for (const s of NET.signals) {
    const p = sigPos(s); if (!vis(p.x, p.y)) continue;
    if ((s.kind === 'auto' && z < 0.3) || (z < 0.11 && UI.entry !== s.id)) { s._h = null; continue; }
    const off = s.kind === 'main' ? 9 : 7, r = (s.kind === 'main' ? 3.8 : 2.8) * px;
    const hx = p.x + p.lx * off * px, hy = p.y + p.ly * off * px;
    cx.strokeStyle = COL.dim; cx.lineWidth = 1 * px;
    cx.beginPath(); cx.moveTo(p.x + p.lx * 2 * px, p.y + p.ly * 2 * px); cx.lineTo(hx, hy); cx.stroke();
    if (s.kind === 'main') { cx.beginPath(); cx.moveTo(p.x + p.lx * 2 * px - p.tx * 3 * px, p.y + p.ly * 2 * px - p.ty * 3 * px); cx.lineTo(p.x + p.lx * 2 * px + p.tx * 3 * px, p.y + p.ly * 2 * px + p.ty * 3 * px); cx.stroke(); }
    const auth = SIM.trains.some(t => t.authSig === s.id);
    cx.fillStyle = auth ? (UI.blink ? '#ffffff' : COL.red) : s.aspect === 2 ? COL.grn : s.aspect === 1 ? COL.yel : COL.red;
    if (s.kind === 'auto' && s.aspect === 0) cx.fillStyle = s.dark ? COL.dark : '#b02a2a';
    cx.beginPath(); cx.arc(hx, hy, r, 0, 7); cx.fill();
    if (s.fleet) { cx.strokeStyle = COL.ip; cx.lineWidth = 1.2 * px; cx.beginPath(); cx.arc(hx, hy, r + 2.5 * px, 0, 7); cx.stroke(); }
    if (UI.entry === s.id) { cx.strokeStyle = '#ffffff'; cx.lineWidth = 1.8 * px; cx.beginPath(); cx.arc(hx, hy, r + (UI.blink ? 5 : 3.5) * px, 0, 7); cx.stroke(); }
    if (exitSet.has(s.id)) { cx.strokeStyle = COL.ip; cx.lineWidth = 2 * px; cx.beginPath(); cx.arc(hx, hy, r + 4 * px, 0, 7); cx.stroke(); }
    s._h = [hx, hy];
    if (s.kind === 'main' && z > 1.8) { cx.font = `500 ${8.5 * px}px 'IBM Plex Mono', monospace`; cx.fillStyle = COL.faint; cx.textAlign = 'center'; cx.fillText(s.name.split(' ')[1], hx + p.lx * 9 * px, hy + p.ly * 9 * px + 3 * px); }
  }
  for (const nid of exitNodes) { const n = N(nid); cx.strokeStyle = COL.ip; cx.lineWidth = 2 * px; cx.beginPath(); cx.arc(n.x, n.y, 7 * px, 0, 7); cx.stroke(); }
  // trains
  for (const t of SIM.trains) {
    const line = trainLine(t), col = COL[CAT[t.cat].cls];
    cx.strokeStyle = col; cx.lineWidth = 5 * px;
    cx.beginPath(); cx.moveTo(line[0][0], line[0][1]); for (let i = 1; i < line.length; i++) cx.lineTo(line[i][0], line[i][1]); cx.stroke();
    const h = headInfo(t);
    if (z < 0.2) {
      // zoomed out: a dot per train, ringed if it needs attention
      cx.fillStyle = col; cx.beginPath(); cx.arc(h.x, h.y, 3.6 * px, 0, 7); cx.fill();
      if (t.fault > 0 || t.blockedBy === 'wrong' || t.manWait || t.state === 'swait' || liveDelay(t) >= 300) { cx.strokeStyle = UI.blink ? COL.fail : COL.red; cx.lineWidth = 1.5 * px; cx.beginPath(); cx.arc(h.x, h.y, 7 * px, 0, 7); cx.stroke(); }
      t._box = [h.x - 6 * px, h.y - 6 * px, 12 * px, 12 * px];
      continue;
    }
    cx.fillStyle = '#ffffff'; cx.beginPath(); cx.arc(h.x, h.y, 2.6 * px, 0, 7); cx.fill();
    // descriptor (berth)
    const up = h.dx >= 0 ? -1 : 1;
    const label = t.num, fs = 10.5;
    cx.font = `600 ${fs * px}px 'IBM Plex Mono', monospace`;
    const tw = cx.measureText(label).width, bw = tw + 8 * px, bh = 14 * px;
    const bx = h.x - bw / 2 - h.dx * 6 * px, by = h.y + up * 14 * px - bh / 2;
    cx.fillStyle = '#04070c'; cx.fillRect(bx, by, bw, bh);
    cx.strokeStyle = UI.selTrain === t ? '#ffffff' : col; cx.lineWidth = (UI.selTrain === t ? 1.8 : 1) * px; cx.strokeRect(bx, by, bw, bh);
    cx.fillStyle = col; cx.textAlign = 'center'; cx.fillText(label, bx + bw / 2, by + bh - 3.5 * px);
    // direction chevron
    cx.beginPath(); const ax = h.dx >= 0 ? bx + bw + 2 * px : bx - 2 * px, ay = by + bh / 2, sgn = h.dx >= 0 ? 1 : -1;
    cx.moveTo(ax, ay - 4 * px); cx.lineTo(ax + sgn * 5 * px, ay); cx.lineTo(ax, ay + 4 * px); cx.fill();
    const dl = liveDelay(t);
    if (dl >= 120 && z > 0.45) { cx.font = `600 ${9 * px}px 'IBM Plex Mono', monospace`; cx.fillStyle = dl >= 300 ? COL.red : COL.yel; cx.textAlign = 'left'; cx.fillText('+' + Math.floor(dl / 60), bx + bw + 9 * px, by + bh - 3.5 * px); }
    if (t.fault > 0 || t.blockedBy === 'wrong' || t.manWait || (t.state === 'swait')) { cx.strokeStyle = UI.blink ? COL.fail : 'transparent'; cx.lineWidth = 1.5 * px; cx.strokeRect(bx - 3 * px, by - 3 * px, bw + 6 * px, bh + 6 * px); }
    t._box = [bx, by, bw, bh];
  }
}

function drawMini() {
  const W = mini.width, H = mini.height, [x0, y0, x1, y1] = VIEW.bounds;
  const k = W / (x1 - x0), ky = H / (y1 - y0);
  const m = (x, y) => [(x - x0) * k, (y / VIEW.k - y0) * ky];
  const line = (ctx, e) => { const p = edgePts(e); ctx.beginPath(); const a = m(p[0][0], p[0][1]); ctx.moveTo(a[0], a[1]); for (let i = 1; i < p.length; i++) { const b = m(p[i][0], p[i][1]); ctx.lineTo(b[0], b[1]); } ctx.stroke(); };
  // the idle network is drawn once; only occupied and reserved circuits are drawn each frame
  if (!miniBase && W > 0 && H > 0) {
    miniBase = document.createElement('canvas'); miniBase.width = W; miniBase.height = H;
    const b = miniBase.getContext('2d'); b.fillStyle = '#04070c'; b.fillRect(0, 0, W, H); b.lineWidth = Math.max(1, VIEW.dpr); b.strokeStyle = '#2e3b4a';
    for (const e of NET.edges) line(b, e);
  }
  if (miniBase) mx.drawImage(miniBase, 0, 0);
  mx.lineWidth = Math.max(1, VIEW.dpr);
  for (const e of NET.edges) { if (!e.occ.size && !e.lock) continue; mx.strokeStyle = e.occ.size ? COL.occ : COL.route; line(mx, e); }
  const [a0, b0] = s2w(0, 0), [a1, b1] = s2w(VIEW.W, VIEW.H), p0 = m(a0, b0), p1 = m(a1, b1);
  mx.strokeStyle = COL.ip; mx.strokeRect(p0[0], p0[1], p1[0] - p0[0], p1[1] - p0[1]);
  mini._map = { x0, y0, k, ky };
}

// ── hit testing (screen coords) ─────────────────────────────────────────────
function hitSignal(sx, sy, mainOnly) {
  let best = null, bd = 11;
  for (const s of NET.signals) {
    if (!s._h || (mainOnly && s.kind !== 'main')) continue;
    const [x, y] = w2s(s._h[0], s._h[1]), d = Math.hypot(x - sx, y - sy);
    if (d < bd) { bd = d; best = s; }
  }
  return best;
}
function hitTrain(sx, sy) {
  const [wx, wy] = s2w(sx, sy);
  for (const t of SIM.trains) { const b = t._box; if (b && wx >= b[0] - 2 / VIEW.z && wx <= b[0] + b[2] + 2 / VIEW.z && wy >= b[1] - 2 / VIEW.z && wy <= b[1] + b[3] + 2 / VIEW.z) return t; }
  return null;
}
function hitPoint(sx, sy) {
  let best = null, bd = 9;
  for (const n of NET.points) { const [x, y] = w2s(n.x, n.y), d = Math.hypot(x - sx, y - sy); if (d < bd) { bd = d; best = n; } }
  return best;
}
function hitEdge(sx, sy) {
  const [wx, wy] = s2w(sx, sy); let best = null, bd = 8 / VIEW.z;
  for (const e of NET.edges) {
    const p = edgePts(e);
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], bx = p[i][0], by = p[i][1], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
      const f = Math.max(0, Math.min(1, ((wx - ax) * dx + (wy - ay) * dy) / l2)), d = Math.hypot(ax + f * dx - wx, ay + f * dy - wy);
      if (d < bd) { bd = d; best = e; }
    }
  }
  return best;
}
function hitExitNode(sx, sy) {
  if (UI.entry === null) return null;
  for (const id of S(UI.entry).routes) { const r = ROUTES[id]; if (r.exit >= 0) continue; const n = N(r.endNode), [x, y] = w2s(n.x, n.y); if (Math.hypot(x - sx, y - sy) < 12) return r.endNode; }
  return null;
}
function liveDelay(t) {
  if (t.state === 'base') return 0;
  if (t.state === 'term') return t.svc.finalDelay || 0; // stabled: the arrival delay, not a growing one
  let d = t.delay || 0;
  const tg = t.plan && t.plan[t.state === 'dwell' ? t.pi + 1 : t.pi];
  if (tg && SIM.t > tg.t) d = Math.max(d, SIM.t - tg.t);
  if (t.state === 'dwell' && SIM.t > t.plan[t.pi].dep) d = Math.max(d, SIM.t - t.plan[t.pi].dep);
  return d;
}

</script>
