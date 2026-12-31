import re
s=open('ui28.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
# ── desks by control centre ──
r("""function renderDesks() {
  $('desks').innerHTML = '<button class="desk" data-v="all">Rede completa</button>' + Object.entries(SIM.desks).map(([k, d]) =>""","""const REGS = ['CCO Porto', 'CCO Lisboa', 'CCO Setúbal'];
let deskReg = 'CCO Porto'; // the centre whose desks are listed; desks in manual control are always listed
const regBox = g => { const b = Object.entries(SIM.desks).filter(([, d]) => d.reg === g).map(([k]) => deskBox(+k)); return [Math.min(...b.map(x => x[0])), Math.min(...b.map(x => x[1])), Math.max(...b.map(x => x[2])), Math.max(...b.map(x => x[3]))]; };
function renderDesks() {
  $('desks').innerHTML = '<button class="desk cco" data-v="all">Rede completa</button>' + REGS.map(g => `<button class="desk cco ${g === deskReg ? 'on' : ''}" data-r="${g}">${g}</button>`).join('') + '<span class="brk"></span>' + Object.entries(SIM.desks).filter(([, d]) => d.reg === deskReg || !d.auto).map(([k, d]) =>""")
r("""  const b = e.target.closest('[data-v]'); if (!b) return;
  if (b.dataset.v === 'all')""","""  const g = e.target.closest('[data-r]'); if (g) { deskReg = g.dataset.r; renderDesks(); fitView(...regBox(deskReg)); return; }
  const b = e.target.closest('[data-v]'); if (!b) return;
  if (b.dataset.v === 'all')""")
# ── finding a train ──
r("""  const active = [...SIM.trains].sort(""","""  const q = trainQ.trim().toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, ''), plain = x => String(x).toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
  const deskAt = t => { const e = E(t.path[t.path.length - 1].e), st = e.st ? NET.st[e.st] : e.ab ? NET.st[e.ab[0]] : null; return [t.nextSig >= 0 ? S(t.nextSig).desk : 0, st ? st.desk : 0]; };
  const LONG = ['AP', 'IC', 'INT', 'NOT', 'CRZ'];
  const ok = v => !q || plain(v.num).startsWith(q) || plain([v.title || '', v.from, v.to, v.line || '', v.op || ''].join(' ')).includes(q);
  const pass = t => ok(t.svc) && (trainF === 'all' || trainF === 'mine' && deskAt(t).some(d => SIM.desks[d] && !SIM.desks[d].auto) || trainF === 'late' && liveDelay(t) >= 180 && t.state !== 'term' || trainF === 'long' && LONG.includes(t.cat));
  const active = SIM.trains.filter(pass).sort(""")
r("const soon = SIM.svc.filter(s => !s.spawned","const soon = trainF === 'mine' || trainF === 'late' ? [] : SIM.svc.filter(s => ok(s) && (trainF === 'all' || LONG.includes(s.cat)) && !s.spawned")
r("  $('p-trains').innerHTML = `<table","  if (!rows.length) rows.push(`<tr><td colspan=\"3\" class=\"none\">${q ? 'Nenhum comboio com esse número, estação ou serviço está agora em circulação.' : trainF === 'mine' ? 'Nenhum comboio nas mesas em comando manual.' : 'Nenhum comboio nesta lista.'}</td></tr>`);\n  $('tl').innerHTML = `<table")
r("$('p-trains').onclick = e =>","""let trainQ = '', trainF = 'all';
$('tq').oninput = e => { trainQ = e.target.value; renderTrainList(); };
$('tf').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; trainF = b.dataset.f; for (const c of $('tf').children) c.classList.toggle('on', c === b); renderTrainList(); };
$('tl').onclick = e =>""")
r("let tab = 'trains', logFilter","var tab = 'trains', logFilter")
# ── graphs ──
i=s.index("const GCOR = {"); j=s.index("};\n",i)+3
G=[('Norte e longo curso',[('NORTE1','Norte · Santa Apolónia – Azambuja – Entroncamento',['SA','ENT']),('NORTE2','Norte · Entroncamento – Coimbra-B – Aveiro',['ENT','CBB','AVR']),('AVR','Norte · Aveiro – Ovar – Campanhã',['AVR','OVR','GAI','CMP']),('SUL1','Sul · Oriente – ponte – Pinhal Novo – Grândola – Funcheira',['ORI','PNV','PNR','FUN']),('SUL2','Sul · Funcheira – Tunes – Faro',['FUN','TUN','FAR'])]),
('CCO Porto',[('BRG','Minho e Braga · São Bento – Nine – Braga',['SB','CMP','ERM','NIN','BRG']),('MINHO','Minho Norte · Nine – Viana do Castelo – Valença',['NIN','BCL','VCT','VLC']),('GMR','Guimarães · Ermesinde – Lousado – Guimarães',['ERM','LSD','GMR']),('DOURO','Douro urbano · Campanhã – Penafiel – Marco',['CMP','ERM','PNF','MCN']),('ALTO','Alto Douro · Marco – Régua – Pocinho – Barca d’Alva',['MCN','RGA','POC','BDA']),('LXS','Leixões · Campanhã – São Gemil – Leixões',['CMP','CTM','SGM','LXS']),('VOUGA','Vouga · Aveiro-Vouga – Águeda – Sernada',['AVV','AGD','SNV']),('VOUGAN','Vouga · Espinho-Vouga – Oliveira de Azeméis – Sernada',['ESV','OAZ','SNV'])]),
('CCO Lisboa',[('SINTRA','Sintra · Rossio – Cacém – Sintra',['RSS','CCM','SNT']),('CINT','Cintura · Oriente – Sete Rios – Cacém',['ORI','SRI','CCM']),('CASC','Cascais · Cais do Sodré – Cascais',['CDS','CCS']),('AZB','Azambuja · Alcântara-Terra – Oriente – Azambuja',['ATR','ORI','AZB']),('FERT','Ponte · Roma-Areeiro – Pinhal Novo – Setúbal',['RAR','PNV','STB']),('SADO','Sado · Barreiro – Pinhal Novo – Praias do Sado-A',['BRR','PNV','PSA']),('OESTE1','Oeste · Meleças – Torres Vedras – Caldas da Rainha',['MLC','TVD','CDR']),('OESTE2','Oeste · Caldas da Rainha – Leiria – Figueira da Foz',['CDR','LEI','FIG']),('COIMB','Coimbra-B – Alfarelos – Figueira da Foz',['CBB','ALF','FIG']),('TOMAR','Entroncamento – Lamarosa – Tomar',['ENT','LAM','TMR']),('BALTA','Beira Alta · Pampilhosa – Mangualde – Guarda – Vilar Formoso',['PMP','GUA','VFO']),('BBAIXA','Beira Baixa · Entroncamento – Castelo Branco – Guarda',['ENT','CTB','GUA']),('LESTE','Leste · Abrantes – Portalegre – Elvas',['ABT','PTG','ELV'])]),
('CCO Setúbal',[('EVORA','Pinhal Novo – Casa Branca – Évora – Elvas',['PNV','CBR','EVO','ELV']),('BEJA','Casa Branca – Beja – Funcheira',['CBR','BEJ','FUN']),('SINES','Sines – Ermidas-Sado – Pinheiro – Setúbal',['SIN','EMS','PNR','STB']),('VNOVAS','Vendas Novas – Coruche – Setil',['VNV','CRU','SET']),('ALGA','Algarve · Lagos – Tunes – Faro – Vila Real de Santo António',['LGS','TUN','FAR','VRS'])])]
s=s[:i]+"const GGROUPS = {\n"+",\n".join("  '%s': {\n%s\n  }"%(g,",\n".join("    %s: ['%s', [%s]]"%(k,l,', '.join("'%s'"%x for x in w)) for k,l,w in L)) for g,L in G)+"\n};\nconst GCOR = Object.assign({}, ...Object.values(GGROUPS));\n"+s[j:]
r("$('gcor').innerHTML = Object.entries(GCOR).map(([k, [label]]) => `<option value=\"${k}\">${esc(label)}</option>`).join('');","$('gcor').innerHTML = Object.entries(GGROUPS).map(([g, L]) => `<optgroup label=\"${g}\">${Object.entries(L).map(([k, [label]]) => `<option value=\"${k}\">${esc(label)}</option>`).join('')}</optgroup>`).join('');")
# ── help and legend ──
i=s.index("$('p-help').innerHTML = `")+len("$('p-help').innerHTML = `"); j=s.index('<p class="sec">Atalhos</p>',i)
s=s[:i]+"\n"+open('help.html').read()+s[j:]
r("""<i style="background:${COL.ld}"></i><span>Intercidades (CP)</span>""","""<i style="background:${COL.ld}"></i><span>Intercidades (CP)</span>
<i style="background:${COL.not}"></i><span>Comboios noturnos</span>
<i style="background:${COL.ftg}"></i><span>Fertagus</span>""")
r("<span>Rio Douro (referência)</span>","<span>Rios Douro e Tejo (referência)</span>")
# ── desks on the start sheet ──
i=s.index("const DESKINFO = {"); j=s.index("};\n",s.index("const DESKGRAPH"))+3
old=s[i:s.index("};\n",i)]
info=dict(re.findall(r"  (\d+): '([^']*)',",old))
info['3']='Ovar, Estarreja, Cacia, Aveiro, Oliveira do Bairro e Mogofores, com a Plataforma de Cacia, o ramal do porto e a bifurcação da Mealhada.'
info.update({'12':'Santa Apolónia (terminal), Braço de Prata, Oriente (8 linhas) e a Bobadela, com quatro vias. O nó mais carregado do país.',
'13':'Sete Rios, Entrecampos, Roma-Areeiro e Campolide-A: aqui encontram-se Sintra, Azambuja, Fertagus e o longo curso do sul.',
'14':'Rossio, Campolide, Benfica, Amadora, Monte Abraão, Cacém, Mercês e Sintra. Quatro vias até ao Cacém.',
'15':'Cais do Sodré, Alcântara-Mar, Algés, Caxias, Oeiras, Carcavelos, São Pedro e Cascais. Linha isolada, frequência alta.',
'16':'Alverca, Alhandra, Castanheira, Azambuja e Setil, mais a linha de mercadorias por Coruche até Vidigal.',
'17':'Santarém, Mato de Miranda, Entroncamento (saída para a Beira Baixa) e Lamarosa, com o Ramal de Tomar.',
'18':'Fungalvaz, Fátima, Caxarias, Pombal, Soure, Alfarelos e Verride. Alfas, regionais e mercadorias na mesma via.',
'19':'Coimbra-B, Taveiro, Souselas e Pampilhosa, onde começa a Linha da Beira Alta.',
'20':'Meleças, Sabugo, Malveira, Torres Vedras, Bombarral e Caldas da Rainha. Quase tudo via única.',
'21':'São Martinho, Valado, Marinha Grande, Leiria, Louriçal, Amieira e Figueira da Foz. Via única.',
'22':'Mortágua, Santa Comba Dão, Mangualde, Guarda e Vilar Formoso, com a concordância da Mealhada. Sud Express e mercadorias de Espanha.',
'23':'Barquinha, Tramagal, Abrantes, Belver, Ródão e Castelo Branco, sempre junto ao Tejo. Via única.',
'24':'Ponte de Sor, Torre das Vargens e Portalegre. Via única, com cruzamentos muito afastados.',
'25':'Pragal, Corroios, Coina, Pinhal Novo, Barreiro, Palmela e Setúbal: Fertagus, Sado e longo curso.',
'26':'Poceirão, Pegões, Bombel, Vendas Novas, Águas de Moura e Praias-Sado: o caminho de Sines, do Alentejo e do Algarve.',
'27':'Casa Branca, Évora, Cuba, Beja e Ourique. Inversões em Casa Branca.',
'28':'Pinheiro, Alcácer do Sal, Grândola, Ermidas-Sado, Torre Vã e Sines, com muitas mercadorias.',
'29':'Lagos, Portimão, Tunes, Loulé, Faro, Olhão, Tavira e Vila Real de Santo António. Via única.',
'30':'Funcheira, Amoreiras-Odemira, Luzianes, Santa Clara-Sabóia, São Marcos e Messines-Alte, a serra até Tunes. Via única.',
'31':'Alcains, Vale de Prazeres, Fundão, Covilhã, Belmonte e a concordância das Beiras. Via única.',
'32':'Machede, Bencatel e Ajuda, na linha nova a 250 km/h, e Elvas, com a ligação à fronteira.'})
graph={1:'BRG',2:'AVR',3:'AVR',4:'LXS',5:'BRG',6:'GMR',7:'BRG',8:'MINHO',9:'DOURO',10:'ALTO',11:'VOUGA',12:'NORTE1',13:'CINT',14:'SINTRA',15:'CASC',16:'AZB',17:'NORTE1',18:'NORTE2',19:'NORTE2',20:'OESTE1',21:'OESTE2',22:'BALTA',23:'BBAIXA',24:'LESTE',25:'FERT',26:'EVORA',27:'EVORA',28:'SUL1',29:'ALGA',30:'SUL2',31:'BBAIXA',32:'EVORA'}
s=s[:i]+"const DESKINFO = {\n"+"\n".join("  %s: '%s',"%(k,info[k]) for k in sorted(info,key=int))+"\n};\nconst DESKGRAPH = { "+', '.join("%d: '%s'"%q for q in graph.items())+" };\n"+s[j:]
r("$('deskpick').innerHTML = ['Porto', 'Norte', 'Minho', 'Douro'].map(rg => `<h4>${rg}</h4>` + Object.entries(SIM.desks)","$('deskpick').innerHTML = REGS.map((rg, i) => `<details ${i ? '' : 'open'}><summary>${rg} <small>${Object.values(SIM.desks).filter(d => d.reg === rg).length} mesas</small> <em></em></summary><div class=\"dg\">` + Object.entries(SIM.desks)")
r("<small>${DESKINFO[k]}</small></label>`).join('')).join('');","<small>${DESKINFO[k]}</small></label>`).join('') + '</div></details>').join('');\nconst countDesks = () => { for (const d of $('deskpick').children) { const n = d.querySelectorAll('input:checked').length; d.querySelector('em').textContent = n ? `${n} em manual` : ''; } };\n$('deskpick').onchange = countDesks; countDesks();")
r("  $('start').hidden = true; renderDesks();\n  const manual = Object.keys(SIM.desks).filter(k => !SIM.desks[k].auto);","  const manual = Object.keys(SIM.desks).filter(k => !SIM.desks[k].auto);\n  if (manual.length) deskReg = SIM.desks[manual[0]].reg;\n  $('start').hidden = true; renderDesks();")
r("SIM.tEnd = 24 * 3600;","SIM.tEnd = 1e9; SIM.over = false; setSpeed(5);")
r("simDt = rdt * SIM.speed; const step = 0.25;","simDt = rdt * SIM.speed; const step = SIM.speed >= 10 ? 0.5 : 0.25;")
r("k('Ultrapassagens', st.pass)","k('Ultrapassagens', st.pass + (st.held || 0))")
r("['Ultrapassagens', st.pass]","['Ultrapassagens', st.pass + (st.held || 0)]")
r("  if (t.shunt) return 'Marcha de socorro à vista';","  if (t.shunt) return t.attaching ? 'Manobra de acoplamento' : 'Marcha de socorro à vista';")
r("Math.round(st.vias / 12)","Math.round(st.vias / 40)")
r("Mudanças de linha', st.vias)","Mudanças de linha', st.vias)")
open('ui.js','w').write(s)

h=open('shell28.html').read()
def q(a,b,n=1):
    global h
    assert h.count(a)==n,(h.count(a),a[:90]); h=h.replace(a,b)
q("<title>CCO Contumil 2028</title>","<title>CCO Portugal 2028</title>")
q("Rail traffic control simulator game in Portuguese for the lines of northern Portugal, from Aveiro to Valença, Braga, Guimarães, Leixões, the Douro and the Vouga. The player picks a shift and one or more control desks,","Rail traffic control simulator game in Portuguese for the whole Portuguese railway network in 2028: Lisbon, Porto, Coimbra, the Algarve, the Alentejo, the Beiras, the Oeste, Sines and the new Évora – Elvas line, with CP and Fertagus trains, night trains and freight. The player picks one of four shifts and one or more of 32 control desks,")
q("--c-soc: #f4f7fa;","--c-soc: #f4f7fa; --c-ftg: #a6e3ff; --c-not: #f0dcae;")
q(".late { color: var(--warn); }",".ftg { background: var(--c-ftg); } .not { background: var(--c-not); }\n.late { color: var(--warn); }")
q(".desk i.man {",".desk.cco { color: var(--ink); } .desk.cco.on { border-color: var(--ip); background: #0f2830; } .desks .brk { flex-basis: 100%; height: 0; }\n.desk i.man {")
q(".toast { position: absolute; top: 82px;",".toast { position: absolute; bottom: 66px;")
q("  .toast { top: 46px; }\n","  .toast { bottom: 12px; }\n")
q(".chip.on {",".find { display: grid; gap: 8px; margin-bottom: 8px; position: sticky; top: -10px; background: var(--panel); padding: 10px 0 4px; margin-top: -10px; z-index: 1; }\n.find input { width: 100%; background: var(--panel-2); color: var(--ink); border: 1px solid var(--line); border-radius: 4px; padding: 6px 9px; font: inherit; font-size: 13px; } .find input::placeholder { color: var(--ink-faint); }\n.find .filters { margin: 0; } #tl th { position: static; } td.none { color: var(--ink-dim); padding: 14px 4px; }\n.chip.on {")
q(".deskpick { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 16px 0; }",".deskpick { display: grid; gap: 8px; margin: 12px 0 16px; }\n.deskpick .dg { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 8px; }\n.deskpick summary { cursor: pointer; font-family: var(--f-display); font-size: 15px; letter-spacing: .08em; text-transform: uppercase; color: var(--ip); font-weight: 600; padding: 4px 0; }\n.deskpick summary small { font-size: 12px; letter-spacing: .06em; } .deskpick summary em { font-style: normal; color: var(--warn); font-size: 12px; float: right; }")
q(".scnpick { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));",".scnpick { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));")
q("  .deskpick, .report, .scnpick { grid-template-columns: 1fr; }","  .deskpick .dg, .report, .scnpick { grid-template-columns: 1fr; }\n  .desks .brk { display: none; }")
q("<b>CCO Contumil</b><span>Norte de Portugal · Diretório da Rede 2028</span>","<b>CCO Portugal</b><span>Rede nacional · Diretório da Rede 2028</span>")
q('<div class="pane" id="p-trains"></div>','''<div class="pane" id="p-trains">
        <div class="find">
          <input id="tq" type="search" placeholder="Número, estação ou serviço" aria-label="Procurar comboio" autocomplete="off">
          <div class="filters" id="tf"><button class="chip on" data-f="all">Todos</button><button class="chip" data-f="mine">Mesas manuais</button><button class="chip" data-f="long">Longo curso</button><button class="chip" data-f="late">Atrasados</button></div>
        </div>
        <div id="tl"></div>
      </div>''')
i=h.index("    <h1>Centro de Comando"); j=h.index('    <p class="sec">Turno</p>')
h=h[:i]+'''    <h1>Portugal inteiro, três centros de comando · 2028</h1>
    <p>Toda a rede do Diretório da Rede 2028 da IP, de Valença a Vila Real de Santo António: as estações com as suas linhas, comprimentos úteis e plataformas, e o horário da CP. A que se juntam a linha nova Évora – Elvas – Badajoz, os comboios noturnos para Madrid, Paris e o Algarve, Sines, Elvas e Évora ligadas a Lisboa e ao Porto, e as ligações reabertas de Beja a Ourique e do Pocinho a Barca d’Alva.</p>
'''+h[j:]
open('shell.html','w').write(h)
