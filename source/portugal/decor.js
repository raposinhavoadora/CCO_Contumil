  const mid = (a, b) => (S[a].x + S[b].x) / 2, xT = mid('PRG', 'ALA');
  NET.decor = {
    rivers: [
      [[S.GAI.x2 + 70, YN - 78], [xm - 90, YN - 78], [xm, YN - 40], [xm + 4, YN + 150], [xm - 30, YN + 330]],
      [[xT - 60, YN - 150], [xT, YN - 60], [xT + 6, YN + 90], [xT + 120, YN + 290], [S.SA.x - 200, YN + 300], [S.BPR.x + 500, YN + 250]],
    ],
    labels: [['RIO DOURO', xm + 26, YN + 210, 'l'], ['Ponte de São João', xm - 18, YN + 70, 'r'], ['Passagem inferior', (portX(s.CMP.ports.E[0]) + portX(s.CTM.ports.W[1])) / 2, YN + 60, 'c'],
      ['Via quádrupla: par do Minho e par do Douro', (S.CTM.x2 + S.ERM.x1) / 2, S.CTM.tracks[8].y + 34, 'c'], ['Concordância de São Gemil', xr + 120, YL + 60, 'l'],
      ['Via banalizada Espinho – Nine: sinais nos dois sentidos em todas as vias', (S.EMZ.x + S.GAI.x) / 2, YN - 150, 'c'], ['Troço reaberto Pocinho – Barca d’Alva', (S.COA.x + S.ALM.x) / 2, YD - 70, 'c'], ['LINHA DO VOUGA · VIA MÉTRICA', (S.AVV.x + S.ESV.x) / 2, YV - 74, 'c'],
      ['RIO TEJO', xT + 150, YN + 270, 'l'], ['Ponte 25 de Abril', xT - 16, YN + 60, 'r'],
      ['LINHA DO NORTE', mid('SRT', 'VDF'), YN - 100, 'c'], ['LINHA DO OESTE', mid('BBR', 'SMD'), YN - 420, 'c'], ['LINHA DE SINTRA', mid('AMD', 'MAB'), YN - 420, 'c'], ['LINHA DE CASCAIS', mid('OEI', 'CXS'), YN - 590, 'c'],
      ['LINHA DO SUL', mid('AZI', 'CCV'), YN - 80, 'c'], ['LINHA DO ALGARVE', mid('PQC', 'LLE'), YN + 90, 'c'], ['LINHA DE SINES', mid('SBS', 'ABL'), YN - 350, 'c'], ['Variante de Alcácer', mid('GRN', 'PNR'), YN - 24, 'c'], ['Linha antiga por Alcácer do Sal', mid('VDG', 'ALC'), YN + 235, 'c'],
      ['LINHA DO ALENTEJO', mid('CUB', 'VNB'), YN + 320, 'c'], ['Troço reaberto Beja – Ourique', mid('ORQ', 'BEJ'), YN + 360, 'c'], ['LINHA DE VENDAS NOVAS', mid('SGU', 'QGR'), YN + 560, 'c'],
      ['LINHA NOVA ÉVORA – ELVAS · 250 km/h', mid('SMM', 'BNC'), YN + 890, 'c'], ['LINHA DO LESTE', mid('PTG', 'TVG'), YN + 890, 'c'], ['LINHA DA BEIRA BAIXA', mid('ROD', 'SRN'), YN + 660, 'c'], ['LINHA DA BEIRA ALTA', mid('SCD', 'CSL'), YN + 440, 'c'],
      ['Concordância da Mealhada', portX(s.BMH.ports.W[1]) - 34, YN + 260, 'r'], ['Concordância das Beiras', Math.max(portX(s.JBE.ports.E[0]), portX(s.GUA.ports.E[1])) + 112, YN + 640, 'l'], ['Concordância do Setil', portX(s.SET.ports.E[1]) + 96, YN + 420, 'l'], ['Concordância de Bombel', portX(s.BOM.ports.W[1]) - 34, YN + 520, 'r'],
      ['Concordância de Xabregas', S.SA.x + 40, YN + 84, 'r']],
  };
