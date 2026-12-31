
'use strict';
// ─────────────────────────────────────────────────────────────────────────────
// UI — controls, panels, time–distance graph, input handling, main loop
// ─────────────────────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SPEEDS = [0, 1, 2, 5, 10, 30, 60];
initEngine();
initRender();
let SCNSEL = 'wk';
let tab = 'trains', logFilter = 'all', unseenAlarms = 0;

function locName(id) { return NET.loc[id] ? NET.loc[id].name : id; }
function shortName(n) { return String(n).replace(/^Porto /, '').replace(/^← /, '').replace(/ →$/, '').replace(' (terminal)', ''); }
function fmtDelay(d) { if (d == null) return ''; const m = Math.round(d / 60); return m <= 0 ? '0' : '+' + m; }
function delayCls(d) { return d >= 300 ? 'vlate' : d >= 120 ? 'late' : 'ontime'; }

// ── header ──────────────────────────────────────────────────────────────────
function buildHeader() {
  $('speeds').innerHTML = SPEEDS.map(s => `<button data-s="${s}">${s === 0 ? '❚❚' : s + '×'}</button>`).join('');
  $('speeds').onclick = e => { const b = e.target.closest('button'); if (!b) return; setSpeed(+b.dataset.s); };
  renderDesks();
}
function setSpeed(s) {
  if (s === 0) SIM.paused = true; else { SIM.paused = false; SIM.speed = s; }
  for (const b of $('speeds').children) b.classList.toggle('on', SIM.paused ? b.dataset.s === '0' : +b.dataset.s === SIM.speed);
}
function renderDesks() {
  $('desks').innerHTML = '<button class="desk" data-v="all">Rede completa</button>' + Object.entries(SIM.desks).map(([k, d]) =>
    `<button class="desk" data-v="${k}" title="${esc(d.name)}">M${k} ${esc(d.short)} <i class="${d.auto ? 'aut' : 'man'}" data-toggle="${k}" title="Alternar manual / ARS">${d.auto ? 'ARS' : 'MANUAL'}</i></button>`).join('');
}
$('desks').addEventListener('click', e => {
  const tg = e.target.closest('[data-toggle]');
  if (tg) { const d = SIM.desks[tg.dataset.toggle]; d.auto = !d.auto; log('info', `Mesa ${tg.dataset.toggle} (${d.name}) passou a ${d.auto ? 'ARS automático' : 'comando manual'}`); renderDesks(); return; }
  const b = e.target.closest('[data-v]'); if (!b) return;
  if (b.dataset.v === 'all') fitView(...VIEW.bounds); else fitView(...deskBox(+b.dataset.v));
});
function renderKpis() {
  const st = SIM.stats, pct = st.done ? Math.round(100 * st.punctual / st.done) : 100;
  const avg = st.done ? (st.delaySum / st.done / 60).toFixed(1) : '0.0';
  const k = (label, val, cls) => `<div class="kpi ${cls || ''}"><small>${label}</small><b>${val}</b></div>`;
  const moving = SIM.trains.filter(t => t.state !== 'term' && t.state !== 'base').length;
  const nb = socAtBase().length, soc = [`${nb}/${SOC.units.length} na base`, nb === SOC.units.length ? 'good' : nb ? '' : 'bad'];
  $('kpis').innerHTML = k('Em circulação', moving) + k('Socorro', soc[0], soc[1]) + k('Pontualidade', pct + '%', pct >= 90 ? 'good' : pct < 75 ? 'bad' : '') +
    k('Atraso médio', avg + ' min') + k('Ultrapassagens', st.pass) + k('Mudanças de linha', st.vias) + k('SPAD', st.spad, st.spad ? 'bad' : '') + k('Incidentes', st.incidents, st.incidents > 3 ? 'bad' : '');
}

// ── side panel ──────────────────────────────────────────────────────────────
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) showTab(b.dataset.tab); };
function showTab(t) {
  tab = t;
  for (const b of $('tabs').children) b.classList.toggle('on', b.dataset.tab === t);
  for (const p of ['trains', 'train', 'graph', 'log', 'help']) $('p-' + p).hidden = p !== t;
  if (t === 'log') { unseenAlarms = 0; $('alarms').hidden = true; }
  refreshPanel(true);
}
function refreshPanel(force) {
  if (tab === 'trains') renderTrainList();
  else if (tab === 'train') renderTrainCard();
  else if (tab === 'graph') drawGraph();
  else if (tab === 'log' && force) renderLog();
}
function nextInfo(t) {
  const tg = t.plan[t.state === 'dwell' ? t.pi + 1 : t.pi];
  if (t.state === 'base') return `Base de ${t.unit.name}`;
  if (t.shunt) { const ft = SIM.trains.find(x => x.id === t.shunt); return ft ? `ao ${ft.num}` : '—'; }
  if (t.state === 'swait') { const ft = SIM.trains.find(x => x.id === t.rescue); return ft ? `cantão do ${ft.num}` : '—'; }
  if (t.state === 'term') { const nx = t.svc.next && SIM.svcById[t.svc.next]; return nx ? `forma o ${nx.num} às ${hhmm(nx.plan[0].dep)}` : 'Terminou'; }
  if (!tg) return '—';
  return `${locName(tg.loc)} ${hhmm(tg.stop ? tg.t : tg.t)}`;
}
function stateText(t) {
  if (t.severe) return t.rescueReq ? 'Sem marcha · Socorro a caminho' : 'Sem marcha · pede Socorro';
  if (t.fault > 0) return 'Avariado';
  if (t.state === 'base') return 'De prevenção';
  if (t.state === 'swait') return 'Aguarda autorização de marcha';
  if (t.shunt) return 'Marcha de socorro à vista';
  if (t.manWait) return 'Manobra: aguarda linha livre';
  if (t.revAt) return 'Manobra de inversão';
  if (t.state === 'dwell') return 'Em paragem';
  if (t.state === 'term') return t.rescued ? 'Transbordo' : t.svc.next ? 'Estacionado' : 'Terminado';
  if (t.v < 0.3) return t.blockedBy === 'wrong' ? 'Itinerário errado' : t.blockedBy === 'sig' ? 'Retido em sinal' : 'Parado';
  return 'Em marcha';
}
function renderTrainList() {
  const rows = [];
  // trains on the move first (most late on top), then stabled sets, the Socorro at the bottom while on standby
  const rank = t => t.state === 'base' ? 2 : t.state === 'term' ? 1 : 0;
  const active = [...SIM.trains].sort((a, b) => rank(a) - rank(b) || liveDelay(b) - liveDelay(a) || a.num.localeCompare(b.num));
  for (const t of active) {
    const d = liveDelay(t);
    rows.push(`<tr class="row ${UI.selTrain === t ? 'sel' : ''}" data-t="${t.id}"><td class="num"><span class="tag ${CAT[t.cat].cls}">${t.cat}</span> ${t.num}</td>
      <td><div class="ell">${t.svc.title ? esc(t.svc.title) : `${esc(shortName(t.svc.from))} → ${esc(shortName(t.svc.to))}`}</div><div class="ell sub">${esc(t.svc.op || CAT[t.cat].op)} · ${stateText(t)} · ${Math.round(t.v * 3.6)} km/h · ${esc(nextInfo(t))}</div></td>
      <td class="t ${delayCls(d)}">${fmtDelay(d)}</td></tr>`);
  }
  const soon = SIM.svc.filter(s => !s.spawned && !s.linkedFrom && s.plan[0].t < SIM.t + 1800).slice(0, 14);
  for (const s of soon) {
    const late = SIM.t > s.plan[0].dep ? SIM.t - s.plan[0].dep : 0;
    rows.push(`<tr class="future"><td class="num"><span class="tag ${CAT[s.cat].cls}">${s.cat}</span> ${s.num}</td><td><div class="ell">${s.title ? esc(s.title) : `${esc(shortName(s.from))} → ${esc(shortName(s.to))}`}</div><div class="ell sub">${s.origin === 'bound' ? 'Entrada' : 'Partida'} prevista ${hhmm(s.plan[0].dep)}</div></td><td class="t ${late ? 'late' : ''}">${late ? fmtDelay(late) : ''}</td></tr>`);
  }
  $('p-trains').innerHTML = `<table class="fixed"><colgroup><col style="width:92px"><col><col style="width:44px"></colgroup><thead><tr><th>Comboio</th><th>Percurso · estado</th><th>Atr.</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
}
$('p-trains').onclick = e => { const r = e.target.closest('tr[data-t]'); if (!r) return; const t = SIM.trains.find(x => x.id === +r.dataset.t); if (t) { selectTrain(t); centerOn(t); } };

function selectTrain(t) { UI.selTrain = t; showTab('train'); }
function centerOn(t) { if (VIEW.z < 0.9) zoomTo(1.1, VIEW.W / 2, VIEW.H / 2); const h = headInfo(t); VIEW.x = h.x; VIEW.y = h.y; }
function onContra(t) { const h = t.path[t.path.length - 1], T = E(h.e).trk === undefined ? null : NET.trks[E(h.e).trk]; return !!(T && T.ban && h.d !== T.pref); }
function renderTrainCard() {
  const t = UI.selTrain;
  if (!t || !SIM.trains.includes(t)) { $('p-train').innerHTML = '<p class="sec">Nenhum comboio selecionado</p><p style="color:var(--ink-dim)">Clique no descritor de um comboio no quadro ou na lista de comboios.</p>'; return; }
  const c = CAT[t.cat], d = liveDelay(t);
  const sig = t.nextSig >= 0 ? S(t.nextSig) : null;
  const canAuth = sig && sig.aspect === 0 && t.nextSigDist < 350 && t.authSig !== sig.id;
  const rows = t.plan.map((p, i) => {
    const L = NET.loc[p.loc], cur = i === (t.state === 'dwell' ? t.pi : t.pi);
    const real = p.aarr ?? p.apass ?? (i === 0 ? p.adep : null), dep = p.adep;
    const dd = p.adep != null ? p.adep - p.dep : real != null ? real - p.t : null;
    const label = (p.stop ? esc(L.name) : `<i style="color:var(--ink-faint)">${esc(L.name)}</i>`) + (p.rev ? ' <span class="late">⇄ inversão de marcha</span>' : '') + (p.via ? ` <span class="sub">linha ${p.via}${p.viaReal ? ` → <span class="late">${p.viaReal}</span>` : ''}</span>` : '');
    return `<tr class="${i < t.pi ? '' : 'future'} ${cur ? 'sel' : ''}"><td>${label}${p.missed ? ' <span class="vlate">✕ paragem falhada</span>' : ''}</td>
      <td class="t">${i === 0 ? '' : hhmm(p.t)}</td><td class="t">${p.stop && i < t.plan.length - 1 ? hhmm(p.dep) : p.stop ? '' : '|'}</td>
      <td class="t">${real != null ? hhmm(real) : ''}${dep != null && p.stop ? '/' + hhmm(dep) : ''}</td><td class="t ${dd != null ? delayCls(dd) : ''}">${dd != null ? fmtDelay(dd) : ''}</td></tr>`;
  }).join('');
  $('p-train').innerHTML = `<div class="card"><h3><span class="tag ${c.cls}">${t.cat}</span>${t.num}</h3>
    <div style="color:var(--ink-dim)">${esc(t.svc.op || c.op)} · ${esc(t.svc.line || c.label)} · ${t.svc.title ? esc(t.svc.title) : `${esc(shortName(t.svc.from))} → ${esc(shortName(t.svc.to))}`}</div>
    <div class="kv"><span>Estado</span><span>${stateText(t)}</span><span>Velocidade</span><span>${Math.round(t.v * 3.6)} km/h (máx ${Math.round(t.vmax * 3.6)})</span>
    <span>Composição</span><span>${t.len} m${t.len > CAT[t.cat].len * 1.5 ? ' · dupla' : ''}</span><span>Posição</span><span>km ${trainKm(t).toFixed(2)}</span>
    <span>Próximo sinal</span><span>${sig ? `${esc(sig.name)} · ${['paragem', 'aviso', 'via livre'][sig.aspect]} · ${Math.round(t.nextSigDist)} m` : '—'}</span>
    ${onContra(t) ? '<span>Via</span><span class="late">circula pela via contrária</span>' : ''}
    <span>Atraso</span><span class="${delayCls(d)}">${fmtDelay(d)} min</span>
    ${t.svc.next ? `<span>Rotação</span><span>forma o ${esc(t.svc.next)}</span>` : ''}
    ${t.svc.split ? `<span>Desacoplamento</span><span>${t.splitDone ? 'feito' : 'à chegada · cauda → ' + esc(SIM.svcById[t.svc.split] ? SIM.svcById[t.svc.split].to : '')}</span>` : ''}
    ${t.svc.attach ? `<span>Acoplamento</span><span>ao ${esc(t.svc.attach)} em ${esc(t.svc.to)}</span>` : ''}
    ${t.revAt ? `<span>Manobra</span><span>${t.manWait ? 'aguarda linha contígua livre' : 'inversão de marcha até às ' + hhmm(t.revAt)}</span>` : ''}
    ${t.rescued ? '<span>Socorro</span><span>acoplado · máx. 50 km/h</span>' : ''}</div>
    <div class="btns"><button class="btn" data-act="center">Centrar no quadro</button>
    ${canAuth ? `<button class="btn warn" data-act="auth">Autorizar a passagem do ${esc(sig.name)} fechado</button>` : ''}
    ${t.svc.attach && t.state === 'run' && t.v < 0.5 && !t.shunt ? '<button class="btn warn" data-act="attach">Autorizar manobra de acoplamento</button>' : ''}
    ${t.severe && !t.rescueReq ? '<button class="btn warn" data-act="rescue">Pedir o Socorro</button>' : ''}
    ${t.severe && !shuntingTo(t) && findAssistant(t) ? `<button class="btn warn" data-act="assist">Socorro pelo ${esc(findAssistant(t).x.num)}</button>` : ''}
    ${t.state === 'swait' ? '<button class="btn warn" data-act="approach">Autorizar marcha de socorro</button>' : ''}</div></div>
    <p class="sec">Horário</p><table><thead><tr><th>Local</th><th>Cheg.</th><th>Part.</th><th>Real</th><th>Δ</th></tr></thead><tbody>${rows}</tbody></table>`;
}
$('p-train').onclick = e => {
  const b = e.target.closest('[data-act]'); const t = UI.selTrain; if (!b || !t) return;
  if (b.dataset.act === 'center') centerOn(t);
  if (b.dataset.act === 'auth') authorize(t, S(t.nextSig));
  if (b.dataset.act === 'rescue') { requestRescue(t); refreshPanel(true); }
  if (b.dataset.act === 'assist') { assist(t); refreshPanel(true); }
  if (b.dataset.act === 'approach') { tryApproach(t, true); refreshPanel(true); }
  if (b.dataset.act === 'attach') { tryAttach(t, true); refreshPanel(true); }
};
function authorize(t, s) {
  t.authSig = s.id;
  log('info', `Autorização ao ${t.num} para ultrapassar o ${s.name} fechado, em marcha à vista (máx. 30 km/h)`, t);
  refreshPanel(true);
}

// ── log ─────────────────────────────────────────────────────────────────────
const LOGF = [['all', 'Tudo'], ['alarm', 'Alarmes'], ['radio', 'Rádio solo-comboio'], ['warn', 'Avisos']];
$('logf').innerHTML = LOGF.map(([k, l]) => `<button class="chip ${k === 'all' ? 'on' : ''}" data-f="${k}">${l}</button>`).join('');
$('logf').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; logFilter = b.dataset.f; for (const c of $('logf').children) c.classList.toggle('on', c === b); renderLog(); };
function renderLog() {
  $('log').innerHTML = SIM.log.filter(l => logFilter === 'all' || l.sev === logFilter).slice(0, 250)
    .map(l => `<li class="${l.sev}"><time>${hhmm(l.t)}</time><span>${esc(l.msg)}</span></li>`).join('');
}
let toastTimer = 0;
function onLog(l) {
  if (tab === 'log') renderLog();
  if (l.sev === 'alarm' || l.sev === 'radio') {
    if (tab !== 'log' && l.sev === 'alarm') { unseenAlarms++; $('alarms').textContent = unseenAlarms; $('alarms').hidden = false; }
    const el = $('toast'); el.textContent = `${hhmm(l.t)}  ${l.msg}`; el.className = 'toast' + (l.sev === 'radio' ? ' radio' : ''); el.style.display = 'block';
    toastTimer = performance.now() + 7000;
  }
}
function onTrainGone(t) { if (UI.selTrain === t) UI.selTrain = null; }
function onTrainRenumber() { }

// ── time–distance graph (gráfico de circulação) ─────────────────────────────
const corridorPos = cor => { let d = 0; return cor.map((x, i) => (i && (d += Math.abs(x.kmIn - cor[i - 1].kmOut)), { loc: x.loc, pos: d })); };
const GCOR = {
  BRG: ['Minho e Braga · São Bento – Campanhã – Ermesinde – Nine – Braga', ['SB', 'CMP', 'ERM', 'NIN', 'BRG']],
  AVR: ['Linha do Norte · Campanhã – Espinho – Ovar – Aveiro', ['CMP', 'GAI', 'OVR', 'AVR']],
  MINHO: ['Minho Norte · Nine – Barcelos – Viana do Castelo – Valença', ['NIN', 'BCL', 'VCT', 'VLC']],
  GMR: ['Guimarães · Ermesinde – Lousado – Santo Tirso – Guimarães', ['ERM', 'LSD', 'GMR']],
  DOURO: ['Douro urbano · Campanhã – Ermesinde – Penafiel – Marco', ['CMP', 'ERM', 'PNF', 'MCN']],
  ALTO: ['Alto Douro · Marco – Régua – Pocinho – Barca d’Alva', ['MCN', 'RGA', 'POC', 'BDA']],
  LXS: ['Leixões · Campanhã – São Gemil – Leça do Balio – Leixões', ['CMP', 'CTM', 'SGM', 'LXS']],
  VOUGA: ['Vouga · Aveiro-Vouga – Águeda – Sernada', ['AVV', 'AGD', 'SNV']],
  VOUGAN: ['Vouga · Espinho-Vouga – Oliveira de Azeméis – Sernada', ['ESV', 'OAZ', 'SNV']],
};
$('gcor').innerHTML = Object.entries(GCOR).map(([k, [label]]) => `<option value="${k}">${esc(label)}</option>`).join('');
$('gcor').onchange = () => drawGraph();
function drawGraph() {
  const g = $('graph'), r = g.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  if (!r.width) return;
  g.width = r.width * dpr; g.height = r.height * dpr;
  const c = g.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const W = r.width, H = r.height, L = 96, R = 8, Tp = 18, B = 22;
  c.fillStyle = '#04070c'; c.fillRect(0, 0, W, H);
  const cor = corridorPos(corridor(GCOR[$('gcor').value][1])), POS = new Map();
  for (const x of cor) if (!POS.has(x.loc)) POS.set(x.loc, x.pos);
  const inCor = new Set(POS.keys()), k0 = 0, k1 = cor[cor.length - 1].pos || 1;
  const t0 = SIM.t - 4500, t1 = SIM.t + 2700;
  const X = t => L + (t - t0) / (t1 - t0) * (W - L - R), Y = k => Tp + (k - k0) / (k1 - k0) * (H - Tp - B);
  c.font = "500 10px 'Barlow', sans-serif"; c.textBaseline = 'middle';
  let lastY = -99;
  for (const x of cor) {
    const Lc = NET.loc[x.loc]; if (Lc.type === 'halt') continue;
    const y = Y(x.pos); c.strokeStyle = '#17222e'; c.lineWidth = 1; c.beginPath(); c.moveTo(L, y); c.lineTo(W - R, y); c.stroke();
    if (y - lastY < 11) continue; lastY = y;
    c.fillStyle = '#8394a6'; c.textAlign = 'right'; c.fillText(Lc.name.replace(/^Porto (?!São)/, '').replace(/^Vila Nova de /, '').slice(0, 17), L - 5, y);
  }
  c.textAlign = 'center'; c.fillStyle = '#56677a'; c.font = "500 10px 'IBM Plex Mono', monospace";
  const step = W > 520 ? 900 : 1800;
  for (let t = Math.ceil(t0 / step) * step; t < t1; t += step) { const x = X(t); c.strokeStyle = '#121b26'; c.beginPath(); c.moveTo(x, Tp); c.lineTo(x, H - B); c.stroke(); c.fillText(hhmm(t), x, H - 9); }
  c.save(); c.beginPath(); c.rect(L, Tp - 4, W - L - R, H - Tp - B + 8); c.clip();
  for (const s of SIM.svc) {
    const pts = s.plan.filter(p => inCor.has(p.loc)); if (pts.length < 2) continue;
    if (pts[pts.length - 1].t < t0 || pts[0].t > t1) continue;
    const col = COL[CAT[s.cat].cls];
    c.strokeStyle = col; c.globalAlpha = 0.45; c.lineWidth = 1; c.setLineDash([4, 3]); c.beginPath();
    pts.forEach((p, i) => { const y = Y(POS.get(p.loc)); if (i === 0) c.moveTo(X(p.dep), y); else { c.lineTo(X(p.t), y); if (p.dep !== p.t) c.lineTo(X(p.dep), y); } });
    c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
    // actual
    const act = [];
    for (const p of pts) { const y = Y(POS.get(p.loc)); const a = p.aarr ?? p.apass; if (a != null) act.push([X(a), y]); if (p.adep != null) act.push([X(p.adep), y]); }
    const t = s.train;
    if (t && SIM.trains.includes(t) && t.svc === s) {
      const tg = t.plan[t.pi];
      // running: interpolate between the last place passed and the next one by distance along the line
      if (act.length && (t.state !== 'run' || (tg && inCor.has(tg.loc)))) {
        let y = act[act.length - 1][1];
        if (t.state === 'run' && tg && t.pi > 0) { const pv = t.plan[t.pi - 1], a = trainKm(t), ka = NET.loc[pv.loc].km, kb = NET.loc[tg.loc].km, f = Math.abs(kb - ka) > 0.01 ? Math.min(1, Math.max(0, (a - ka) / (kb - ka))) : 0;
          if (inCor.has(pv.loc)) y = Y(POS.get(pv.loc) + (POS.get(tg.loc) - POS.get(pv.loc)) * f); }
        act.push([X(SIM.t), y]);
      }
    }
    if (act.length > 1) { c.strokeStyle = col; c.lineWidth = 2.2; c.beginPath(); act.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
    const lp = act.length ? act[act.length - 1] : null;
    if (lp && act.length > 1) { c.fillStyle = col; c.font = "600 9.5px 'IBM Plex Mono', monospace"; c.textAlign = 'left'; c.fillText(s.num, lp[0] + 3, lp[1] - 6); }
  }
  c.restore();
  c.strokeStyle = '#ffc93a'; c.lineWidth = 1; c.beginPath(); c.moveTo(X(SIM.t), Tp - 6); c.lineTo(X(SIM.t), H - B); c.stroke();
}

// ── help ────────────────────────────────────────────────────────────────────
$('p-help').innerHTML = `
<p class="sec">Estabelecer itinerários</p>
<p><b>Clique num sinal principal</b> (com mastro) para o escolher como sinal de origem. Os destinos possíveis ficam marcados com um anel ciano. <b>Clique no sinal de destino</b> ou na linha de destino para estabelecer o itinerário: as agulhas movem-se, a via fica verde e o sinal abre.</p>
<p>Os itinerários libertam-se por troços à medida que o comboio avança. Com o <b>botão direito</b> sobre um sinal pode anular o itinerário (com temporização se houver um comboio em aproximação), torná-lo permanente ou autorizar um comboio parado a ultrapassá-lo.</p>
<p class="sec">O quadro</p>
<p>Aveiro e o sul ficam à esquerda; o Porto ao centro. Ao meio, da esquerda para a direita: a <b>Linha do Norte</b>, a ponte sobre o Douro, Campanhã, Contumil e Ermesinde. Daí a <b>Linha do Minho</b> sobe para Nine, Viana e Valença; por baixo dela ficam o <b>Ramal de Braga</b> e a <b>Linha de Guimarães</b>. A <b>Linha do Douro</b> desce e segue até ao Pocinho e a Barca d’Alva. Ao afastar o zoom, o quadro estica na vertical para as linhas não se colarem. A <b>Linha do Vouga</b>, de via métrica e sem ligação à restante rede, está na faixa inferior.</p>
<p>As linhas de cada estação têm o nome e o <b>comprimento útil</b> do Diretório da Rede 2028. Um comboio comprido não entra numa linha curta: um mercadorias de 460 m passa direto em General Torres (216 m) ou não sai da estação anterior.</p>
<p class="sec">Via banalizada</p>
<p>De Espinho a Nine, incluindo o ramal de São Bento, <b>cada via tem sinais nos dois sentidos</b>. As setas mostram para que lado está orientado o cantonamento: azul no sentido habitual, <b>laranja em contravia</b>. Os sinais do sentido oposto ficam apagados (cinzentos).</p>
<p>Para <b>ultrapassar</b>: escolha o sinal de saída e, como destino, a outra via. A orientação só muda com a via toda livre até à estação seguinte. Nas mesas em ARS o sistema usa a via contrária sozinho, quando um comboio mais rápido ganha tempo e ninguém vem em sentido oposto.</p>
<p class="sec">Contumil – Ermesinde, quatro vias</p>
<p>O <b>par do Minho</b> fica em cima e o <b>par do Douro</b> em baixo. As quatro vias são banalizadas. As agulhas de Contumil, <b>Rio Tinto</b> e Ermesinde permitem passar de um par ao outro. Contumil é da mesa 1; Rio Tinto e Ermesinde são da mesa 5.</p>
<p class="sec">Via única</p>
<p>Nine – Valença, Lousado – Guimarães, Caíde – Barca d’Alva e o Vouga são de via única: os comboios cruzam nas estações. <b>Não encha uma estação de cruzamento</b> de duas linhas com dois comboios no mesmo sentido, porque o terceiro, em sentido contrário, já não passa. Covelinhas, Vargelas e Pocinho só têm um cais: dois comboios de passageiros não cruzam lá. O gráfico mostra os cruzamentos previstos.</p>
<p class="sec">Inversões de marcha</p>
<p>Não há concordâncias em Ermesinde, Lousado nem Nine. O IR Pocinho – Valença <b>inverte em Ermesinde</b>, o IR Guimarães – Viana em <b>Lousado</b>, e o IR Braga – Vigo e os urbanos Braga – Viana em <b>Nine</b>. O maquinista muda de cabine; nos comboios com locomotiva esta dá a volta, o que demora cerca de 10 minutos.</p>
<p class="sec">Linhas de cais</p>
<p>Em Campanhã, São Bento, Nine, Braga e nas outras estações com várias linhas cada comboio tem uma <b>linha prevista</b>. Se entrar por outra regista-se uma <b>mudança de linha</b> (conta no relatório). Em São Bento as linhas II a V só têm 125 m: uma composição dupla cabe à justa.</p>
<p class="sec">Mercadorias</p>
<p>Do porto de <b>Leixões</b> para o sul, para Tui e para os terminais: Cimpor e Siderurgia em Leandro, Tadim, Darque, São Martinho do Campo, Irivo e Godim. Da <b>Plataforma de Cacia</b> para o Porto de Aveiro, Leixões e Darque. Os números e as horas destes comboios são inventados.</p>
<p class="sec">Socorro</p>
<p>Há seis unidades de socorro: <b>Contumil, Ovar, Nine, Viana do Castelo, Régua</b> e, na via métrica, <b>Sernada</b>. Uma avaria grave deixa o comboio <b>sem marcha</b>: abra o horário e clique em <b>Pedir o Socorro</b>. Sai a base mais próxima com caminho livre. Ao chegar, <b>Autorizar marcha de socorro</b>: avança à vista, mesmo em contravia, e acopla. Nas mesas em ARS tudo é automático.</p>
<p class="sec">Rotações</p>
<p>Um comboio que termina e faz depois outro serviço a partir da mesma estação fica <b>estacionado</b> na linha de chegada até à partida. Escolha uma linha de onde possa sair para o próximo destino.</p>
<p class="sec">Avarias</p>
<p><b>Falsa ocupação de CDV</b>: o sinal em retaguarda fica fechado. Abra o horário do comboio parado e clique em <b>Autorizar a passagem</b>; segue à vista a 30 km/h. <b>Agulha sem controlo</b>: só aceita itinerários na posição em que ficou.</p>
<p class="sec">O que é real e o que é assumido</p>
<p><b>Real:</b> estações, linhas, comprimentos úteis e plataformas, do Diretório da Rede 2028 da IP; comboios de passageiros do horário da CP.</p>
<p><b>Assumido:</b> a posição das agulhas, deduzida dos comprimentos das linhas; as estações e os tempos depois do Pocinho; os horários entre Marco e Régua, que em 2026 é feito de autocarro; as mercadorias, os cruzeiros e os comboios históricos; e os serviços acrescentados (Gaia – Barcelos, Braga – Viana e os três InterRegionais novos). Isto é um jogo, sem ligação à IP nem à CP.</p>
<p class="sec">Atalhos</p>
<p><kbd>Espaço</kbd> pausa · <kbd>1</kbd>–<kbd>6</kbd> velocidade · <kbd>Esc</kbd> cancela a seleção · roda do rato: zoom · arrastar: deslocar</p>
<p class="sec">Legenda</p>
<div class="legend">
<i style="background:${COL.idle}"></i><span>Via livre</span>
<i style="background:${COL.idleBi}"></i><span>Via livre, banalizada</span>
<i style="background:${COL.idleMet}"></i><span>Via métrica (Vouga)</span>
<i style="background:${COL.route}"></i><span>Itinerário estabelecido e encravado</span>
<i style="background:${COL.occ}"></i><span>Circuito de via ocupado</span>
<i style="background:${COL.fail}"></i><span>Circuito avariado (falsa ocupação)</span>
<i class="dot" style="background:${COL.grn}"></i><span>Sinal: via livre</span>
<i class="dot" style="background:${COL.yel}"></i><span>Sinal: aviso</span>
<i class="dot" style="background:${COL.red}"></i><span>Sinal: paragem</span>
<i class="dot" style="background:${COL.dark}"></i><span>Sinal apagado: via orientada ao contrário</span>
<i style="background:${COL.urb}"></i><span>Urbanos (CP)</span>
<i style="background:${COL.reg}"></i><span>Regionais (CP)</span>
<i style="background:${COL.ir}"></i><span>InterRegionais (CP)</span>
<i style="background:${COL.ap}"></i><span>Alfa Pendular (CP)</span>
<i style="background:${COL.ld}"></i><span>Intercidades (CP)</span>
<i style="background:${COL.int}"></i><span>Celta, Porto – Vigo (CP e Renfe)</span>
<i style="background:${COL.crz}"></i><span>Especiais de cruzeiro do Douro</span>
<i style="background:${COL.vg}"></i><span>Regionais do Vouga</span>
<i style="background:${COL.esp}"></i><span>Comboios históricos</span>
<i style="background:${COL.merc}"></i><span>Mercadorias (Medway, Captrain e outros)</span>
<i style="background:${COL.vac}"></i><span>Marchas em vazio</span>
<i style="background:${COL.soc}"></i><span>Socorro (IP)</span>
<i style="background:${COL.shunt}"></i><span>Via reservada para manobra ou marcha de socorro</span>
<i style="background:${COL.river}"></i><span>Rio Douro (referência)</span>
</div>`;

// ── canvas input ────────────────────────────────────────────────────────────
const ptrs = new Map(); let drag = null, pinch = null;
function updateHint() {
  let h;
  if (UI.entry !== null) h = `Sinal de entrada <b>${esc(S(UI.entry).name)}</b> — clique no destino (anel ciano) · <kbd>Esc</kbd> cancela`;
  else h = `Clique num <b>sinal principal</b> para iniciar um itinerário · clique numa <b>agulha</b> para a manobrar · clique direito para mais ações`;
  $('hint').innerHTML = h;
}
cv.addEventListener('pointerdown', e => {
  cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.offsetX, e.offsetY]);
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: VIEW.z }; drag = null; }
  else if (e.button === 0) drag = { x: e.offsetX, y: e.offsetY, vx: VIEW.x, vy: VIEW.y, moved: false };
});
cv.addEventListener('pointermove', e => {
  UI.mouse = [e.offsetX, e.offsetY];
  if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, [e.offsetX, e.offsetY]);
  if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; zoomTo(pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); return; }
  if (drag) {
    const dx = e.offsetX - drag.x, dy = e.offsetY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
    if (drag.moved) { VIEW.x = drag.vx - dx / VIEW.z; VIEW.y = drag.vy - dy / VIEW.z; }
  }
  // route preview
  UI.hoverRoute = null;
  if (UI.entry !== null) { const m = matchRoutes(e.offsetX, e.offsetY); if (m.length) UI.hoverRoute = m[0]; }
  cv.style.cursor = drag && drag.moved ? 'grabbing' : (hitSignal(e.offsetX, e.offsetY, true) || hitTrain(e.offsetX, e.offsetY) || hitPoint(e.offsetX, e.offsetY)) ? 'pointer' : 'crosshair';
});
cv.addEventListener('pointerup', e => {
  ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null;
  if (drag && !drag.moved && e.button === 0) onClick(e.offsetX, e.offsetY);
  drag = null;
});
cv.addEventListener('wheel', e => {
  e.preventDefault();
  zoomTo(VIEW.z * Math.exp(-e.deltaY * 0.0015), e.offsetX, e.offsetY);
}, { passive: false });
cv.addEventListener('contextmenu', e => { e.preventDefault(); openCtx(e.offsetX, e.offsetY); });
$('mini').addEventListener('click', e => { const m = mini._map; if (!m) return; const r = mini.getBoundingClientRect(), d = VIEW.dpr; VIEW.x = m.x0 + (e.clientX - r.left) * d / m.k; VIEW.y = (m.y0 + (e.clientY - r.top) * d / m.ky) * VIEW.k; });
document.addEventListener('keydown', e => {
  if (e.target.closest('input,select')) return;
  if (e.key === 'Escape') { UI.entry = null; UI.hoverRoute = null; hideCtx(); updateHint(); }
  else if (e.key === ' ') { e.preventDefault(); setSpeed(SIM.paused ? SIM.speed : 0); }
  else if (/^[1-6]$/.test(e.key)) setSpeed(SPEEDS[+e.key]);
});

function matchRoutes(sx, sy) {
  if (UI.entry === null) return [];
  const routes = S(UI.entry).routes.map(id => ROUTES[id]);
  let m = [];
  const sig = hitSignal(sx, sy); if (sig) m = routes.filter(r => r.exit === sig.id);
  if (!m.length) { const nid = hitExitNode(sx, sy); if (nid !== null) m = routes.filter(r => r.exit < 0 && r.endNode === nid); }
  if (!m.length) { const ed = hitEdge(sx, sy); if (ed) { m = routes.filter(r => r.last.e === ed.id); if (!m.length && ed.ab) m = routes.filter(r => r.edges.some(x => x.e === ed.id)); } } // the line itself will do when the next signal is far away
  return m.sort((a, b) => (canSet(a) ? 1 : 0) - (canSet(b) ? 1 : 0) || a.div - b.div);
}
function onClick(sx, sy) {
  hideCtx();
  if (UI.entry !== null) {
    const m = matchRoutes(sx, sy);
    if (m.length) { setRoute(m[0]); UI.entry = null; UI.hoverRoute = null; updateHint(); return; }
    const sig = hitSignal(sx, sy, true);
    if (sig && sig.id !== UI.entry && sig.routes.length) { UI.entry = sig.id; updateHint(); return; }
    UI.entry = null; UI.hoverRoute = null; updateHint(); return;
  }
  const sig = hitSignal(sx, sy, true);
  if (sig && sig.routes.length) { UI.entry = sig.id; updateHint(); return; }
  const t = hitTrain(sx, sy); if (t) { selectTrain(t); return; }
  const p = hitPoint(sx, sy); if (p) { movePoint(p); return; }
}
function hideCtx() { $('ctx').style.display = 'none'; }
function openCtx(sx, sy) {
  const items = []; let title = '';
  const sig = hitSignal(sx, sy), t = hitTrain(sx, sy), p = !sig && !t ? hitPoint(sx, sy) : null;
  if (sig) {
    title = `Sinal ${sig.name}${sig.kind === 'auto' ? ' (automático)' : ''}`;
    if (sig.kind === 'main') {
      items.push(['Estabelecer itinerário a partir daqui', () => { UI.entry = sig.id; updateHint(); }, !sig.routes.length]);
      items.push(['Anular itinerário', () => cancelRoute(sig), !sig.route]);
      items.push([sig.fleet ? 'Desligar itinerário permanente' : 'Itinerário permanente (fleeting)', () => { sig.fleet = !sig.fleet; }, !sig.route && !sig.fleet]);
    }
    for (const tr of SIM.trains.filter(x => x.nextSig === sig.id && x.nextSigDist < 350 && sig.aspect === 0 && x.authSig !== sig.id))
      items.push([`Autorizar ${tr.num} a ultrapassar fechado`, () => authorize(tr, sig)]);
  } else if (t) {
    title = `Comboio ${t.num}`;
    items.push(['Ver horário', () => selectTrain(t)]);
    const s = t.nextSig >= 0 ? S(t.nextSig) : null;
    items.push([s ? `Autorizar passagem do ${s.name}` : 'Autorizar passagem de sinal', () => authorize(t, s), !(s && s.aspect === 0 && t.nextSigDist < 350 && t.authSig !== s.id)]);
    if (t.severe) items.push(['Pedir Socorro (base mais próxima)', () => requestRescue(t), !!t.rescueReq]);
    if (t.severe) items.push(['Socorro pelo comboio seguinte', () => assist(t), shuntingTo(t)]);
    if (t.cat === 'SOC') items.push(['Autorizar marcha de socorro', () => tryApproach(t, true), t.state !== 'swait']);
  } else if (p) {
    title = `Agulha ${p.pname} — ${p.pos === 'N' ? 'normal' : 'inversa'}${p.lock ? ' · encravada' : ''}${p.fail ? ' · AVARIADA' : ''}`;
    items.push([`Manobrar para ${p.pos === 'N' ? 'inversa' : 'normal'}`, () => movePoint(p), !!(p.lock || p.fail)]);
  } else return;
  const el = $('ctx');
  el.innerHTML = `<header>${esc(title)}</header>` + items.map((it, i) => `<button data-i="${i}" ${it[2] ? 'disabled' : ''}>${esc(it[0])}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || b.disabled) return; items[+b.dataset.i][1](); hideCtx(); refreshPanel(true); };
  el.style.display = 'block';
  el.style.left = Math.min(sx, VIEW.W - 250) + 'px'; el.style.top = Math.min(sy, VIEW.H - el.offsetHeight - 8) + 'px';
}

// ── start / end ─────────────────────────────────────────────────────────────
const DESKINFO = {
  1: 'São Bento (6 linhas), Campanhã (16 linhas) e Contumil, com a passagem inferior para Leixões e a saída para as quatro vias.',
  2: 'Gaia-Devesas, General Torres, Francelos, Granja e Esmoriz: via banalizada, urbanos de Aveiro, Alfas e mercadorias.',
  3: 'Ovar, Válega, Estarreja, Cacia e Aveiro, com a Plataforma de Cacia e o Ramal do Porto de Aveiro.',
  4: 'São Gemil, São Mamede de Infesta, Leça do Balio e o porto de Leixões. Via única.',
  5: 'Rio Tinto, a meio das quatro vias, Ermesinde, onde o Minho e o Douro se separam, Leandro, São Romão, Lousado e Famalicão.',
  6: 'Via única de Lousado a Guimarães, com cruzamentos em Santo Tirso, Caniços, Vila das Aves, Lordelo e Vizela.',
  7: 'Nine (inversões para Viana e Vigo), Arentim, o terminal de Tadim e Braga.',
  8: 'Via única de Nine a Valença e Tui: Barcelos, Barroselas, Darque, Viana, Caminha. O troço mais apertado.',
  9: 'Valongo, Recarei, Cête, Penafiel e Caíde em via dupla; Livração e Marco em via única.',
  10: 'Mosteirô, Régua, Pinhão, Tua, Pocinho e o troço até Barca d’Alva. Regionais, InterRegionais e cruzeiros.',
  11: 'Espinho-Vouga, Oliveira de Azeméis, Sernada, Águeda e Aveiro-Vouga. Via métrica, isolada.',
};
const DESKGRAPH = { 1: 'BRG', 2: 'AVR', 3: 'AVR', 4: 'LXS', 5: 'BRG', 6: 'GMR', 7: 'BRG', 8: 'MINHO', 9: 'DOURO', 10: 'ALTO', 11: 'VOUGA' };
$('scnpick').innerHTML = Object.values(SCN).map(c =>
  `<label><input type="radio" name="scn" id="scn-${c.id}" value="${c.id}" ${c.id === SCNSEL ? 'checked' : ''}><em>${esc(c.day)}</em><b>${esc(c.label)}</b><time>${hhmm(c.t0)} – ${hhmm(c.t1)}</time><small>${esc(c.note)}</small></label>`).join('');
function showScn() { const c = SCN[SCNSEL]; $('startEyebrow').textContent = `${c.day} · ${c.label} · ${hhmm(c.t0)} – ${hhmm(c.t1)}`; $('clock').textContent = hhmm(c.t0, true); SIM.t = c.t0; }
$('scnpick').onchange = e => { if (e.target.name === 'scn') { SCNSEL = e.target.value; showScn(); } };
showScn();
$('deskpick').innerHTML = ['Porto', 'Norte', 'Minho', 'Douro'].map(rg => `<h4>${rg}</h4>` + Object.entries(SIM.desks).filter(([, d]) => d.reg === rg).map(([k, d]) =>
  `<label><input type="checkbox" id="dk${k}" value="${k}" ${k === '1' ? 'checked' : ''}><b>Mesa ${k} · ${esc(d.name)}</b><small>${DESKINFO[k]}</small></label>`).join('')).join('');
$('go').onclick = () => {
  const c = SCN[SCNSEL];
  SIM.scn = c; SIM.t = c.t0; SIM.tEnd = c.t1; SIM.nextFault = c.t0 + rnd(30, 45) * 60;
  buildTimetable(c); socorroInit();
  for (const k in SIM.desks) SIM.desks[k].auto = !$('dk' + k).checked;
  SIM.faults = $('optFaults').checked;
  $('start').hidden = true; renderDesks();
  const manual = Object.keys(SIM.desks).filter(k => !SIM.desks[k].auto);
  if (manual.length) { const bx = manual.map(k => deskBox(+k)); fitView(Math.min(...bx.map(b => b[0])), Math.min(...bx.map(b => b[1])), Math.max(...bx.map(b => b[2])), Math.max(...bx.map(b => b[3]))); } else fitView(...VIEW.bounds);
  const gk = manual.length && DESKGRAPH[manual[0]]; if (gk) $('gcor').value = gk;
  log('info', `${c.day}, ${c.label.toLowerCase()}. Turno assumido. Mesas em comando manual: ${manual.length ? manual.map(k => 'M' + k).join(', ') : 'nenhuma (observação)'}.`);
  setSpeed(5);
};
function onShiftEnd() {
  const st = SIM.stats, pct = st.done ? Math.round(100 * st.punctual / st.done) : 100;
  const avg = st.done ? (st.delaySum / st.done / 60).toFixed(1) : '0.0';
  const cells = [['Pontualidade', pct + '%'], ['Serviços concluídos', st.done], ['Atraso médio', avg + ' min'], ['SPAD', st.spad], ['Talonamentos', st.runthrough],
    ['Paragens falhadas', st.missed], ['Itinerários errados', st.wrong], ['Mudanças de linha', st.vias], ['Marchas em contravia', st.contra], ['Ultrapassagens', st.pass], ['Incidentes', st.incidents]];
  $('endEyebrow').textContent = `Fim de turno · ${SIM.scn.day} · ${hhmm(SIM.tEnd)}`;
  $('report').innerHTML = cells.map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join('');
  const score = pct - st.spad * 15 - st.runthrough * 10 - st.missed * 3 - st.wrong * 2 - Math.round(st.vias / 12);
  $('endTitle').textContent = score >= 90 ? 'Turno exemplar' : score >= 75 ? 'Turno sólido' : score >= 55 ? 'Turno difícil' : 'Turno para esquecer';
  $('endNote').textContent = `Índice do turno: ${Math.max(0, score)} / 100. Pontualidade conta comboios até 3 min (urbanos) ou 5 min (restantes) no destino ou à saída da área.`;
  $('end').hidden = false;
}
$('again').onclick = () => location.reload();
$('keep').onclick = () => { $('end').hidden = true; SIM.tEnd = 24 * 3600; };

// ── main loop ───────────────────────────────────────────────────────────────
let lastFrame = performance.now(), lastPanel = 0, lastBlink = 0;
function frame(now) {
  const rdt = Math.min(0.1, (now - lastFrame) / 1000); lastFrame = now;
  if (!SIM.paused) {
    let simDt = rdt * SIM.speed; const step = 0.25;
    while (simDt > 0) { const d = Math.min(step, simDt); simStep(d); simDt -= d; }
  }
  if (now - lastBlink > 450) { UI.blink = !UI.blink; lastBlink = now; }
  $('clock').textContent = hhmm(SIM.t, true);
  draw(); drawMini();
  if (now - lastPanel > 700) { lastPanel = now; refreshPanel(false); renderKpis(); }
  if (toastTimer && now > toastTimer) { $('toast').style.display = 'none'; toastTimer = 0; }
  requestAnimationFrame(frame);
}

buildHeader();
setSpeed(0);
updateHint();
fitView(...VIEW.bounds);
renderKpis(); renderTrainList();
requestAnimationFrame(frame);

</script>
</body>
</html>
