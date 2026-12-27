# the northern timetable, cut out of the national one (portugal/cpdata.json): the part of each CP train north of Aveiro.
# Long-distance trains enter or leave at the Lisboa boundary, three to four minutes from Aveiro.
import json
B='0123456789abcdefghijklmnopqrstuvwxyz'
def b36(v,w):
    s=''
    for _ in range(w): s=B[v%36]+s; v//=36
    return s
def dec(p):
    d=json.load(open(p)); L=d['L']
    for e in d['T']:
        n,c,dd,t0,s=e.split('|'); t=int(t0); st=[]; i=0
        while i<len(s):
            q=L[int(s[i:i+2],36)]; i+=2
            if s[i]=='z': x=int(s[i+1:i+3],36); i+=3
            else: x=int(s[i],36); i+=1
            t+=x; st.append((q,t))
        yield n,c,dd,st
known=set(json.load(open('locs.json')))|{'TUI'}
W={'T':(330,600),'F':(990,1260),'S':(420,690)}; keep=[]
for n,c,dd,st in dec('../portugal/cpdata.json'):
    i=[j for j,(q,_) in enumerate(st) if q in known]
    if len({st[j][0] for j in i})<2: continue
    a,b=i[0],i[-1]; assert i==list(range(a,b+1)),(n,st)
    s=st[a:b+1]
    if a>0: s=[('LIS',s[0][1]-3)]+s
    if b<len(st)-1: s=s+[('LIS',s[-1][1]+4)]
    d=''.join(x for x in dd if x in W and s[0][1]<=W[x][1]-3 and s[-1][1]>=W[x][0]+2)
    if d: keep.append([n,c,d,s])
L=sorted({q for r in keep for q,_ in r[3]}); ix={q:i for i,q in enumerate(L)}; enc=[]
for n,c,d,st in sorted(keep,key=lambda r:(r[1],int(r[0]))):
    s='';p=st[0][1]
    for q,x in st: dl=x-p; assert 0<=dl<1296; s+=b36(ix[q],2)+(B[dl] if dl<35 else 'z'+b36(dl,2)); p=x
    enc.append(f"{n}|{c}|{d}|{st[0][1]}|{s}")
json.dump({'L':L,'T':enc},open('cpdata.json','w'),ensure_ascii=False)
print('trains',len(enc),{x:sum(x in e.split('|')[2] for e in enc) for x in 'TSF'})
