import re,json,sys
L=open('../pdf/dr.txt').read().split('\n')
LAB=re.compile(r'(Linhas? de Circulação|Linhas Secundárias|Comprimentos? Úteis \(m\)|Extensão eletrificada \(m\)|Extensão das? Plataformas? \(m\)|Alturas? das? Plataformas? \(cm\))(.*)$')
TITLE=re.compile(r'^\s*((LINHA|RAMAL|CONCORD)[A-ZÀ-Ü \-]+)\s*$')
MARG=re.compile(r'^(LINHA D[AEO]S? [A-ZÀ-Ü ]+|RAMAL [A-ZÀ-Ü ]+)(?=\s{3,}|$)')
blocks=[];cur=None;line=None
def new():
    global cur
    cur={'line':line,'name':[],'grp':[]};blocks.append(cur)
i=4353
for n in range(5117,8290):
    s=L[n].rstrip()
    if not s.strip() or 'INFRAESTRUTURAS DE' in s or 'Anexo 2.3.3' in s: continue
    m=TITLE.match(s)
    if m and s.startswith(('LINHA','RAMAL','CONC')): line=m.group(1).strip(); 
    s2=MARG.sub(lambda m:' '*len(m.group(0)),s)
    if MARG.match(s) : line=MARG.match(s).group(1).strip()
    m=LAB.search(s2)
    if m:
        lab,val=m.group(1),m.group(2); left=s2[:m.start()].strip()
        vals=[v for v in re.split(r'\s{2,}',val.strip()) if v]
        if lab.startswith('Linhas de Circ') or lab.startswith('Linha de Circ'):
            # a second circulation row right after a full group with the same name belongs to the same station if no name was seen since
            new(); cur['grp'].append({'k':'C','n':vals})
        elif lab.startswith('Linhas Sec'):
            if cur is None: new()
            cur['grp'].append({'k':'S','n':vals})
        else:
            if cur is None or not cur['grp']: 
                if cur is None: new()
                cur['grp'].append({'k':'?','n':[]})
            k='L' if lab.startswith('Compr') else 'E' if 'eletr' in lab else 'P' if 'Extens' in lab else 'H'
            cur['grp'][-1][k]=vals
        if left: cur['name'].append(left)
    else:
        t=s2.strip()
        if t and not re.match(r'^[\d,\.\s\-]+$',t) and cur is not None and len(t)<60: cur['name'].append(t)
json.dump(blocks,open('blocks.json','w'),ensure_ascii=False,indent=0)
pl=None
for b in blocks:
    if b['line']!=pl: print('=====',b['line']); pl=b['line']
    print('*',' '.join(b['name']),'|',' || '.join(g['k']+':'+' '.join(x.replace(' ','') for x in g['n'])+' L:'+' '.join(x.replace(' ','') for x in g.get('L',[]))+' P:'+' '.join(x.replace(' ','') for x in g.get('P',[]))+('' if g.get('E')==g.get('L') or 'E' not in g else ' E:'+' '.join(x.replace(' ','') for x in g['E'])) for g in b['grp']))
