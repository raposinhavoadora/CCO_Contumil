import json,re
SRC='../pdf/'
al=json.load(open(SRC+'cp.json'))
ST={'Porto São Bento':'SB','Porto Campanhã':'CMP','Contumil':'CTM','Ermesinde':'ERM','Leandro':'LEA','São Frutuoso':'SFR','São Romão':'SRM','Lousado':'LSD','Famalicão':'FML','Nine':'NIN','Arentim':'ARE','Tadim':'TAD','Braga':'BRG',
'Santo Tirso':'STS','Caniços':'CNC','Vila das Aves':'VAV','Lordelo':'LRD','Vizela':'VZL','Guimarães':'GMR','Valongo':'VAL','Recarei - Sobreira':'RSB','Cête':'CET','Irivo':'IRV','Penafiel':'PNF','Caíde':'CAI','Vila Meã':'VLM','Livração':'LVR','Marco de Canaveses':'MCN',
'Juncal':'JUN','Mosteirô':'MST','Aregos':'ARG','Ermida':'ERD','Rede':'RED','Godim':'GOD','Régua':'RGA','Covelinhas':'CVL','Pinhão':'PNH','Tua':'TUA','Vargelas':'VRG','Pocinho':'POC',
'General Torres':'GTR','Vila Nova de Gaia - Devesas':'GAI','Granja':'GRJ','Esmoriz':'EMZ','Ovar':'OVR','Válega':'VLG','Estarreja':'ETJ','Cacia':'CAC','Aveiro':'AVR','São Gemil':'SGM','São Mamede de Infesta':'SMI','Leça do Balio':'LCB',
'Midões':'MDS','Barcelos':'BCL','Tamel':'TML','Barroselas':'BRS','Darque':'DRQ','Viana do Castelo':'VCT','Caminha':'CAM','Vila Nova de Cerveira':'VNC','São Pedro da Torre':'SPT','Valença':'VLC',
'Espinho - Vouga':'ESV','Paços de Brandão':'PBR','Vila da Feira':'VFR','São João da Madeira':'SJM','Oliveira de Azeméis':'OAZ','Pinheiro da Bemposta':'PBP','Albergaria-a-Velha':'ABV','Sernada do Vouga':'SNV','Macinhata':'MCA','Águeda':'AGD','Eirol':'EIR','Eixo':'EIX'}
HL={'Ruílhe':'Ruilhe','Cabeda':'Cabêda','Carreço':'Carreço (apeadeiro)','Carvalha':'Carvalha (apeadeiro)','Freixo de Numão - Mós do Douro':'Freixo de Numão','Silvalde - Vouga':'Silvalde-Vouga','Sampaio - Oleiros':'Sampaio-Oleiros','Santiago de Riba - Ul':'Santiago de Riba-Ul',
'Valongo - Vouga':'Valongo do Vouga','Carvalhal Portela':'Carvalhal da Portela','São João Loure':'São João de Loure'}
hid=lambda n:'h_'+re.sub(r'[^A-Za-z0-9_]','',n)
VG=set('vouga'.split())
def loc(f,n):
    if f=='vouga' and n=='Aveiro': return 'AVV'
    if n in ST: return ST[n]
    return hid(HL.get(n,n))
known=set(json.load(open('locs.json')))
def days(o):
    c=o.split()[0]; return {'1':'TFS','2':'S','3':'S','4':'','7':'TF','9':'F','15':'TF','28':'TFS','30':'TFS','32':'TFS','33':'','34':'T','37':'TFS','40':''}[c]
mn=lambda s:int(s[:2])*60+int(s[3:])
CAT={'U':'URB','R':'REG','IR':'IR','IN':'INT','IC':'IC','AP':'AP'}
OUT={'Vigo-Guixar':'TUI'}
SOUTH={'Coimbra-B','Granja do Ulmeiro - Alfarelos','Pampilhosa','Mealhada','Figueira da Foz','Lisboa Santa Apolónia','Lisboa Oriente','Vila Franca de Xira','Santarém','Entroncamento','Pombal','Caxarias','Faro','Entrecamp','Entrecampos','Chão de Maçãs - Fátima'}
best={}
for t in al:
    if t['cat'] in('TR','T') or not t['num'] or t['f']=='douro' and False: continue
    k=(t['num'],t['f']=='vouga')
    if t['f']=='mira': continue      # last year's Douro table
    if k not in best or len(t['st'])>len(best[k]['st']): best[k]=t
rows=[]; unk=set()
for (n,_),t in best.items():
    f=t['f']; st=[]
    if not any(l in ST for l,_ in t['st']): continue
    for l,x in t['st']:
        if l in SOUTH: st.append(('LIS',mn(x))); continue
        if l in OUT: st.append(('TUI',mn(x))); continue
        if l=='' or l.endswith(' T'): l={'':'Régua'}.get(l,l[:-2].strip())
        q=loc(f,l)
        if q not in known: unk.add(l); continue
        st.append((q,mn(x)))
    # southbound/northbound long distance: enter or leave at the Lisboa boundary three minutes from Aveiro
    if any(q=='LIS' for q,_ in st):
        st=[s for s in st if s[0]!='LIS'] if False else st
        i=[j for j,(q,_) in enumerate(st) if q!='LIS']
        if not i: continue
        a,b=i[0],i[-1]
        if a>0: st=[('LIS',st[a][1]-3)]+st[a:]
        elif b<len(st)-1: st=st[:b+1]+[('LIS',st[b][1]+4)]
    # Spanish time at Vigo is an hour ahead; the train leaves the area just after Valença
    if st[-1][0]=='TUI': st[-1]=('TUI',st[-2][1]+4)
    if st[0][0]=='TUI': st[0]=('TUI',st[1][1]-4)
    for i in range(1,len(st)):
        if st[i][1]<st[i-1][1]-600: st[i]=(st[i][0],st[i][1]+1440)
    if any(st[i][1]<st[i-1][1] for i in range(1,len(st))): print('order?',n,f,st[:6]); continue
    cat='VG' if f=='vouga' else CAT[t['cat']]
    rows.append([n,cat,days(t['obs']),st])
print('unknown names',unk)
R={r[0]:r for r in rows}
# ── Douro: Marco – Régua is on replacement buses until March 2027; the sim runs the trains through ──
IRt=[('MCN',0),('MST',14),('ARG',21),('ERD',27),('RED',37),('GOD',45),('RGA',48)]
ALL=[('MCN',0),('JUN',6),('h_Pala',12),('MST',16),('ARG',23),('h_Miro',27),('ERD',31),('h_PortoRei',36),('h_Barqueiros',41),('RED',46),('h_CaldasdeMoledo',51),('GOD',56),('RGA',59)]
BDA=[('POC',0),('COA',12),('h_CasteloMelhor',20),('ALM',26),('BDA',36)]
def merge(a,b,num,via,ext=True):      # a: Porto–Marco, b: Régua–Pocinho or None (down); via = running times Marco → Régua
    st=list(a[3]); t0=st[-1][1]+1; st+= [(q,t0+d) for q,d in via[1:]] if st[-1][0]=='MCN' else []
    if b:
        r=st[-1][1]; off=r+2-b[3][0][1]; st+= [(q,x+off) for q,x in b[3]]
        if ext: p=st[-1][1]+2; st+=[('POC',p)]+[(q,p+d) for q,d in BDA[1:]]
    return [num,a[1],a[2],st]
def mergeUp(a,b,num,via,ext=True):    # a: Marco–Porto, b: Pocinho–Régua or None (up)
    st=list(a[3]); T=via[-1][1]; m=st[0][1]; mid=[(q,m-1-d) for q,d in reversed(via)]
    pre=[]
    if b:
        off=mid[0][1]-2-b[3][-1][1]; pre=[(q,x+off) for q,x in b[3]]
        if ext: p=pre[0][1]-2; pre=[(q,p-d) for q,d in reversed(BDA)]+pre
    return [num,a[1],a[2],pre+mid[:-1]+[('MCN',m-1)]+st]
new=[]
for lo,hi in [('891','991'),('893','993'),('895','995'),('897','997'),('899',None)]:
    if lo in R: new.append(merge(R[lo],R.get(hi) if hi else None,lo,IRt)); print(lo,R[lo][3][0],R[lo][3][-1],'→',new[-1][3][-1], 'b' if hi in R else '-')
for lo,hi in [('890','990'),('892','992'),('894',None),('896','996'),('898',None)]:
    if lo in R: new.append(mergeUp(R[lo],R.get(hi) if hi else None,lo,IRt)); print(lo,R[lo][3][0],R[lo][3][-1],'←',new[-1][3][0])
if '4010' in R: new.append(mergeUp(R['4010'],None,'4010',ALL))
if '4011' in R: new.append(merge(R['4011'],None,'4011',ALL))
drop={'891','893','895','897','899','991','993','995','997','890','892','894','896','898','990','992','994','996','4010','4011'}
rows=[r for r in rows if r[0] not in drop]+new
# keep what runs in one of the three shifts
W={'T':(330,600),'F':(990,1260),'S':(420,690)}
keep=[]
for n,c,d,st in rows:
    dd=''.join(x for x in d if st[0][1]<=W[x][1]-3 and st[-1][1]>=W[x][0]+2)
    if dd: keep.append([n,c,dd,st])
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
print('trains',len(enc),'bytes',sum(map(len,enc)),{x:sum(x in e.split('|')[2] for e in enc) for x in 'TSF'})
