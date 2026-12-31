# timetable for the national version: northern planner (tt_n28.js) plus the south; writes tt_body.js
s=open('tt_n28.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
r("""carregada, com composições duplas, Alfas a ultrapassar urbanos pela via contrária e o regresso dos cruzeiros.' },""","""carregada, com composições duplas, Alfas a ultrapassar urbanos pela via contrária e o regresso dos cruzeiros.' },
  ngt: { id: 'ngt', k: 'N', day: 'Sexta-feira', label: 'Noite', t0: T(20, 30), t1: T(25, 30),
    note: 'NOTE_N' },""")
r("""O horário real da CP num dia útil: urbanos de Braga, Guimarães, Marco, Aveiro e Leixões, Alfa Pendular, Intercidades, Celta e Vouguinha. Mais Gaia ⇄ Barcelos, Braga ⇄ Viana, os InterRegionais com inversão e as mercadorias.""","""O horário da CP num dia útil: mais de 500 comboios, com a ponta de Lisboa e do Porto, a Fertagus, o Sud Express a dividir-se na Guarda, o Lusitânia a chegar de Madrid e os noturnos a acabar no Algarve e em Valença.""")
r("""Horário real de sábado, menos urbanos. Comboios de cruzeiro para Barca d’Alva, o Comboio Histórico do Douro e o Vouguinha histórico.""","""Horário de sábado, menos urbanos. O Sud Express na Guarda, cruzeiros para Barca d’Alva, o Vouguinha histórico e as ligações de Sines, Elvas e Évora. O turno mais fácil para começar.""")
r("""Saída de fim de semana: a ponta da tarde mais carregada, com composições duplas, Alfas a ultrapassar urbanos pela via contrária e o regresso dos cruzeiros.""","""Saída de fim de semana, o turno mais carregado: mais de 600 comboios, Intercidades para Elvas, Faro e Guarda atrás dos urbanos, e mercadorias de Sines a caminho da fronteira.""")
r("pick = (wk, sat, fri) => ({ wk, sat, fri })[k];","pick = (wk, sat, fri, ngt) => ({ wk, sat, fri, ngt })[k];")
# names of the services
r("""  if (a === 'LCB' || b === 'LCB' || /^159/.test(num)) return 'Leixões';""","""  const has = (...x) => st.some(s => x.includes(s.loc));
  if (cat === 'URB' && +num >= 16000 && +num < 20000) return has('CDS') ? 'Cascais' : has('BRR') ? 'Sado' : has('FIG', 'VER') || /^168/.test(num) ? 'Coimbra' : has('SNT', 'MLC') ? 'Sintra' : 'Azambuja';
  if (cat !== 'URB' && !has('CMP')) {
    if (has('FAR', 'LGS', 'VRS', 'TUN')) return 'Algarve'; if (has('BEJ', 'EVO')) return 'Alentejo'; if (has('PTG', 'PSR')) return 'Leste'; if (has('CTB', 'COV', 'ABT')) return 'Beira Baixa'; if (has('GUA', 'MTA')) return 'Beira Alta';
    if (has('CDR', 'LEI', 'TVD', 'MLC')) return 'Oeste'; if (has('TMR')) return 'Tomar'; if (has('CBB', 'ENT', 'SA')) return 'Norte'; }
  if (a === 'LCB' || b === 'LCB' || /^159/.test(num)) return 'Leixões';""")
# train lengths by line
r("""  for (const n in LENS) if (SIM.svcById[n]) SIM.svcById[n].len = LENS[n];""","""  for (const n in LENS) if (SIM.svcById[n]) SIM.svcById[n].len = LENS[n];
  for (const v of SIM.svc) if (v.cat === 'URB') { if (['Sintra', 'Azambuja', 'Sado'].includes(v.line)) v.len = 96; else if (v.line === 'Cascais') v.len = 120; }""")
r("IR = {\n    PV: t => one('IR Douro – Minho', 881,","IR = {\n    PV: t => one('IR Douro – Minho', 883,")
r("VP: t => one('IR Douro – Minho', 880,","VP: t => one('IR Douro – Minho', 882,")
r("const BIG = ['CMP', 'SB', 'NIN', 'BRG', 'GMR', 'AVR', 'OVR', 'GAI', 'CTM', 'ERM', 'MCN', 'VCT', 'RGA'], busy = {};","""const BIG = ['CMP', 'SB', 'NIN', 'BRG', 'GMR', 'AVR', 'OVR', 'GAI', 'CTM', 'ERM', 'MCN', 'VCT', 'RGA',
    'SA', 'ORI', 'RSS', 'SNT', 'ALV', 'CAS', 'AZB', 'SET', 'SRT', 'ENT', 'LAM', 'TMR', 'CMF', 'CXR', 'PBL', 'SOU', 'ALF', 'CBB', 'PMP', 'MGF', 'OBR', 'GUA', 'CTB', 'COV', 'ABT', 'ELV', 'EVO', 'CBR', 'BEJ', 'PNV', 'STB', 'BRR',
    'COI', 'FAR', 'TUN', 'LGS', 'VRS', 'CCS', 'CDS', 'SPE', 'MLC', 'TVD', 'CDR', 'LEI', 'FIG', 'TTC', 'ATR', 'VNV', 'GRD', 'EMS', 'CCM', 'RAR'], busy = {};""")
exec(open('ptt_goods.py').read())
s=s.replace('NOTE_N','Os últimos comboios do dia e os noturnos: Lusitânia Lisboa – Madrid pela linha nova de Évora, Sud Express com as partes de Lisboa e do Porto a juntarem-se na Guarda, e o noturno Valença – Vila Real de Santo António.')
open('tt_body.js','w').write(s)
