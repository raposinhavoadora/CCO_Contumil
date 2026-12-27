  // ════ SUL, CENTRO E LONGO CURSO: serviços pedidos ════
  // Lisboa – Évora – Elvas: the Intercidades to and from Évora run through to Elvas over the new line
  // (done above, together with the Caldas – Torres Vedras trains that go on to Meleças)
  // comboios noturnos
  const nt = (num, ways, t, stops, title, o, lo, hi) => sure('Noturnos', num, 'NOT', ways, [t], only(...stops), Object.assign({ title }, o || {}), lo ?? -20, hi ?? 25, 60);
  const LUS = ['SA', 'ECP', 'EVO'], VRV = ['VLC', 'VCT', 'BCL', 'NIN', 'CMP', 'AVR', 'CBB', 'ENT', 'ORI', 'ECP', 'PNV', 'TUN', 'ABF', 'LLE', 'FAR', 'OLH', 'TVR', 'VRS'];
  const SUDL = ['SA', 'ORI', 'SRT', 'ENT', 'PBL', 'CBB', 'MGL', 'GUA', 'VFO'], SUDP = ['CMP', 'GAI', 'AVR', 'SCD', 'MGL', 'GUA'];
  if (k === 'ngt') {
    nt(335, ['SA', 'RAR', 'EVO', 'BAD'], T(21, 25), LUS, 'Lusitânia · Lisboa → Madrid (linha nova Évora – Elvas)', { op: 'CP · Renfe' });
    // the Lisboa part stands at Guarda while the Porto part comes in behind it and couples
    nt(312, ['SA', 'PMP', 'GUA', 'FDO'], T(20, 36), SUDL, 'Sud Express · Lisboa → Salamanca → Paris', { len: 190 }, -4, 12);
    const host = SIM.svcById[312], ig = host ? host.plan.findIndex(p => p.loc === 'GUA') : -1;
    if (ig > 0) {
      const tg = host.plan[ig].t, d = mkPlan('NOT', ['CMP', 'MGF', 'BLU', 'GUA'], 0, only(...SUDP)), run = d[d.length - 1].t;
      nt(1312, ['CMP', 'MGF', 'BLU', 'GUA'], tg + 420 - run, SUDP, 'Sud Express · parte do Porto → Guarda (acopla ao 312)', { len: 130 }, -4, 20);
      const p2 = SIM.svcById[1312]; if (p2) { p2.attach = '312'; holdAt(host, ig, p2.plan[p2.plan.length - 1].t + 780); }
    }
    nt(3901, ['VLC', 'CMP', 'ORI', 'FAR', 'VRS'], T(23, 10), VRV, 'Comboio noturno Valença → Vila Real de Santo António', { len: 180 }, -15, 40);
    nt(3902, ['VRS', 'FAR', 'ORI', 'CMP', 'VLC'], T(23, 0), VRV, 'Comboio noturno Vila Real de Santo António → Valença', { len: 180 }, -15, 40);
  }
  if (k === 'wk' || k === 'sat') {
    nt(332, ['BAD', 'EVO', 'RAR', 'SA'], T(6, 5), LUS, 'Lusitânia · Madrid → Lisboa (linha nova Elvas – Évora)', { op: 'CP · Renfe' }, -20, 40);
    // from Paris: divided at Guarda, the front part for Lisboa, the rear part for the Porto
    nt(313, ['FDO', 'GUA'], k === 'wk' ? T(5, 40) : T(7, 5), ['VFO', 'GUA'], 'Sud Express · Paris → Salamanca → Guarda (divide-se para Lisboa e Porto)', { len: 320 }, -8, 25);
    const a = SIM.svcById[313];
    if (a) {
      const t1 = a.plan[a.plan.length - 1].t;
      nt('313L', ['GUA', 'PMP', 'SA'], t1 + 900, SUDL, 'Sud Express · Guarda → Lisboa', { len: 190, num: '313' }, 0, 40);
      nt(1313, ['GUA', 'BLU', 'MGF', 'CMP'], t1 + 1800, SUDP, 'Sud Express · parte do Porto (separa-se na Guarda)', { len: 130 }, 0, 60);
      const L = SIM.svcById['313L'], Pt = SIM.svcById[1313];
      if (L && Pt) { a.next = L.id; L.linkedFrom = a.id; a.split = Pt.id; Pt.linkedFrom = a.id; Pt.fwd = true; }
    }
    nt(3901, ['VLC', 'CMP', 'ORI', 'FAR', 'VRS'], T(-1, 10), VRV, 'Comboio noturno Valença → Vila Real de Santo António', { len: 180 }, -10, 40);
    nt(3902, ['VRS', 'FAR', 'ORI', 'CMP', 'VLC'], T(-1, 0), VRV, 'Comboio noturno Vila Real de Santo António → Valença', { len: 180 }, -10, 40);
  }
  // Elvas – Évora – Beja – Faro, all stops, reversing at Casa Branca, over the reopened Beja – Ourique line
  const ef = (num, up, t) => sure('Alentejo – Algarve', num, 'REG', up ? ['FAR', 'FUN', 'BEJ', 'CBR', 'ELV'] : ['ELV', 'CBR', 'BEJ', 'FUN', 'FAR'], [t], all, { title: up ? 'Regional Faro → Beja → Évora → Elvas (inverte em Casa Branca)' : 'Regional Elvas → Évora → Beja → Faro (inverte em Casa Branca)' }, -45, 60, 75);
  // Sines – Lisboa by Setúbal, Vendas Novas and Setil: reverses at Setúbal and Vendas Novas
  const siS = only('SIN', 'EMS', 'GRD', 'STB', 'VNV', 'CRU', 'Vila Franca de Xira', 'ORI', 'SA');
  const si = (num, up, t) => sure('Sines – Lisboa', num, 'IC', up ? ['SIN', 'STB', 'VNV', 'JSN', 'SA'] : ['SA', 'JSN', 'VNV', 'STB', 'SIN'], [t], siS, { title: up ? 'Intercidades Sines → Setúbal → Vendas Novas → Lisboa (inverte em Setúbal e Vendas Novas)' : 'Intercidades Lisboa → Vendas Novas → Setúbal → Sines (inverte em Vendas Novas e Setúbal)', len: 120 }, -45, 60, 60);
  const ep = (num, up, t) => sure('Elvas – Porto', num, 'IC', up ? ['ELV', 'ENT', 'CMP'] : ['CMP', 'ENT', 'ELV'], [t], only('ELV', 'PTG', 'PSR', 'ABT', 'ENT', 'PBL', 'CBB', 'AVR', 'GAI', 'CMP'), { title: up ? 'Intercidades Elvas → Portalegre → Porto (inverte no Entroncamento)' : 'Intercidades Porto → Portalegre → Elvas (inverte no Entroncamento)', len: 130 }, -45, 60, 60);
  const evS = only('EVO', 'CBR', 'VNV', 'CRU', 'SRT', 'ENT', 'ABT', 'CTB', 'FDA', 'COV', 'GUA', 'MGL', 'SCD', 'AVR', 'GAI', 'CMP');
  const ev = (num, up, t) => sure('Évora – Porto', num, 'IC', up ? ['EVO', 'JSN', 'BSN', 'ENT', 'COV', 'GUA', 'BLU', 'MGF', 'CMP'] : ['CMP', 'MGF', 'BLU', 'GUA', 'COV', 'ENT', 'BSN', 'JSN', 'EVO'], [t], evS, { title: up ? 'Intercidades Évora → Setil → Abrantes → Covilhã → Guarda → Aveiro → Porto' : 'Intercidades Porto → Aveiro → Guarda → Covilhã → Abrantes → Setil → Évora', len: 130 }, -60, 70, 90);
  if (k === 'wk') { ef(4901, false, T(5, 45)); ef(4902, true, T(5, 50)); si(770, true, T(5, 50)); si(771, false, T(6, 45)); ep(760, true, T(5, 50)); ep(761, false, T(6, 0)); ev(780, true, T(5, 40)); ev(781, false, T(5, 45)); }
  if (k === 'sat') { ef(4901, false, T(7, 10)); ef(4902, true, T(7, 15)); si(770, true, T(7, 10)); si(771, false, T(7, 45)); ep(760, true, T(7, 15)); ep(761, false, T(7, 10)); ev(780, true, T(5, 30)); ev(781, false, T(5, 0)); }
  if (k === 'fri') { ef(4903, false, T(16, 35)); ef(4904, true, T(16, 40)); si(772, true, T(16, 45)); si(773, false, T(17, 10)); ep(762, true, T(16, 35)); ep(763, false, T(16, 55)); ev(782, true, T(12, 40)); ev(783, false, T(12, 10)); }
  if (k === 'ngt') { ef(4904, true, T(19, 0)); ep(763, false, T(19, 10)); ev(782, true, T(15, 40)); ev(783, false, T(15, 30)); }
  // Fertagus: the operator's pattern (every 20 min from Setúbal, with Coina trains between them at the peak); the sets turn at Chelas
  const fst = { op: 'Fertagus', len: 99 };
  every('Fertagus', 14001, 'FTG', ['TTC', 'RAR', 'STB'], 2, k === 'ngt' ? 30 : k === 'sat' ? 30 : 20, all, Object.assign({ title: 'Fertagus Roma-Areeiro → Setúbal' }, fst), 0, 0, 10);
  every('Fertagus', 14000, 'FTG', ['STB', 'RAR', 'TTC'], 9, k === 'ngt' ? 30 : k === 'sat' ? 30 : 20, all, Object.assign({ title: 'Fertagus Setúbal → Roma-Areeiro' }, fst), 0, 0, 10);
  if (k === 'wk' || k === 'fri') {
    every('Fertagus', 14201, 'FTG', ['TTC', 'RAR', 'COI'], 12, 20, all, Object.assign({ title: 'Fertagus Roma-Areeiro → Coina' }, fst), 0, 0, 10);
    every('Fertagus', 14200, 'FTG', ['COI', 'RAR', 'TTC'], 3, 20, all, Object.assign({ title: 'Fertagus Coina → Roma-Areeiro' }, fst), 0, 0, 10);
  }
