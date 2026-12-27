s=open('ren28.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("vac: '#9aa5b1',","vac: '#9aa5b1', ftg: '#a6e3ff', not: '#f0dcae',")
r("""// The network is twenty times wider than tall, so""","""// The network is over twenty times wider than tall, so""")
r("const stretchFor = z => Math.min(6, Math.max(1, Math.round(5 / z) / 10));","""// (as far apart as the window's height allows for the whole network)
const stretchFor = z => { const h = VIEW.bounds ? VIEW.bounds[3] - VIEW.bounds[1] : 1600, f = Math.min(0.5, Math.max(0.2, (VIEW.H - 96) / h)); return Math.min(24, Math.max(1, Math.round(10 * f / z) / 10)); };""")
r("VIEW.z = Math.min(4, Math.max(0.05, z)); stretch","VIEW.z = Math.min(4, Math.max(0.012, z)); stretch")
r("let z = Math.min(4, Math.max(0.05, VIEW.W / (x1 - x0)));\n  while (z > 0.05 &&","let z = Math.min(4, Math.max(0.012, VIEW.W / (x1 - x0)));\n  while (z > 0.012 &&")
r("NET.decor.river.forEach(P);","NET.decor.rivers.forEach(q => q.forEach(P));")
r("""    const rv = NET.decor.river;
    cx.strokeStyle = COL.river; cx.globalAlpha = 0.45; cx.lineWidth = 30; cx.lineJoin = 'round'; cx.lineCap = 'round';
    cx.beginPath(); rv.forEach((q, i) => i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1])); cx.stroke(); cx.globalAlpha = 1;
    if (z > 0.18)""","""    cx.strokeStyle = COL.river; cx.globalAlpha = 0.45; cx.lineWidth = 30; cx.lineJoin = 'round'; cx.lineCap = 'round';
    for (const rv of NET.decor.rivers) { cx.beginPath(); rv.forEach((q, i) => i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1])); cx.stroke(); } cx.globalAlpha = 1;
    if (z > 0.1)""")
r("for (const [txt, x, y, al] of NET.decor.labels) {","for (const [txt, x, y, al] of NET.decor.labels) {\n      if (!vis(x, y) || (z < 0.18 && txt !== txt.toUpperCase())) continue;")
# zoomed out, the idle track is drawn once per view and kept; only live circuits are drawn on top
r("""  // edges
  for (const e of NET.edges) {
    const a = N(e.a), b = N(e.b);""","""  // edges: zoomed out, the idle track comes from a kept picture and only live circuits are drawn on top of it
  const far = z < 0.25;
  if (far) { const P = idlePicture(); cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(P, 0, 0); cx.restore(); }
  for (const e of NET.edges) {
    if (far && !e.occ.size && !e.lock && !e.fail) continue;
    const a = N(e.a), b = N(e.b);""")
r("""function drawMini() {""","""// the whole idle network at the current view, redrawn only when the view changes
const PIC = { key: '', cv: null };
function idlePicture() {
  const { W, H, dpr, z, k } = VIEW, key = [VIEW.x, VIEW.y, z, k, W, H, dpr].join('|');
  if (PIC.key === key) return PIC.cv;
  const c = PIC.cv || (PIC.cv = document.createElement('canvas')); c.width = cv.width; c.height = cv.height; PIC.key = key;
  const g = c.getContext('2d'); g.setTransform(dpr * z, 0, 0, dpr * z, dpr * (W / 2 - VIEW.x * z), dpr * (H / 2 - VIEW.y * z));
  g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 3 / z;
  const [vx0] = s2w(-40, 0), [vx1] = s2w(W + 40, 0), by = new Map();
  for (const e of NET.edges) {
    const p = edgePts(e), xa = Math.min(p[0][0], p[p.length - 1][0]), xb = Math.max(p[0][0], p[p.length - 1][0]); if (xb < vx0 - 400 || xa > vx1 + 400) continue;
    const col = e.gauge === 'met' ? (e.st ? COL.idleMetSt : COL.idleMet) : e.bi ? (e.st ? COL.idleBiSt : COL.idleBi) : e.st ? COL.idleSt : COL.idle;
    if (!by.has(col)) by.set(col, new Path2D()); const q = by.get(col); q.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) q.lineTo(p[i][0], p[i][1]);
  }
  for (const [col, q] of by) { g.strokeStyle = col; g.stroke(q); }
  return c;
}
let miniT = 0;
function drawMini() {
  const now = performance.now(); if (now - miniT < 120) return; miniT = now;""")
r("    const auth = SIM.trains.some(t => t.authSig === s.id);","    const auth = authS.has(s.id);")
r("  const exitSet = new Set(), exitNodes = new Set();","  const exitSet = new Set(), exitNodes = new Set(), authS = new Set(); for (const t of SIM.trains) if (t.authSig >= 0) authS.add(t.authSig);")
r("    const nm = st.name.toUpperCase(),","    if (z < 0.3 && st.name.startsWith('Bifurcação')) continue; // junctions are only named close up\n    const nm = st.name.toUpperCase(),")
r("  const top = 74;","  // clear of the desk buttons above and of the hint and overview map below\n  const top = Math.min(150, (document.getElementById('desks') || {}).offsetHeight || 60) + 34, bot = VIEW.W > 700 ? 78 : 56;")
r("(y1 - y0) * stretchFor(z) * z > VIEW.H - top)","(y1 - y0) * stretchFor(z) * z > VIEW.H - top - bot)")
r("VIEW.y = (y0 + y1) / 2 * VIEW.k - top / 2 / z;","VIEW.y = (y0 + y1) / 2 * VIEW.k - (top - bot) / 2 / z;")
r("f = Math.min(0.5, Math.max(0.2, (VIEW.H - 96) / h));","f = Math.min(0.5, Math.max(0.2, (VIEW.H - 215) / h));")
r("VIEW.bounds = [x0 - 480, y0 - 40, x1 + 480, y1 + 40];","VIEW.bounds = [x0 - 900, y0 - 40, x1 + 2600, y1 + 40];")
open('ren.js','w').write(s)
