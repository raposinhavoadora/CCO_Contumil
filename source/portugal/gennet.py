# national network: turns the Diretório's station tables (blocks.json) and the layout below into track-building calls
import json,re,unicodedata
B=json.load(open('blocks.json'))
nz=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
BY={}
for b in B:
    n=re.sub(r'\d+ \(em.*','',' '.join(b['name'])).replace('(*)','').strip()
    BY.setdefault(nz(n),b)
num=lambda s:int(float(re.sub(r'[^\d,].*','',s).replace(',','.') or 0)) if re.match(r'\d',s) else 0
used=[]
def roads(key,goods=1,keep=None,drop=(),main=('I','II'),minS=200,tops=(),bi=None,ren=None,add=()):
    """[name, usable length, platform] for each running road (joined sections I + I-A as one) and the longest secondary roads"""
    b=BY.get(nz(key)); assert b,'no block '+key
    used.append(nz(key)); out=[]
    for g in b['grp']:
        if g['k']!='C': continue
        N=[x.replace(' ','') for x in g['n']]; L=[num(x) for x in g.get('L',[])]; P=[num(x) for x in g.get('P',[])]
        N=[x for x in N if x!='(m)']
        for i,n in enumerate(N):
            l=L[i] if i<len(L) else 0; p=P[i] if i<len(P) else 0
            base=re.match(r'(I{1,3}|IV|VI{0,3}|IX|XI{0,3}|XI?V?|V)(?![A-Z])',n.split('+')[0].replace('-','').replace('A','').replace('B',''))
            bn=base.group(1) if base else n
            r=next((q for q in out if q[0]==bn),None)
            if r: r[1]=max(r[1],l); r[2]=max(r[2],p)
            else: out.append([bn,l,p])
    if keep: out=[q for q in out if q[0] in keep]
    out=[q for q in out if q[1]>0 and q[0] not in drop]
    sec=[]
    for g in b['grp']:
        if g['k']!='S': continue
        for n,l in zip(g['n'],g.get('L',[])):
            if num(l)>=minS: sec.append([n.replace(' ',''),num(l),0])
    sec.sort(key=lambda q:-q[1])
    for q in sec[:goods]:
        if not any(r[0]==q[0] for r in out): out.append(q)
    out+= [list(a) for a in add]
    for q in out: q.append('M' if q[0] in main else '')
    return out
OP={'M':'M','DEP':'{ depot: 1 }','T':'{ term: 1 }','':'' }
def js_roads(rs): return '['+', '.join("['%s', %d, %d%s]"%(n,l,p,', '+OP[o] if o else '') for n,l,p,o in rs)+']'
ST=[]; ROW=[]
def emit(s): ROW.append(s)
def typ(t,rs,tops=()):
    names=[r[0] for r in rs]
    if t[0]=='S' or t=='S':
        pass
    top=['I']+[n for n in names if n in tops]; bot=['II']+[n for n in names if n not in tops and n not in('I','II')]
    D="['%s', '%s']"%(' '.join(top),' '.join(bot)); allr=' '.join(['I']+[n for n in names if n!='I']); S="'%s'"%allr
    W={'D':D,'S':S,'E':None}[t[0]]; E={'D':D,'S':S,'E':None}[t[1]]
    order=[r for r in rs if r[0] in tops]+[r for r in rs if r[0]=='I']+[r for r in rs if r[0]=='II']+[r for r in rs if r[0] not in tops and r[0] not in('I','II')]
    return order,W,E
# long lines shared out between desks, so that each desk fits on the screen with its signals visible
SPLIT={**dict.fromkeys(('FUN','AMO','LZN','SCS','SMC','MSS'),30),**dict.fromkeys(('ACN','LDS','CNV','VPZ','FDA','TTS','COV','BMT','JBE'),31),**dict.fromkeys(('SMM','BNC','AJU','JEV','JEL','ELV'),32)}
def st(ID,name,km,desk,key=None,t='DD',h=0,gap=None,vt=None,w=None,y='YN',tops=(),rs=None,o='',**k):
    rs=rs or roads(key or name,tops=tops,**k)
    order,W,E=typ(t,rs,tops)
    q=[]
    if t[0]=='D' or t[1]=='D': q.append("c: 'II'")
    else: q.append("l: 'I'")
    if t=='DD': q.append('dirMain: 1')
    q.append('w: %d'%(w or (90 if len(rs)<3 else 110)))
    q.append('vt: %d'%(vt or 90))
    q.append('W: [%s]'%(W or '')); q.append('E: [%s]'%(E or ''))
    if o: q.append(o)
    emit("  put(%s, %s, '%s', '%s', %s, %d, %s, { %s });"%((40+56*h) if gap is None else gap,y,ID,name.replace("'","’"),km,SPLIT.get(ID,desk),js_roads(order),', '.join(q)))
    ST.append(ID)
def raw(ID,name,km,desk,y,gap,rs,o):
    if isinstance(gap,int) and gap<12: gap=40+56*gap
    rs=[(q+['M' if q[0] in('I','II') else ''])[:4] if len(q)==3 else q for q in rs]
    emit("  put(%s, %s, '%s', '%s', %s, %d, %s, { %s });"%(gap,y,ID,name,km,SPLIT.get(ID,desk),js_roads(rs) if isinstance(rs,list) else rs,o)); ST.append(ID)
LINES=[]
def ln(kind,a,b,v,halts=(),o=''):
    H='['+', '.join("['%s', %s]"%(n,k) for n,k in halts)+']'
    LINES.append("  %s(s.%s, %s, s.%s, %s, %s, %s%s);"%(kind[0],a[0],a[1],b[0],b[1],v,H,', { %s }'%o if o else '') if kind[0]=='D' else
      "  sline(s.%s, s.%s.ports.%s, s.%s, s.%s.ports.%s, { v: %s, halts: H(%s)%s });"%(a[0],a[0],a[1],b[0],b[0],b[1],v,H,', '+o if o else ''))
GAP={}
# horizontal room for the halts between two stations
def gaps(seq):
    for prev,ID,n in seq: GAP[ID]=36+58*n
exec(open('layout.py').read())
open('south_stations.js','w').write('\n'.join(ROW)); open('south_lines.js','w').write('\n'.join(LINES))
print(len(ST),'stations',len(set(ST)),'lines',len(LINES))
allb=[b for b in B if any(g['k']=='C' and any(num(x)>0 for x in g.get('L',[])) for g in b['grp'])]
miss=[' '.join(b['name']) for b in allb if nz(re.sub(r'\d+ \(em.*','',' '.join(b['name'])).replace('(*)','').strip()) not in used]
print('in the document, not taken from it here:',miss)
