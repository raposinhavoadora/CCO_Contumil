# same table reader as for the north, run over the national set, plus the day notes
import importlib.util,json,sys,glob,os
from multiprocessing import Pool
sp=importlib.util.spec_from_file_location('p',sys.argv[1]); p=importlib.util.module_from_spec(sp); sp.loader.exec_module(p)
D=sys.argv[2]
def r(f):
    try: return f,p.run(f)
    except Exception as e: return f,str(e)
if __name__=='__main__':
    fs=[f[:-4] for f in sorted(glob.glob(D+'/*.pdf'))]
    with Pool(4) as po: res=po.map(r,fs,chunksize=1)
    al=[]
    for f,x in res:
        if isinstance(x,str): print('ERR',os.path.basename(f),x); continue
        for t in x: t['f']=os.path.basename(f)
        al+=x; print(len(x),os.path.basename(f),[(t['num'],t['cat'],t['obs'],t['st'][0],t['st'][-1]) for t in x[:1]], 'nonum',sum(1 for t in x if not t['num']))
    json.dump(al,open(sys.argv[3],'w'),ensure_ascii=False)
