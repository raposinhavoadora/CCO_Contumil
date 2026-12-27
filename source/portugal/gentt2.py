import json,re,unicodedata,collections
LOC=json.load(open('locs.json')); al=json.load(open('cp.json')); lx=json.load(open('lx.json'))
nz=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
BYN={}
for k,v in LOC.items():
    if v['t']!='bound': BYN.setdefault(nz(v['n']),k)
AL={'Vila Nova de Gaia - Devesas':'GAI','Grande do Ulmeiro':'ALF','Granja do Ulmeiro - Alfarelos':'ALF','Lisboa Santa Apolónia':'SA','Santa Apolónia':'SA','Oriente':'ORI','Mouriscas - A':'MOA','Vila Velha de Ródão':'ROD','Ponte de Sôr':'PSR',
 'Santana - Cartaxo':'h_SantanaCartaxo','Reguengo - Vale da Pedra':'h_Reguengo','Bifurcação de Lares':'BLR','Valado - Nazaré - Alcobaça':'VLD','Martingança - Maceira':'MTG','Vacariça':'h_QuintadoValongoVacaria','Rossio':'RSS','Cacém':'CCM','Algueirão':'h_AlgueiroMemMartins',
 'Sta. Cruz / Damaia':'h_SantaCruzDamaia','Alcântara - Mar':'ACM','Praias do Sado-A':'PSA','Praça do Quebedo':'h_PraadoQuebedo','Castanheira do Ribatejo':'CAS','Badajoz':'BAD','Monte de Lobos':'h_MontedeLobos','Formoselha - Santo Varão':'h_FormoselhaSantoVaro',
 'Ruílhe':'h_Ruilhe','Cabeda':'h_Cabda','Carreço':'h_Carreoapeadeiro','Carvalha':'h_Carvalhaapeadeiro','Freixo de Numão - Mós do Douro':'h_FreixodeNumo','Valongo - Vouga':'h_ValongodoVouga','Carvalhal Portela':'h_CarvalhaldaPortela','São João Loure':'h_SoJoodeLoure',
 'Vigo-Guixar':'TUI','Mato de Miranda':'h_MatodeMiranda','Sabugal':'h_Sabugal','Chão de Maçãs - Fátima':'CMF','Alcântara - Terra':'ATR','Portimão':'PTM','Rio Meão':'h_RioMeo','Mira Sintra - Meleças':'MLC','Agualva - Cacém':'CCM','Fuseta-A':'h_FusetaA','Pereira':'h_Pereira','Olhão':'OLH','Santa Clara - Sabóia':'SCS'}
unk=collections.Counter()
def loc(f,n):
    if n=='Aveiro' and 'vouga' in f: return 'AVV'
    if n=='Portela': return 'h_PorteladeSintra' if 'lisboa' in f else 'h_Portela'
    if n=='Campolide': return None
    if n in AL: k=AL[n]
    else: k=BYN.get(nz(n)) or BYN.get(nz(re.sub(r' T$','',n)))
    if k is None or k not in LOC: unk[(n,f[:34])]+=1; return None
    return k
mn=lambda s:int(s[:2])*60+int(s[3:])
# which of Tuesday, Saturday, Friday a train runs on, from CP's day codes
DAY={'1':'TFS','2':'S','3':'S','4':'','5':'','6':'','7':'TF','9':'F','10':'TFS','13':'TFS','15':'TF','22':'','28':'TFS','30':'TFS','32':'TFS','33':'','34':'TF','37':'TFS','40':'TFS','41':'TS'}
CAT={'U':'URB','R':'REG','IR':'IR','IN':'INT','IC':'IC','AP':'AP'}
rows={}
def add(num,cat,days,st,f):
    st=[s for s in st if s[0]]
    if len(st)<2: return
    out=[st[0]]
    for q,x in st[1:]:
        while x<out[-1][1]-600: x+=1440
        out.append((q,x))
    # Spain is an hour ahead: the train leaves (or enters) the area at the frontier
    if out[-1][0]=='TUI': out[-1]=('TUI',out[-2][1]+4)
    if out[0][0]=='TUI': out[0]=('TUI',out[1][1]-4)
    if out[-1][0]=='BAD': out[-1]=('BAD',out[-2][1]+6)
    if out[0][0]=='BAD': out[0]=('BAD',out[1][1]-6)
    bad=[i for i in range(1,len(out)) if out[i][1]<out[i-1][1]]
    if bad: return 'order'
    k=(num,cat=='VG')
    if k not in rows or len(out)>len(rows[k][3]): rows[k]=[num,cat,days,out]
L481=[l for l,_ in next(t for t in al if t['num']=='481')['st']]
bado=[]
for t in al:
    f=t['f']; n=t['num']
    if t['cat'] in('TR','T') or not n or t['cat'] not in CAT: continue
    st=t['st']
    if n in('482','486'): # the upward table prints its station names against the wrong rows
        if 'leste' not in f or len(st)!=18: continue
        st=[(l,x) for l,(_,x) in zip(reversed(L481),st)]
    if n=='4415' and 'tomar' not in f: continue
    o=t['obs'].split()
    d=DAY[o[0]] if o else 'TFS'
    r=add(n,'VG' if 'vouga' in f else CAT[t['cat']],d,[(loc(f,l),mn(x)) for l,x in st if l and 'Orig' not in l],f)
    if r: bado.append((n,f[:30]))
# drop order failures that have a good table elsewhere
print('unordered',[b for b in bado if (b[0],False) not in rows and (b[0],True) not in rows])
R={r[0]:r for r in rows.values() if r[1]!='VG'}
# ── Douro: Marco – Régua is on replacement buses until March 2027; the sim runs the trains through ──
src=open('../north/gentt.py').read(); a=src.index("IRt=[('MCN'"); b=src.index("rows=[r for r in rows if r[0] not in drop]+new")
rowsN=list(rows.values()); g={'R':R,'print':lambda *a:None}
exec(src[a:b],g)
rl=[r for r in rowsN if r[0] not in g['drop']]+g['new']
# ── Lisbon suburban trains: CP prints no numbers in these tables, so they are numbered here by family ──
def fam(st):
    a,b=st[0],st[-1]; S={a,b}
    if S=={'RSS','SNT'}: return 18000
    if S=={'RSS','MLC'}: return 18200
    if S=={'ORI','SNT'}: return 18400
    if 'SNT' in S: return 18700
    if S=={'SA','AZB'}: return 16000
    if 'ATR' in S: return 16150
    if S=={'CDS','CCS'}: return 19000
    if S<={'CDS','SPE','CCS'}: return 19250
    if 'BRR' in S: return 17000
    return 18900
cnt=collections.Counter(); LX=[]
for t in lx:
    f=t['f']; names=[l for l,_ in t['st']]
    st=[]
    for l,x in t['st']:
        q=loc('lisboa',l) if l!='Campolide' else ('CPL' if 'Rossio' in names else 'CPA')
        if st and st[-1][0]==q: st[-1]=(q,st[-1][1]); st.append((q,x)) if x!=st[-1][1] else None
        else: st.append((q,x))
    st=[s for s in st if s[0]]
    LX.append((st,'TF' if t['day']=='W' else 'S'))
UP=lambda st:st[-1][0] in('RSS','ORI','CDS','SA','ATR','BRR','ALV') and st[0][0] not in('RSS','ORI','SA','CDS','ATR') or st[-1][0] in('RSS','CDS','SA','BRR')
for st,d in sorted(LX,key=lambda q:q[0][0][1]):
    l=[q for q,_ in st]; b=fam(l); u=UP(st); k=(b,u); n=b+2*cnt[k]+(0 if u else 1); cnt[k]+=1
    r=['x%d'%n,'URB',d,[list(q) for q in st]]; 
    for i in range(1,len(st)):
        assert st[i][1]>=st[i-1][1],(n,st)
    rl.append(r)
seen={r[0] for r in rl if r[0][0]!='x'}; 
for r in rl:
    if r[0][0]=='x':
        n=int(r[0][1:]); 
        while str(n) in seen: n+=1000
        r[0]=str(n); seen.add(r[0])
print('unknown names',unk.most_common(40)); print(dict(cnt))
# ── keep what runs in one of the four shifts (minutes; N = Friday night into Saturday) ──
W={'T':(330,600),'F':(990,1260),'S':(420,690),'N':(1230,1530)}
keep=[]
def inw(st,w): return st[0][1]<=w[1]-3 and st[-1][1]>=w[0]+2
for n,c,d,st in rl:
    dd=''.join(x for x in d if inw(st,W[x]))
    if 'F' in d and inw(st,W['N']): dd+='N'
    if dd: keep.append([n,c,dd,st])
    # after midnight the night shift is already on Saturday's trains
    if st[0][1]<180 and ('S' in d or (n[0]=='1' and c=='URB' and 'F' in d and int(n)>=16000 and not n.startswith('168'))) and 'N' not in dd:
        s2=[(q,x+1440) for q,x in st]
        if inw(s2,W['N']): keep.append([n,c,'N',s2])
L=sorted({q for r in keep for q,_ in r[3]}); ix={q:i for i,q in enumerate(L)}
B='0123456789abcdefghijklmnopqrstuvwxyz'
def b36(v,w):
    s=''
    for _ in range(w): s=B[v%36]+s; v//=36
    return s
enc=[]
for n,c,d,st in sorted(keep,key=lambda r:(r[1],int(r[0]))):
    s='';p=st[0][1]
    for q,x in st:
        dl=x-p; assert 0<=dl<1296,(n,q,dl); s+=b36(ix[q],2)+(B[dl] if dl<35 else 'z'+b36(dl,2)); p=x
    enc.append(f"{n}|{c}|{d}|{st[0][1]}|{s}")
json.dump({'L':L,'T':enc},open('cpdata.json','w'),ensure_ascii=False)
print('trains',len(enc),'bytes',sum(map(len,enc)),{x:sum(x in e.split('|')[2] for e in enc) for x in 'TSFN'})
