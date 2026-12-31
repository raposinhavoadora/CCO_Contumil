
  // ════ REFORÇOS: more trains on the lines that have room ════
  // Fitted in last, around everything above: a passenger train that would wait more than 12 minutes for crossings (freight: 25), or fill a station
  // that others need, does not run. Nothing is added on the Linha do Norte, the Cintura,
  // the Sintra and Cascais lines or the Minho, which are full.
  const pax = f => (L, id) => (!NET.st[id] || NET.st[id].pax) && f(L, id);
  const more = (line, num, cat, ways, off, step, stopFn, title, o, until) => {
    const end = Math.min(Z - 1800, until === undefined ? 1e9 : until);
    for (let m = Math.ceil((A / 60 - 90 - off) / step) * step + off, i = 0; m * 60 < end; m += step, i += 2)
      place(line, mkSvc(num + i, cat, ways, m * 60, pax(stopFn), Object.assign({ title }, o || {})), -Math.floor(step / 3), Math.floor(step / 3), 12);
  };
  const both = (line, num, cat, ways, off, step, stopFn, name, o, until) => {
    const [x, y] = name; more(line, num + 1, cat, ways, off, step, stopFn, `${CAT[cat].label.replace(/ \(.*/, '')} ${x} → ${y}`, o, until);
    more(line, num, cat, [...ways].reverse(), off + Math.round(step / 2), step, stopFn, `${CAT[cat].label.replace(/ \(.*/, '')} ${y} → ${x}`, o, until);
  };
  const late = k === 'ngt' ? T(23, 15) : undefined, two = { len: 70 };
  // Linha do Sul and Algarve
  both('Setúbal – Algarve', 9200, 'IR', ['STB', 'PNR', 'FUN', 'TUN', 'FAR'], 20, 150, only('GRD', 'EMS', 'FUN', 'SCS', 'TUN', 'ABF', 'LLE'), ['Setúbal', 'Faro'], two, late);
  both('Funcheira – Algarve', 9220, 'REG', ['FUN', 'TUN', 'FAR'], 65, 150, all, ['Funcheira', 'Faro'], two, late);
  both('Algarve', 9240, 'REG', ['FAR', 'VRS'], 25, 90, all, ['Faro', 'Vila Real de Santo António'], two, late);
  both('Algarve', 9260, 'REG', ['LGS', 'TUN'], 50, 120, all, ['Lagos', 'Tunes'], two, late);
  // Alentejo
  both('Alentejo', 9280, 'REG', ['PNV', 'VNV', 'CBR', 'EVO'], 35, 150, all, ['Pinhal Novo', 'Évora'], two, late);
  both('Alentejo', 9300, 'REG', ['CBR', 'BEJ'], 10, 120, all, ['Casa Branca', 'Beja'], two, late);
  both('Vendas Novas – Setil', 9320, 'REG', ['VNV', 'CRU', 'JSN', 'SET'], 40, 150, all, ['Vendas Novas', 'Setil'], two, late);
  // Leste, Beira Baixa, Beira Alta
  both('Leste', 9340, 'REG', ['ENT', 'ABT', 'PTG', 'ELV'], 15, 180, all, ['Entroncamento', 'Elvas'], two, late);
  both('Beira Baixa', 9360, 'REG', ['ENT', 'CTB'], 50, 150, all, ['Entroncamento', 'Castelo Branco'], two, late);
  both('Beira Baixa', 9380, 'REG', ['CTB', 'COV', 'GUA'], 30, 120, all, ['Castelo Branco', 'Guarda'], two, late);
  both('Beira Alta', 9400, 'REG', ['GUA', 'VFO'], 45, 120, all, ['Guarda', 'Vilar Formoso'], two, late);
  both('Beira Alta', 9420, 'REG', ['CBB', 'PMP', 'MGL'], 5, 150, all, ['Coimbra-B', 'Mangualde'], two, late);
  // Oeste
  both('Oeste', 9440, 'REG', ['MLC', 'TVD', 'CDR'], 55, 120, all, ['Mira Sintra-Meleças', 'Caldas da Rainha'], two, late);
  both('Oeste', 9460, 'REG', ['CDR', 'LEI', 'FIG'], 20, 150, all, ['Caldas da Rainha', 'Figueira da Foz'], two, late);
  // the middle of the Vouga, which CP serves by taxi: one round trip, between the trains that turn at Oliveira de Azeméis
  const vg = pick(T(7, 25), T(8, 25), T(17, 25));
  if (vg) { one('Vouga', 9500, 'VG', ['SNV', 'OAZ'], [vg], pax(all), { title: 'Regional do Vouga Sernada do Vouga → Oliveira de Azeméis' }, -10, 10, 12); one('Vouga', 9501, 'VG', ['OAZ', 'SNV'], [vg + 5100], pax(all), { title: 'Regional do Vouga Oliveira de Azeméis → Sernada do Vouga' }, -10, 10, 12); }
  // freight
  const xg = {
    wk: [[79001, 'Medway', ['PSN', 'EMS', 'FUN', 'TUN', 'LLE'], T(6, 40), 340, 'combustível Sines → Loulé'], [77002, 'Medway', ['LLE', 'TUN', 'FUN', 'EMS', 'ALC', 'PNR', 'POR'], T(6, 10), 280, 'cimento Loulé → Poceirão'],
      [78001, 'Medway', ['ENT', 'ABT', 'PTG', 'JFR', 'BAD'], T(6, 30), 340, 'contentores Entroncamento → Badajoz, pela Linha do Leste'], [78002, 'Renfe Mercancías', ['BAD', 'JFR', 'PTG', 'ABT', 'ENT'], T(7, 40), 340, 'contentores Badajoz → Entroncamento, pela Linha do Leste'],
      [71011, 'Medway', ['ENT', 'ABT', 'CTB', 'JBE', 'FDO'], T(5, 0), 380, 'contentores Entroncamento → Beira Baixa → Vilar Formoso'], [76021, 'Medway', ['PSN', 'ALC', 'PNR', 'POR', 'BOM', 'MUG', 'BSN', 'ENT'], T(8, 30), 580, 'contentores Sines → Entroncamento'],
      [72011, 'Takargo', ['MTG', 'CDR', 'MLC'], T(5, 40), 200, 'cimento Martingança → Meleças']],
    sat: [[79003, 'Medway', ['PSN', 'EMS', 'FUN', 'TUN', 'LLE'], T(8, 20), 340, 'combustível Sines → Loulé'], [79002, 'Medway', ['LLE', 'TUN', 'FUN', 'EMS', 'PSN'], T(9, 30), 340, 'vagões vazios de combustível'],
      [78003, 'Medway', ['ENT', 'ABT', 'PTG', 'JFR', 'BAD'], T(8, 0), 340, 'contentores Entroncamento → Badajoz, pela Linha do Leste'], [76023, 'Medway', ['ENT', 'BSN', 'MUG', 'BOM', 'POR', 'PNR', 'PSN'], T(8, 40), 580, 'contentores Entroncamento → Sines'],
      [54011, 'Medway', ['LXS', 'CMP', 'ENT'], T(8, 30), 460, 'contentores Leixões → Entroncamento'], [71013, 'Medway', ['ENT', 'ABT', 'ROD'], T(8, 10), 300, 'madeira → celulose de Ródão']],
    fri: [[79005, 'Medway', ['PSN', 'EMS', 'FUN', 'TUN', 'LLE'], T(17, 30), 340, 'combustível Sines → Loulé'], [77004, 'Medway', ['LLE', 'TUN', 'FUN', 'EMS', 'ALC', 'PNR', 'POR'], T(16, 50), 280, 'cimento Loulé → Poceirão'],
      [78005, 'Medway', ['ENT', 'ABT', 'PTG', 'JFR', 'BAD'], T(18, 0), 340, 'contentores Entroncamento → Badajoz, pela Linha do Leste'], [78006, 'Renfe Mercancías', ['BAD', 'JFR', 'PTG', 'ABT', 'ENT'], T(17, 0), 340, 'contentores Badajoz → Entroncamento, pela Linha do Leste'],
      [71015, 'Medway', ['FDO', 'JBE', 'CTB', 'ABT', 'ENT'], T(17, 0), 380, 'contentores Vilar Formoso → Beira Baixa → Entroncamento'], [76025, 'Medway', ['PSN', 'ALC', 'PNR', 'POR', 'BOM', 'MUG', 'BSN', 'ENT'], T(19, 0), 580, 'contentores Sines → Entroncamento']],
    ngt: [[79007, 'Medway', ['PSN', 'EMS', 'FUN', 'TUN', 'LLE'], T(21, 40), 340, 'combustível Sines → Loulé'], [79008, 'Medway', ['LLE', 'TUN', 'FUN', 'EMS', 'PSN'], T(23, 0), 340, 'vagões vazios de combustível'],
      [78007, 'Medway', ['ENT', 'ABT', 'PTG', 'JFR', 'BAD'], T(21, 0), 340, 'contentores Entroncamento → Badajoz, pela Linha do Leste'], [78008, 'Renfe Mercancías', ['BAD', 'JFR', 'PTG', 'ABT', 'ENT'], T(22, 30), 340, 'contentores Badajoz → Entroncamento, pela Linha do Leste'],
      [71017, 'Medway', ['ENT', 'ABT', 'CTB', 'JBE', 'FDO'], T(20, 50), 380, 'contentores Entroncamento → Beira Baixa → Vilar Formoso'], [54021, 'Medway', ['ENT', 'CMP', 'LXS'], T(22, 40), 460, 'contentores Entroncamento → Leixões'], [54022, 'Medway', ['LXS', 'CMP', 'ENT'], T(23, 10), 460, 'contentores Leixões → Entroncamento'],
      [74015, 'Takargo', ['BBS', 'PMP', 'BLU', 'FDO'], T(22, 40), 460, 'Iberian Link Bobadela → Vilar Formoso → Espanha'], [74016, 'Takargo', ['FDO', 'BLU', 'PMP', 'BBS'], T(21, 50), 460, 'Iberian Link Espanha → Vilar Formoso → Bobadela'],
      [55011, 'Takargo', ['PAV', 'PCA', 'CMP', 'LXS'], T(22, 0), 400, 'granéis Porto de Aveiro → Leixões'], [77005, 'Medway', ['POR', 'PNR', 'ALC', 'FUN', 'LLE'], T(22, 20), 280, 'vagões vazios de cimento']],
  }[k];
  for (const [n, op, ways, t, len, load] of xg) one('Mercadorias', n, 'MERC', ways, [t], none, { len, op, title: `${op}: ${load}` }, -45, 60, 25);
