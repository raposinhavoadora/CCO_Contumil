// ═════════════════════════════════════════════════════════════════════════════
// LAYOUT — the real network north of Aveiro, after the Diretório da Rede 2028 (IP, December 2026):
// roads (linhas), usable lengths and platforms from Anexo 2.3.3, distances from 2.3.1, speeds from 2.3.7,
// train lengths from 2.3.8. Which road joins which line is not in the document and is inferred.
// Additions: four tracks Contumil – Ermesinde (one pair per line), two-way signalling (via banalizada) on
// every track between Nine and Espinho including São Bento, and the Douro line beyond Pocinho to Barca d’Alva.
// The panel runs south (left) → north (right); the coast is at the top, inland at the bottom.
// ═════════════════════════════════════════════════════════════════════════════
const portX = p => p.t === 'S' ? p.node.x : p.top.x;
const PW = c => Math.abs(c.off || 0) / 2 + (c.t === 'S' ? (c.tr.length + 1) * DX : (Math.max(c.top.length, c.bot.length) + 0.5) * DX + 4.4 * CX);
// roads: [name, usable length, platform length or 0, options]; ports name the roads they reach, the first one in line with the track
function ST(id, name, km, desk, x, y, roads, o) {
  o = o || {};
  const ix = n => { const i = roads.findIndex(r => r[0] === n); if (i < 0) throw new Error(id + ': road ' + n); return i; };
  const L = s => s.split(' ').map(ix);
  const conv = c => c.p ? Object.assign(conv(c.p), { off: c.off }) : typeof c === 'string' ? { t: 'S', tr: L(c) } : { t: 'D', top: L(c[0]), bot: L(c[1]) };
  const base = o.c !== undefined ? ix(o.c) * 16 - 8 : ix(o.l || roads[0][0]) * 16; // o.c: first road below the middle of the double track; o.l: road in line with single track
  const tr = roads.map((r, i) => Object.assign({ n: r[0], len: r[1], p: r[2] ? r[0] : null, pl: r[2] || 0, dy: i * 16 - base }, r[3] || {}));
  const sp = { id, name, short: id, km, desk, x, y, w: o.w || 110, vt: o.vt || 90, tr, W: (o.W || []).map(conv), E: (o.E || []).map(conv) };
  for (const k of ['flatX', 'bi', 'dirMain', 'dirRoads', 'gauge', 'onePlat', 'metro']) if (o[k] !== undefined) sp[k] = o[k];
  return station(sp);
}
const M = { main: 1 };
const P = (p, off) => ({ p, off }); // a port that leaves the station `off` px above (−) or below (+) its roads
function buildNetwork() {
  const H = l => (l || []).map(([n, km]) => ({ n, km }));
  const D = (A, ia, B, ib, v, halts, o) => dline(A, ia, B, ib, Object.assign({ v, halts: H(halts) }, o || {}));
  const SL = (A, B, v, halts, o) => sline(A, (o && o.pa) || A.ports.E[0], B, (o && o.pb) || B.ports.W[0], Object.assign({ v, halts: H(halts) }, o || {}));
  // a row of stations: each is placed clear of the one before, with room for the halts between them
  let cx = 0; const S = {};
  const shape = c => c.p ? Object.assign(shape(c.p), { off: c.off }) : typeof c === 'string' ? { t: 'S', tr: c.split(' ') } : { t: 'D', top: c[0].split(' '), bot: c[1].split(' ') };
  const halfOf = (o, side) => (o.w || 110) / 2 + Math.max(0, ...(o[side] || []).map(c => PW(shape(c))));
  const put = (gap, y, id, name, km, desk, roads, o) => { const x = cx + gap + halfOf(o, 'W'); S[id] = ST(id, name, km, desk, x, y, roads, o); cx = x + halfOf(o, 'E'); return S[id]; };
  const B = { bi: true };
  const d2 = (a, b, o) => [[['I', a[0], a[1], M], ['II', b[0], b[1], M]], Object.assign({ c: 'II', dirMain: 1, W: [['I', 'II']], E: [['I', 'II']], w: 90 }, o || {})];

  // ── LINHA DO NORTE: Aveiro – Campanhã ────────────────────────────────────
  const YN = 700;
//@SOUTH1
  put(0, YN, 'AVR', 'Aveiro', 272.7, 3, [['I', 760, 321, M], ['II', 595, 321, M], ['III', 440, 321], ['IV', 440, 321], ['V', 440, 321]],
    { c: 'II', dirMain: 1, w: 150, vt: 120, W: [['I', 'II III IV V']], E: [['I', 'II III IV V']] });
  // Cacia: III is long (1152 m with III-A); II-A has no platform. The goods branch to the logistics platform and Porto de Aveiro leaves on the coast side
  put(70, YN, 'CAC', 'Cacia', 278.7, 3, [['I', 750, 220, M], ['II-A', 510, 0], ['III', 685, 219, M]],
    { c: 'III', dirMain: 1, w: 120, vt: 160, W: [['II-A I', 'III'], 'I'], E: [['II-A I', 'III']] });
  put(170, YN, 'ETJ', 'Estarreja', 287.4, 3, [['I', 453, 220, M], ['II', 667, 220, M], ['III', 393, 220]],
    { c: 'II', dirMain: 1, w: 120, vt: 160, W: [['I', 'II III']], E: [['I', 'II III']] });
  put(60, YN, 'EAM', 'Estarreja Amoníaco', 289.6, 3, [['IA', 605, 0, M], ['IIA', 580, 0, M], ['IIIA', 555, 0], ['IVA', 754, 0]],
    { c: 'IIA', dirMain: 1, w: 120, vt: 160, W: [['IA', 'IIA IIIA IVA']], E: [['IA', 'IIA IIIA IVA']] });
  put(120, YN, 'VLG', 'Válega', 297.0, 3, ...d2([652, 189], [652, 173], { vt: 160 }));
  put(60, YN, 'OVR', 'Ovar', 300.8, 3, [['I', 467, 220, M], ['II', 353, 260, M], ['III', 262, 220], ['IX', 180, 0], ['V', 179, 0, { depot: 1 }]],
    { c: 'II', dirMain: 1, w: 130, vt: 140, W: [['I', 'II III IX V']], E: [['I', 'II III IX V']] });
  put(170, YN, 'EMZ', 'Esmoriz', 311.9, 2, [['III', 365, 150], ['I', 495, 150, M], ['II', 348, 284, M]],
    { c: 'II', dirMain: 1, bi: true, w: 120, vt: 140, W: [['I III', 'II']], E: [['I III', 'II']] });
  put(230, YN, 'GRJ', 'Granja', 320.4, 2, [['I', 546, 150, M], ['II', 442, 150, M], ['III', 444, 150]],
    { c: 'II', dirMain: 1, bi: true, w: 120, vt: 140, W: [['I', 'II III']], E: [['I', 'II III']] });
  put(210, YN, 'FRN', 'Francelos Norte', 326.3, 2, [['III', 750, 0], ['I', 750, 0, M], ['II', 750, 0, M], ['IV', 750, 0]],
    { c: 'II', dirMain: 1, bi: true, w: 120, vt: 140, W: [['I III', 'II IV']], E: [['I III', 'II IV']] });
  // Gaia (Devesas): I–III with platforms, IV and V without; XI–XIII are goods sidings
  put(210, YN, 'GAI', 'Vila Nova de Gaia-Devesas', 332.2, 2, [['XIII', 250, 0], ['XII', 197, 0], ['XI', 335, 0], ['I', 333, 220, M], ['II', 342, 235, M], ['III', 333, 220], ['IV', 248, 0], ['V', 248, 0]],
    { c: 'II', dirMain: 1, bi: true, w: 150, vt: 90, W: [['I XI XII XIII', 'II III IV V']], E: [['I XI XII XIII', 'II III IV V']] });
  put(60, YN, 'GTR', 'General Torres', 333.3, 2, [['III', 216, 232], ['I', 216, 232, M], ['II', 217, 235, M], ['IV', 217, 235]],
    { c: 'II', dirMain: 1, bi: true, w: 110, vt: 80, metro: 'D', W: [['I III', 'II IV']], E: [['I III', 'II IV']] });
  // ── PORTO ────────────────────────────────────────────────────────────────
  // Campanhã: I–X run through; XI–XVI are bays facing north beside road I. São Bento (W1) reaches I–IV, the Linha do Norte (W2)
  // reaches II–X, so trains between São Bento and Aveiro reverse on II, III or IV. X, IX, VIII and VII lead to the single underpass (E2)
  put(250, YN, 'CMP', 'Porto Campanhã', 0, 1, [['XVI', 205, 222], ['XV', 196, 222], ['XIV', 213, 222], ['XIII', 212, 222], ['XII', 192, 222], ['XI', 192, 0],
    ['I', 490, 474], ['II', 535, 524], ['III', 535, 523], ['IV', 555, 525], ['V', 555, 525], ['VI', 415, 402], ['VII', 425, 402], ['VIII', 425, 406], ['IX', 425, 406], ['X', 415, 0]],
    { c: 'III', bi: true, flatX: true, w: 210, vt: 60, metro: 'A · B · C · E · F', dirRoads: { E: ['I', 'II', 'V', 'VII', 'VIII', 'IX', 'X'], W: ['III', 'IV', 'V', 'VI', 'VIII', 'IX', 'X'] },
      W: [['I', 'II III IV'], ['V IV III II', 'VI VII VIII IX X']], E: [['II I XI XII XIII XIV XV XVI', 'III IV V VI VII VIII'], 'X IX VIII VII'] });
  // Contumil: I–IV for the main lines; VIII and IX (short 76 cm platforms) and I-L, II-L for the Leixões line, reached by the underpass (W1) too; V = Socorro
  put(210, YN, 'CTM', 'Contumil', 2.4, 1, [['II-L', 635, 0], ['I-L', 635, 0], ['IX', 206, 148], ['VIII', 173, 135], ['VII', 188, 0], ['I', 331, 256, M], ['II', 331, 256, M], ['III', 350, 256, M], ['IV', 330, 256, M], ['X', 235, 0], ['V', 198, 0, { depot: 1 }]],
    { c: 'III', bi: true, flatX: true, w: 150, vt: 90, dirRoads: { E: ['I', 'III', 'I-L', 'II-L', 'VIII', 'IX', 'VII'], W: ['II', 'IV', 'I-L', 'II-L', 'VIII', 'IX', 'VII', 'X'] },
      W: ['I-L II-L IX VIII', ['II I VII VIII IX', 'III IV X V']], E: ['I-L II-L IX VIII', ['I VII', 'II III'], ['III II', 'IV X V']] });
  // Rio Tinto: a controlled station half way along the quadruple track, with crossovers between the two tracks of each pair and between the pairs
  put(170, YN - 12, 'RTT', 'Rio Tinto', 4.75, 5, [['I', 500, 150, M], ['II', 500, 161, M], ['III', 500, 161, M], ['IV', 500, 161, M]],
    { c: 'III', bi: true, flatX: true, w: 130, vt: 120, dirRoads: { E: ['I', 'III'], W: ['II', 'IV'] }, W: [['I', 'II III'], ['III II', 'IV']], E: [['I', 'II III'], ['III II', 'IV']] });
  // Ermesinde: goods roads VI–XI on the coast side, towards São Gemil; I–V with platforms. VII and I–III reach both the Minho and the Douro
  put(200, YN - 24, 'ERM', 'Ermesinde', 8.4, 5, [['XI', 570, 0], ['X', 579, 0], ['IX', 603, 0], ['VIII', 541, 0], ['VII', 561, 0], ['VI', 210, 0], ['I', 311, 301], ['II', 283, 301], ['III', 302, 301], ['IV', 343, 301], ['V', 212, 301]],
    { c: 'III', bi: true, flatX: true, w: 180, vt: 90, dirRoads: { E: ['I', 'III', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'], W: ['II', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'] },
      W: ['VII VIII IX X XI VI I', ['I VI VII VIII', 'II III'], ['III II', 'IV V']], E: [['I VI VIII IX X XI', 'II III'], ['III II I VII', 'IV V']] });
  const xErm = cx;
  // São Bento: II–V hold a double set (122 m) with three metres to spare
  S.SB = ST('SB', 'Porto São Bento', 2.6, 1, S.CMP.x1 - 640, YN - 190, [['I', 175, 155], ['II', 125, 145], ['III', 125, 145], ['IV', 125, 145], ['V', 125, 145], ['VI', 175, 154]],
    { c: 'IV', bi: true, w: 110, vt: 40, metro: 'D', E: [['III II I', 'IV V VI']] });

  // ── LINHA DE LEIXÕES (via única) ─────────────────────────────────────────
  const YL = 380; // runs back to the left above Porto
  const LX = (id, name, km, x, roads, o) => { S[id] = ST(id, name, km, 4, x, YL, roads, o); };
  const xC = S.CTM.x;
  LX('SGM', 'São Gemil', 6.3, xC + 20, [['III', 295, 0], ['I', 598, 70, M], ['II', 496, 70], ['IV', 295, 0]], { l: 'I', w: 120, vt: 60, W: ['I III II IV'], E: ['I III', 'II I IV'] });
  LX('SMI', 'São Mamede de Infesta', 10.0, xC - 320, [['I', 551, 131, M], ['II', 551, 116]], { l: 'I', w: 100, vt: 70, W: ['I II'], E: ['I II'] });
  LX('LCB', 'Leça do Balio', 13.1, xC - 650, [['I', 357, 124, M], ['II', 351, 124], ['III', 151, 0]], { l: 'I', w: 100, vt: 60, W: ['I II III'], E: ['I II III'] });
  LX('LXS', 'Leixões', 21.0, xC - 1040, [['R4', 263, 0], ['R3', 317, 0], ['R2', 321, 0], ['R1', 321, 0], ['I', 466, 0, M], ['G1', 568, 0]], { l: 'I', w: 150, vt: 30, E: ['I R1 R2 R3 R4 G1'] });

  // ── LINHA DO MINHO: Ermesinde – Nine ─────────────────────────────────────
  const YM = 420; cx = xErm;
  put(190, YM, 'LEA', 'Leandro', 11.5, 5, [['Cimpor', 400, 0, { term: 1 }], ['SN', 400, 0, { term: 1 }], ['I', 235, 235, M], ['II', 234, 225, M]],
    { c: 'II', dirMain: 1, bi: true, w: 110, vt: 140, W: [['I SN Cimpor', 'II']], E: [['I', 'II']] });
  put(60, YM, 'SFR', 'São Frutuoso', 13.1, 5, ...d2([271, 223], [316, 227], { vt: 140, bi: true }));
  put(60, YM, 'SRM', 'São Romão', 15.4, 5, [['III', 240, 242], ['I', 654, 242, M], ['II', 654, 225, M], ['IV', 641, 0]],
    { c: 'II', dirMain: 1, bi: true, w: 120, vt: 140, W: [['I III', 'II IV']], E: [['I III', 'II IV']] });
  put(110, YM, 'SDO', 'Senhora das Dores', 20.8, 5, [['Colpor', 300, 0, { term: 1 }], ['A5', 779, 0, M], ['D2', 791, 0, M]],
    { c: 'D2', dirMain: 1, bi: true, w: 110, vt: 140, W: [['A5 Colpor', 'D2']], E: [['A5', 'D2']] });
  // Lousado: Guimarães leaves from III and IV; II reaches it too
  put(110, YM, 'LSD', 'Lousado', 25.5, 5, [['I', 308, 220, M], ['II', 271, 220, M], ['III', 184, 153], ['IV', 211, 158]],
    { c: 'II', dirMain: 1, bi: true, flatX: true, w: 130, vt: 120, W: [['I', 'II III IV']], E: [['I', 'II III IV'], 'IV III II'] });
  const xLsd = cx;
  put(150, YM, 'FML', 'Famalicão', 32.1, 5, [['III', 521, 300], ['I', 606, 300, M], ['II', 582, 300, M]],
    { c: 'II', dirMain: 1, bi: true, w: 130, vt: 140, W: [['I III', 'II']], E: [['I III', 'II']] });
  // Nine: Minho Norte single track (E1), Ramal de Braga double (E2). I–III reach both, for trains that reverse here
  put(150, YM, 'NIN', 'Nine', 39.0, 7, [['V', 162, 240], ['I', 595, 257, M], ['II', 487, 240, M], ['III', 402, 240], ['IV', 416, 230], ['G2', 272, 0, { depot: 1 }]],
    { c: 'II', bi: true, flatX: true, w: 150, vt: 100, dirRoads: { E: ['V', 'I', 'III'], W: ['V', 'II', 'III', 'IV'] },
      W: [['I V', 'II III IV G2']], E: ['I V II III', ['II I', 'III IV G2']] });
  const xNin = cx;

  // ── MINHO NORTE (via única): Nine – Valença ──────────────────────────────
  put(110, YM, 'MDS', 'Midões', 46.0, 8, [['I', 750, 150, M], ['II', 750, 150]], { l: 'I', w: 100, vt: 120, W: ['I II'], E: ['I II'] });
  put(60, YM, 'BCL', 'Barcelos', 50.3, 8, [['II', 428, 215], ['I', 504, 200, M], ['III', 357, 165]], { l: 'I', w: 110, vt: 100, W: ['I II III'], E: ['I II III'] });
  put(110, YM, 'TML', 'Tamel', 60.0, 8, [['I', 212, 180, M], ['II', 212, 180]], { l: 'I', w: 90, vt: 100, W: ['I II'], E: ['I II'] });
  put(80, YM, 'BRS', 'Barroselas', 68.1, 8, [['I', 750, 167, M], ['II', 750, 167]], { l: 'I', w: 100, vt: 120, W: ['I II'], E: ['I II'] });
  put(110, YM, 'DRQ', 'Darque', 76.8, 8, [['VI', 325, 0, { term: 1 }], ['V', 300, 0, { term: 1 }], ['II', 381, 151], ['I', 381, 157, M], ['III', 475, 151]], { l: 'I', w: 110, vt: 110, W: ['I II V VI III'], E: ['I II III'] });
  put(80, YM, 'VCT', 'Viana do Castelo', 81.7, 8, [['V', 330, 0, { depot: 1 }], ['IV', 385, 0], ['I', 234, 220, M], ['II', 234, 220], ['III', 288, 220]], { l: 'I', w: 130, vt: 60, W: ['I II III IV V'], E: ['I II III IV V'] });
  put(80, YM, 'CRO', 'Carreço', 88.2, 8, [['I', 750, 0, M], ['II', 750, 0]], { l: 'I', w: 100, vt: 120, W: ['I II'], E: ['I II'] });
  put(280, YM, 'CAM', 'Caminha', 104.7, 8, [['I', 200, 80, M], ['II', 244, 143]], { l: 'I', w: 90, vt: 80, W: ['I II'], E: ['I II'] });
  put(170, YM, 'VNC', 'Vila Nova de Cerveira', 115.6, 8, [['I', 157, 96, M], ['II', 157, 85]], { l: 'I', w: 90, vt: 100, W: ['I II'], E: ['I II'] });
  put(80, YM, 'CVH', 'Carvalha', 121.0, 8, [['II', 750, 0], ['I', 874, 0, M], ['III', 750, 0]], { l: 'I', w: 100, vt: 120, W: ['I II III'], E: ['I II III'] });
  put(80, YM, 'SPT', 'São Pedro da Torre', 125.5, 8, [['I', 143, 150, M], ['II', 193, 150]], { l: 'I', w: 90, vt: 100, W: ['I II'], E: ['I II'] });
  put(60, YM, 'VLC', 'Valença', 129.8, 8, [['V', 184, 0], ['I', 345, 220, M], ['II', 263, 160], ['III', 315, 143]], { l: 'I', w: 130, vt: 50, W: ['I II III V'], E: ['I II III'] });

  // ── RAMAL DE BRAGA (via dupla) ───────────────────────────────────────────
  const YB = 600; cx = xNin;
  put(130, YB, 'ARE', 'Arentim', 44.4, 7, ...d2([781, 221], [783, 221], { vt: 140 }));
  put(90, YB, 'TAD', 'Tadim', 47.3, 7, [['R2', 482, 0, { term: 1 }], ['R1', 482, 0, { term: 1 }], ['I', 301, 221, M], ['II', 301, 221, M]], { c: 'II', dirMain: 1, w: 110, vt: 140, W: [['I R1 R2', 'II']], E: [['I', 'II']] });
  put(170, YB, 'BRG', 'Braga', 53.9, 7, [['I', 400, 220], ['II', 267, 220], ['III', 267, 220], ['IV', 267, 220], ['V', 230, 220], ['VI', 230, 220]], { c: 'IV', w: 130, vt: 50, W: [['III II I', 'IV V VI']] });

  // ── LINHA DE GUIMARÃES (via única) ───────────────────────────────────────
  const YG = 770; cx = xLsd;
  const s2 = (a, p) => [[['I', a, p, M], ['II', a, p]], { l: 'I', w: 90, vt: 80, W: ['I II'], E: ['I II'] }];
  put(110, YG, 'STS', 'Santo Tirso', 30.7, 6, ...s2(292, 156));
  put(50, YG, 'CNC', 'Caniços', 34.9, 6, ...s2(230, 151));
  put(50, YG, 'VAV', 'Vila das Aves', 38.0, 6, ...s2(234, 150));
  put(80, YG, 'LRD', 'Lordelo', 42.3, 6, ...s2(230, 150));
  put(110, YG, 'VZL', 'Vizela', 47.7, 6, ...s2(171, 154));
  put(110, YG, 'GMR', 'Guimarães', 56.0, 6, [['II', 240, 230], ['I', 302, 230, M], ['III', 215, 230], ['IV', 215, 230]], { l: 'I', w: 120, vt: 40, W: ['I II III IV'] });

  // ── LINHA DO DOURO ───────────────────────────────────────────────────────
  const YD = 1000; cx = xErm;
  put(190, YD, 'VAL', 'Valongo', 16.0, 9, [['I', 292, 230, M], ['II', 262, 230, M], ['III', 229, 230]], { c: 'II', dirMain: 1, w: 110, vt: 120, W: [['I', 'II III']], E: [['I', 'II III']] });
  put(80, YD, 'SPC', 'Terminal de São Martinho do Campo', 19.3, 9, [['SPC', 400, 0, { term: 1 }], ['I', 350, 0, M], ['II', 350, 0, M]], { c: 'II', dirMain: 1, w: 90, vt: 120, W: [['I SPC', 'II']], E: [['I', 'II']] });
  put(110, YD, 'RSB', 'Recarei-Sobreira', 25.3, 9, ...d2([409, 227], [409, 227], { vt: 120 }));
  put(80, YD, 'CET', 'Cête', 30.2, 9, [['I', 409, 326, M], ['II', 426, 231, M], ['III', 347, 231]], { c: 'II', dirMain: 1, w: 110, vt: 120, W: [['I', 'II III']], E: [['I', 'II III']] });
  put(50, YD, 'IRV', 'Irivo', 31.8, 9, [['Agremor', 245, 0, { term: 1 }], ['I', 245, 221, M], ['II', 245, 221, M]], { c: 'II', dirMain: 1, w: 90, vt: 120, W: [['I Agremor', 'II']], E: [['I', 'II']] });
  put(110, YD, 'PNF', 'Penafiel', 38.0, 9, [['V', 235, 0], ['IV', 238, 0], ['I', 341, 301, M], ['II', 341, 301, M], ['III', 328, 301]], { c: 'II', dirMain: 1, w: 120, vt: 120, W: [['I IV V', 'II III']], E: [['I IV V', 'II III']] });
  // Caíde: end of the double track
  put(110, YD, 'CAI', 'Caíde', 46.1, 9, [['III', 194, 152], ['I', 248, 235, M], ['II', 248, 220], ['IV', 194, 0]], { c: 'II', w: 120, vt: 90, W: [['I III', 'II IV']], E: ['I III II IV'] });
  const D2 = (gap, id, name, km, desk, roads, o) => put(gap, YD - 8, id, name, km, desk, roads, Object.assign({ l: 'I', w: 90, vt: 70, W: [roads.map(r => r[0]).sort((a, b) => (b === 'I') - (a === 'I')).join(' ')] }, { E: [roads.filter(r => !(r[3] && r[3].term)).map(r => r[0]).sort((a, b) => (b === 'I') - (a === 'I')).join(' ')] }, o || {}));
  D2(80, 'VLM', 'Vila Meã', 50.8, 9, [['I', 320, 150, M], ['II', 362, 150]]);
  D2(80, 'LVR', 'Livração', 55.3, 9, [['I', 340, 231, M], ['II', 340, 235]]);
  D2(50, 'MCN', 'Marco de Canaveses', 60.0, 9, [['II', 299, 150], ['I', 325, 150, M], ['III', 324, 150], ['IV', 165, 0]], { w: 120, vt: 60 });
  D2(50, 'JUN', 'Juncal', 64.9, 10, [['I', 359, 150, M], ['II', 359, 150]]);
  D2(80, 'MST', 'Mosteirô', 72.4, 10, [['I', 338, 150, M], ['II', 338, 150]]);
  D2(50, 'ARG', 'Aregos', 78.4, 10, [['I', 238, 150, M], ['II', 238, 150]]);
  D2(80, 'ERD', 'Ermida', 84.1, 10, [['I', 286, 150, M], ['II', 286, 150]]);
  D2(110, 'RED', 'Rede', 94.6, 10, [['I', 292, 150, M], ['II', 292, 150]]);
  D2(80, 'GOD', 'Godim', 101.8, 10, [['Cimpor', 183, 0, { term: 1 }], ['I', 264, 150, M], ['II', 265, 150]]);
  D2(50, 'RGA', 'Régua', 103.3, 10, [['X', 588, 0], ['II', 378, 200], ['I', 378, 200, M], ['III', 319, 200], ['IV', 320, 0], ['VI', 202, 0, { depot: 1 }]], { w: 130, vt: 50 });
  D2(80, 'CVL', 'Covelinhas', 112.2, 10, [['II', 271, 70, M], ['I', 115, 0]], { l: 'II', W: ['II I'], E: ['II I'], onePlat: 1 });
  D2(80, 'PNH', 'Pinhão', 126.8, 10, [['I', 266, 120, M], ['II', 234, 134], ['IV', 235, 0]]);
  D2(80, 'TUA', 'Tua', 139.7, 10, [['II', 274, 190], ['I', 319, 94, M], ['III', 363, 0]]);
  D2(110, 'VRG', 'Vargelas', 153.1, 10, [['I', 185, 68, M], ['II', 148, 0]], { onePlat: 1 });
  D2(110, 'POC', 'Pocinho', 171.5, 10, [['I', 281, 129, M], ['II', 246, 0], ['IV', 332, 0]], { onePlat: 1 });
  // beyond Pocinho: reopened line; the stations are the historical ones, their roads are assumed
  D2(60, 'COA', 'Côa', 180.6, 10, [['I', 280, 130, M], ['II', 280, 130]]);
  D2(80, 'ALM', 'Almendra', 191.8, 10, [['I', 280, 130, M], ['II', 280, 130]]);
  D2(60, 'BDA', 'Barca d’Alva', 199.5, 10, [['II', 280, 200], ['I', 300, 200, M], ['III', 280, 200], ['IV', 250, 0]], { w: 130, vt: 40, E: [] });

  // ── LINHA DO VOUGA (via métrica) ─────────────────────────────────────────
  const YV = 980; cx = S.AVR.x - 190;
  const V = (gap, id, name, km, roads, o) => put(gap, YV, id, name, km, 11, roads, Object.assign({ l: roads[0][0], w: 70, vt: 40, gauge: 'met', W: [roads.map(r => r[0]).join(' ')], E: [roads.map(r => r[0]).join(' ')] }, o || {}));
  V(0, 'AVV', 'Aveiro-Vouga', 95.8, [['VII', 116, 86], ['VIII', 116, 86]], { W: [] });
  V(85, 'EIX', 'Eixo', 89.1, [['I', 101, 70, M], ['II', 101, 70]]);
  V(60, 'EIR', 'Eirol', 84.9, [['I', 121, 94, M], ['II', 121, 94]]);
  V(170, 'AGD', 'Águeda', 74.6, [['II', 114, 98, M], ['III', 114, 98]]);
  V(140, 'MCA', 'Macinhata', 63.9, [['I', 99, 74, M], ['II', 99, 74]]);
  V(40, 'SNV', 'Sernada do Vouga', 61.7, [['I', 148, 41, M], ['II', 148, 41], ['S', 100, 0, { depot: 1 }]], { w: 90 });
  V(60, 'ABV', 'Albergaria-a-Velha', 54.9, [['II', 130, 50, M]]);
  V(110, 'PBP', 'Pinheiro da Bemposta', 43.6, [['I', 72, 51, M], ['II', 72, 51]]);
  V(110, 'OAZ', 'Oliveira de Azeméis', 32.7, [['I', 145, 37, M], ['II', 145, 37], ['III', 132, 0]]);
  V(110, 'SJM', 'São João da Madeira', 24.9, [['I', 150, 50, M], ['II', 150, 50]]);
  V(85, 'VFR', 'Vila da Feira', 19.5, [['II', 105, 45, M], ['III', 105, 45]]);
  V(140, 'PBR', 'Paços de Brandão', 9.0, [['I', 100, 50, M], ['II', 100, 67]]);
  V(140, 'ESV', 'Espinho-Vouga', 0.7, [['I', 136, 75, M], ['II', 136, 75]], { E: [] });

//@SOUTH2
  // ── lines ────────────────────────────────────────────────────────────────
  const s = S, ban = { ban: true };
//@LINES
  D(s.AVR, 0, s.CAC, 0, 200);
  D(s.CAC, 0, s.ETJ, 0, 200, [['Canelas', 283.4], ['Salreu', 284.8]]);
  D(s.ETJ, 0, s.EAM, 0, 200);
  D(s.EAM, 0, s.VLG, 0, 200, [['Avanca', 293.8]]);
  D(s.VLG, 0, s.OVR, 0, 180);
  D(s.OVR, 0, s.EMZ, 0, 160, [['Carvalheira - Maceda', 307.5], ['Cortegaça', 309.4]]);
  // from here to Nine every track is signalled both ways (via banalizada)
  D(s.EMZ, 0, s.GRJ, 0, 160, [['Paramos', 313.3], ['Silvalde', 315.0], ['Espinho', 316.8]], ban);
  D(s.GRJ, 0, s.FRN, 0, 160, [['Aguda', 321.8], ['Miramar', 323.8], ['Francelos', 325.4]], ban);
  D(s.FRN, 0, s.GAI, 0, 140, [['Valadares', 327.8], ['Madalena', 329.3], ['Coimbrões', 330.9]], ban);
  D(s.GAI, 0, s.GTR, 0, 80, [], ban);
  D(s.GTR, 0, s.CMP, 1, 80, [], { ban: true, kmA: 333.3, kmB: 336.1 });
  D(s.SB, 0, s.CMP, 0, 60, [], { ban: true, kmA: 2.6, kmB: 0, len: 2150, tunnel: true, via: [[portX(s.SB.ports.E[0]) + 60, YN - 190], [portX(s.CMP.ports.W[0]) - 60, s.CMP.tracks[6].y + 8]] });
  D(s.CMP, 0, s.CTM, 1, 90, [], { ban: true, kmA: 0, kmB: 2.4, sn: '' });
  // the underpass (passagem inferior) to the Leixões side of Contumil: single track
  sline(s.CMP, s.CMP.ports.E[1], s.CTM, s.CTM.ports.W[0], { v: 60, len: 2000, kmA: 0, kmB: 2.4, ha: 3, hb: 3, tunnel: true, via: [[portX(s.CMP.ports.E[0]) + 25, s.CMP.tracks[15].y], [portX(s.CTM.ports.W[1]) - 5, s.CTM.tracks[1].y]] });
  // quadruple track: the Minho pair on the coast side, the Douro pair inland
  const AS = [['Águas Santas - Palmilheira', 6.5]];
  D(s.CTM, 1, s.RTT, 0, 120, [], { ban: true, kind: 'M' });
  D(s.CTM, 2, s.RTT, 1, 120, [], { ban: true, kind: 'D', sn: 'd' });
  D(s.RTT, 0, s.ERM, 1, 120, AS, { ban: true, kind: 'M' });
  D(s.RTT, 1, s.ERM, 2, 120, AS, { ban: true, kind: 'D', sn: 'd' });
  D(s.ERM, 0, s.LEA, 0, 140, [['Travagem', 9.7]], { ban: true, via: [[xErm + 40, s.ERM.tracks[6].y + 8], [xErm + 160, YM]] });
  D(s.LEA, 0, s.SFR, 0, 140, [], ban);
  D(s.SFR, 0, s.SRM, 0, 140, [], ban);
  D(s.SRM, 0, s.SDO, 0, 140, [['Portela', 18.4]], ban);
  D(s.SDO, 0, s.LSD, 0, 140, [['Trofa', 22.4]], ban);
  D(s.LSD, 0, s.FML, 0, 140, [['Esmeriz', 29.0], ['Barrimau', 30.1]], ban);
  D(s.FML, 0, s.NIN, 0, 140, [['Mouquim', 34.9], ['Louro', 36.8]], ban);
  // Leixões
  const yS = s.SGM.tracks[2].y, xr = Math.max(portX(s.SGM.ports.E[1]), portX(s.CTM.ports.E[0])) + 70;
  sline(s.SGM, s.SGM.ports.E[1], s.CTM, s.CTM.ports.E[0], { v: 60, kmA: 6.3, kmB: 2.4, len: 3400, via: [[xr, yS], [xr, s.CTM.tracks[1].y]] });
  sline(s.SGM, s.SGM.ports.E[0], s.ERM, s.ERM.ports.W[0], { v: 50, kmA: 0, kmB: 3.8, len: 3400, ha: 3, via: [[xr + 40, YL], [portX(s.ERM.ports.W[0]) - 40, s.ERM.tracks[4].y]] });
  SL(s.SMI, s.SGM, 70, [['Hospital São João', 8.0]], { kmA: 10.0, kmB: 6.3 });
  SL(s.LCB, s.SMI, 70, [['Arroteia', 11.6]], { kmA: 13.1, kmB: 10.0 });
  SL(s.LXS, s.LCB, 60, [], { kmA: 21.0, kmB: 13.1 });
  // Minho Norte
  SL(s.NIN, s.MDS, 120, [['Carreira', 43.1]]);
  SL(s.MDS, s.BCL, 120);
  SL(s.BCL, s.TML, 120, [['Silva', 54.0], ['Carapeços', 57.2]]);
  SL(s.TML, s.BRS, 120, [['Durrães', 65.0]]);
  SL(s.BRS, s.DRQ, 120, [['Senhora das Neves', 69.8], ['Alvarães', 71.4]]);
  SL(s.DRQ, s.VCT, 80, [['Areia - Darque', 78.3]]);
  SL(s.VCT, s.CRO, 120, [['Areosa', 85.6]]);
  SL(s.CRO, s.CAM, 120, [['Carreço (apeadeiro)', 89.3], ['Afife', 91.8], ['Âncora-Praia', 96.5], ['Moledo do Minho', 100.8], ['Senhora da Agonia', 103.6]]);
  SL(s.CAM, s.VNC, 120, [['Seixas', 107.8], ['Esqueiro', 110.5], ['Gondarém', 113.4]]);
  SL(s.VNC, s.CVH, 120);
  SL(s.CVH, s.SPT, 120, [['Carvalha (apeadeiro)', 122.1]]);
  SL(s.SPT, s.VLC, 120);
  // Braga
  D(s.NIN, 1, s.ARE, 0, 140, [['Couto de Cambeses', 42.3]], { via: [[xNin + 40, s.NIN.tracks[2].y + 8], [xNin + 110, YB]] });
  D(s.ARE, 0, s.TAD, 0, 140, [['Ruilhe', 45.7]]);
  D(s.TAD, 0, s.BRG, 0, 140, [['Aveleda', 49.1], ['Mazagão', 50.3], ['Ferreiros', 51.8]]);
  // Guimarães
  sline(s.LSD, s.LSD.ports.E[1], s.STS, s.STS.ports.W[0], { v: 110, kmA: 25.5, kmB: 30.7, ha: 3, via: [[xLsd + 10, s.LSD.tracks[3].y], [xLsd + 80, YG]] });
  SL(s.STS, s.CNC, 110); SL(s.CNC, s.VAV, 110);
  SL(s.VAV, s.LRD, 110, [['Giesteira', 39.6]]);
  SL(s.LRD, s.VZL, 110, [['Cuca', 44.4], ['Pereirinhas', 46.0]]);
  SL(s.VZL, s.GMR, 110, [['Nespereira', 50.5], ['Covas', 53.2]]);
  // Douro
  D(s.ERM, 1, s.VAL, 0, 120, [['Cabêda', 10.4], ['Suzão', 14.3]], { via: [[xErm + 40, s.ERM.tracks[8].y + 8], [xErm + 160, YD]] });
  D(s.VAL, 0, s.SPC, 0, 120, [['São Martinho do Campo', 18.2]]);
  D(s.SPC, 0, s.RSB, 0, 120, [['Terronhas', 21.8], ['Trancoso', 23.4]]);
  D(s.RSB, 0, s.CET, 0, 120, [['Parada', 28.2]]);
  D(s.CET, 0, s.IRV, 0, 120);
  D(s.IRV, 0, s.PNF, 0, 120, [['Oleiros', 33.2], ['Paredes', 34.9]]);
  D(s.PNF, 0, s.CAI, 0, 120, [['Bustelo', 40.8], ['Meinedo', 43.1]]);
  SL(s.CAI, s.VLM, 90, [['Oliveira', 48.8]]);
  SL(s.VLM, s.LVR, 90, [['Recesinhos', 52.8]]);
  SL(s.LVR, s.MCN, 90);
  SL(s.MCN, s.JUN, 80);
  SL(s.JUN, s.MST, 80, [['Pala', 69.9]]);
  SL(s.MST, s.ARG, 80);
  SL(s.ARG, s.ERD, 80, [['Mirão', 81.7]]);
  SL(s.ERD, s.RED, 80, [['Porto Rei', 87.7], ['Barqueiros', 91.4]]);
  SL(s.RED, s.GOD, 80, [['Caldas de Moledo', 98.0]]);
  SL(s.GOD, s.RGA, 60);
  SL(s.RGA, s.CVL, 80, [['Bagaúste', 107.8]]);
  SL(s.CVL, s.PNH, 80, [['Ferrão', 119.2]]);
  SL(s.PNH, s.TUA, 80, [['São Mamede do Tua', 138.2]]);
  SL(s.TUA, s.VRG, 80, [['Alegria', 145.1], ['Ferradosa', 150.6]]);
  SL(s.VRG, s.POC, 80, [['Vesúvio', 158.4], ['Freixo de Numão', 163.0]]);
  SL(s.POC, s.COA, 80);
  SL(s.COA, s.ALM, 80, [['Castelo Melhor', 187.3]]);
  SL(s.ALM, s.BDA, 80);
  // Vouga
  SL(s.AVV, s.EIX, 50, [['Esgueira', 94.0], ['Azurva', 91.7]]);
  SL(s.EIX, s.EIR, 50, [['São João de Loure', 87.6]]);
  SL(s.EIR, s.AGD, 50, [['Taipa - Requeixo', 83.2], ['Travassô', 82.1], ['Cabanões', 80.6], ['Casal do Álvaro', 79.6], ['Oronhe', 78.5]]);
  SL(s.AGD, s.MCA, 50, [['Mourisca do Vouga', 70.9], ['Aguieira', 69.2], ['Valongo do Vouga', 67.3], ['Carvalhal da Portela', 66.2]]);
  SL(s.MCA, s.SNV, 40);
  SL(s.SNV, s.ABV, 40);
  SL(s.ABV, s.PBP, 40, [['Urgueiras', 53.2], ['Albergaria-a-Nova', 48.5], ['Branca', 45.9]]);
  SL(s.PBP, s.OAZ, 40, [['Figueiredo', 41.4], ['Travanca - Macinhata', 38.2], ['Ul', 35.2]]);
  SL(s.OAZ, s.SJM, 50, [['Santiago de Riba-Ul', 30.8], ['Couto de Cucujães', 28.6], ['Faria', 27.3]]);
  SL(s.SJM, s.VFR, 50, [['Arrifana', 23.5], ['Escapães', 21.5]]);
  SL(s.VFR, s.PBR, 50, [['Sanfins', 18.8], ['Cavaco', 16.7], ['São João de Ver', 14.1], ['Rio Meão', 11.0]]);
  SL(s.PBR, s.ESV, 50, [['Sampaio-Oleiros', 6.6], ['Lapa', 5.5], ['Monte de Paramos', 3.4], ['Silvalde-Vouga', 2.6]]);
  // Cacia logistics platform and the Porto de Aveiro branch (goods only)
  S.PCA = ST('PCA', 'Plataforma de Cacia', 280.0, 3, S.CAC.x - 330, YN - 190, [['R1', 630, 0], ['P3', 732, 0], ['P1', 775, 0, M], ['P2', 775, 0]], { l: 'P1', w: 130, vt: 50, W: ['P1 P2 P3 R1'], E: ['P1 P2 P3 R1'] });
  sline(S.PCA, S.PCA.ports.E[0], S.CAC, S.CAC.ports.W[1], { v: 60, len: 1500, kmA: 0, kmB: 1.6, hb: 3, via: [[portX(S.PCA.ports.E[0]) + 40, YN - 190], [portX(S.CAC.ports.W[1]) - 60, S.CAC.tracks[0].y]] });

  // ── boundaries ───────────────────────────────────────────────────────────
  boundary('PAV', '← Porto de Aveiro', S.PCA.ports.W[0], 'S', 'W', [], [portX(S.PCA.ports.W[0]) - 120, YN - 190], S.PCA);
  boundary('TUI', 'Tui · Vigo-Guixar →', s.VLC.ports.E[0], 'S', 'E', [], [portX(s.VLC.ports.E[0]) + 200, YM], s.VLC);

  for (const e of NET.edges) { const st = e.st ? NET.st[e.st] : e.ab ? NET.st[e.ab[0]] || NET.st[e.ab[1]] : null; e.gauge = st && st.gauge || 'ib'; const T = e.trk === undefined ? null : NET.trks[e.trk]; if (T && T.ban || e.st && NET.st[e.st].bi) e.bi = true; }
  // platform groups at Campanhã: long distance on V–IX, urbanos on I–IV and the bays, Leixões urbanos on VII–IX
  const g = (st, rd, cats) => { for (const t of S[st].tracks) if (rd.split(' ').includes(t.n)) t.e.grp = cats; };
  g('CMP', 'V VI', ['AP', 'IC', 'INT', 'IR', 'CRZ', 'ESP', 'REG']); g('CMP', 'VII VIII IX', ['AP', 'IC', 'INT', 'IR', 'CRZ', 'ESP', 'REG', 'URB']);
  g('CMP', 'I II III IV XII XIII XIV XV XVI', ['URB', 'REG', 'IR', 'ESP', 'CRZ']);
  // for orientation only: the river and names of works
  const xa = portX(s.GTR.ports.E[0]), xb = portX(s.CMP.ports.W[1]), xm = (xa + xb) / 2;
  NET.decor = {
    river: [[S.GAI.x2 + 70, YN - 78], [xm - 90, YN - 78], [xm, YN - 40], [xm + 4, YN + 150], [xm - 30, YN + 330]],
    labels: [['RIO DOURO', xm + 26, YN + 210, 'l'], ['Ponte de São João', xm - 18, YN + 70, 'r'], ['Passagem inferior', (portX(s.CMP.ports.E[0]) + portX(s.CTM.ports.W[1])) / 2, YN + 60, 'c'],
      ['Via quádrupla: par do Minho e par do Douro', (S.CTM.x2 + S.ERM.x1) / 2, S.CTM.tracks[8].y + 34, 'c'], ['Concordância de São Gemil', xr + 120, YL + 60, 'l'],
      ['Via banalizada Espinho – Nine: sinais nos dois sentidos em todas as vias', (S.EMZ.x + S.GAI.x) / 2, YN - 150, 'c'], ['Troço reaberto Pocinho – Barca d’Alva', (S.COA.x + S.ALM.x) / 2, YD - 70, 'c'], ['LINHA DO VOUGA · VIA MÉTRICA', (S.AVV.x + S.ESV.x) / 2, YV - 74, 'c']],
  };
  NET.dbg = { gV, gO, gA, gE, xCcm, xJbe };
  finalizePoints();
  NET.xings = flatCrossings();
}

</script>
