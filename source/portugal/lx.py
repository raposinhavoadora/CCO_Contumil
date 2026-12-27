import pdfplumber,re,json,sys
D='../pdf/'
TM=re.compile(r'^\d\d:\d\d$')
mn=lambda s:int(s[:2])*60+int(s[3:])
def tables(f,pi):
    with pdfplumber.open(D+f+'.pdf') as p:
        pg=p.pages[pi]; ws=pg.extract_words(x_tolerance=1.5,y_tolerance=2)
    w2=[]
    for w in ws:
        m=re.findall(r'\d\d:\d\d',w['text'])
        if len(m)>1 and re.fullmatch(r'(\d\d:\d\d)+',w['text']):
            dx=(w['x1']-w['x0'])/len(m)
            for i,t in enumerate(m): w2.append(dict(w,text=t,x0=w['x0']+i*dx,x1=w['x0']+(i+1)*dx))
        else: w2.append(w)
    ws=w2
    rows=[]
    for w in sorted(ws,key=lambda w:w['top']):
        for r in rows:
            if abs(r['y']-w['top'])<3.2: r['w'].append(w); break
        else: rows.append({'y':w['top'],'w':[w]})
    out=[];cur=None;pend=None;day=None
    for r in rows:
        r['w'].sort(key=lambda w:w['x0']); tx=[w['text'] for w in r['w']]; s=' '.join(tx)
        if re.search(r'Segunda[- ]',s): day='W'; cur=None; continue
        if re.search(r'Sábados, domingos',s) and 'Efetua' not in s: day='S'; cur=None; continue
        if day is None: continue
        if re.match(r'(LEGENDA|Siga)',s): break
        if 'Observações' in s and 'Remarks' in s and not any(TM.match(x) for x in tx):
            nums=[w for w in r['w'] if re.match(r'^\d+$',w['text'])]
            if nums: pend=nums
            continue
        if re.fullmatch(r'[\d\s]+',s): pend=r['w']; continue
        t=[w for w in r['w'] if TM.match(w['text'])]
        lab=' '.join(w['text'] for w in r['w'] if not TM.match(w['text']) and (not t or w['x1']<t[0]['x0']))
        lab=re.sub(r'\s+',' ',re.sub(r'\s(Observaç|Famílias|Ligação|Sintra /|Rossio Reg).*','',lab)).strip()
        if not t: 
            continue
        if cur is None or lab==cur['first'] and len(cur['rows'])>3: cur={'first':lab,'rows':[],'obs':pend,'day':day}; out.append(cur); pend=None
        if not lab: # the name is missing from this row: take it from the first table of the page
            prev=cur['rows'][-1][0] if cur['rows'] else None; seq=[l for l,_ in out[0]['rows']] if out else []
            if prev is None: lab='Cascais'
            elif 'cascais' in f: lab=prev
            else: lab=seq[seq.index(prev)+1]
        cur['rows'].append((lab,[((w['x0']+w['x1'])/2,w['text'],r['y']) for w in t]))
    return out
def trains(f,pi,tol,skipobs=()):
    res=[]
    for T in tables(f,pi):
        xs=sorted(x for _,ts in T['rows'] for x,_,_ in ts); cl=[]
        for x in xs:
            if cl and x-cl[-1][-1]<tol: cl[-1].append(x)
            else: cl.append([x])
        cen=[sum(c)/len(c) for c in cl]
        cols=[[] for _ in cen]
        for lab,ts in T['rows']:
            for x,t,_ in ts:
                i=min(range(len(cen)),key=lambda i:abs(cen[i]-x)); cols[i].append((lab,t))
        ob=['']*len(cen)
        for w in T['obs'] or []:
            x=(w['x0']+w['x1'])/2; i=min(range(len(cen)),key=lambda i:abs(cen[i]-x))
            if abs(cen[i]-x)<tol*2: ob[i]=w['text']
        for c,o in zip(cols,ob):
            if len(c)<2: print('short',f,pi,T['day'],c); continue
            v=[mn(t) for _,t in c]; v=[x+1440 if x<v[0]-600 else x for x in v]
            for i in range(1,len(v)-1):   # a misprint in the source: one time out of order between two good ones
                if v[i-1]<=v[i+1] and not v[i-1]<=v[i]<=v[i+1]: print('misprint',c[i],'between',c[i-1],c[i+1]); v[i]=(v[i-1]+v[i+1])//2
            if 'cascais' not in f and len({l for l,_ in c})<len(c): print('DUP',f,pi,T['day'],len(c),c[0],c[-1])
            bad=[c[i] for i in range(1,len(v)) if v[i]<v[i-1]]
            if bad: print('ORDER',f,pi,T['day'],c)
            res.append({'f':f,'day':T['day'],'obs':o,'st':[(l,x) for (l,_),x in zip(c,v)]})
    return res
if __name__=='__main__':
    al=[]
    for f,pis,tol in [('completo-comboios-urbanos-lisboa',range(4),5),('cascais-8nov-uteis',range(2),8),('cascais-8nov-fds',range(2),8),('comboios-urbanos-lisboa-sado',range(2),12)]:
        for pi in pis:
            r=trains(f,pi,tol); al+=r
            import collections
            print(f,pi,len(r),collections.Counter((t['day'],t['st'][0][0],t['st'][-1][0],len(t['st'])) for t in r).most_common(14))
    print(sorted({l for t in al for l,_ in t['st']}))
    json.dump(al,open('lx.json','w'),ensure_ascii=False)
