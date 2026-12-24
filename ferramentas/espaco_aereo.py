"""Monta assets/espaco-aereo.json com os dados publicos do DECEA (GeoAISWEB).
Uso: python espaco_aereo.py [pasta com os .json ja baixados]
O DECEA publica uma emenda nova a cada 28 dias. No GitHub, .github/workflows/decea.yml roda este programa sozinho.
O arquivo so e trocado quando os dados mudaram e passaram nas conferencias; senao o programa para com erro.
Codigo de saida: 0 = tudo certo (com ou sem mudanca), 1 = dados do DECEA incompletos ou fora do ar."""
import json,math,os,sys,time,urllib.request
from concurrent.futures import ThreadPoolExecutor
from collections import defaultdict
AQUI=os.path.dirname(os.path.abspath(__file__)); SAI=os.path.join(AQUI,'..','assets','espaco-aereo.json')
URL='https://geoaisweb.decea.mil.br/geoserver/ICA/ows?service=WFS&version=1.0.0&request=GetFeature&outputFormat=application/json&typeName=ICA:'
def baixa(n):
    if len(sys.argv)>1: d=json.load(open(os.path.join(sys.argv[1],n+'.json'),encoding='utf-8'))
    else:
        for vez in range(4):
            try:
                with urllib.request.urlopen(urllib.request.Request(URL+n,headers={'User-Agent':'Mozilla/5.0'}),timeout=120) as r: d=json.load(r)
                break
            except Exception as e:
                print('tentativa',vez+1,n,type(e).__name__,e,file=sys.stderr)
                if vez==3: raise
                time.sleep(15*(vez+1))
    F=d['features']; assert F and len(F)>=(d.get('totalFeatures') or 0),n; return F
CAMADAS=('rwydirection','runway_v2','runway','airport','heliport','eac_p','eac_r','eac_d','CV_REH_BR_COMPLETO')
with ThreadPoolExecutor(3) as ex: DADOS=dict(zip(CAMADAS,ex.map(baixa,CAMADAS)))
le=DADOS.__getitem__
K=math.pi/180; r5=lambda v:round(v,5)
def xy(o,p): return ((p[0]-o[0])*111320*math.cos(o[1]*K),(p[1]-o[1])*110574)
def ll(o,q): return [r5(o[0]+q[0]/(111320*math.cos(o[1]*K))),r5(o[1]+q[1]/110574)]
def simp(L,tol):
    if len(L)<4: return L
    fica={0,len(L)-1}; P=[(0,len(L)-1)]; Q=[xy(L[0],p) for p in L]
    while P:
        a,b=P.pop(); m,k=0,-1; dx,dy=Q[b][0]-Q[a][0],Q[b][1]-Q[a][1]; q=dx*dx+dy*dy
        for i in range(a+1,b):
            x,y=Q[i][0]-Q[a][0],Q[i][1]-Q[a][1]; t=max(0,min(1,(x*dx+y*dy)/q)) if q else 0; d=math.hypot(x-t*dx,y-t*dy)
            if d>m: m,k=d,i
        if m>tol: fica.add(k); P+=[(a,k),(k,b)]
    return [L[i] for i in sorted(fica)]
def aneis(g):
    if not g: return []
    P=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']] if g['type']=='Polygon' else []
    return [[[r5(c[0]),r5(c[1])] for c in simp(p[0],20)] for p in P if p and len(p[0])>3]
# declinacao magnetica perto de cada pista, tirada das cabeceiras publicadas
DEC=[]
for f in le('rwydirection'):
    p=f['properties']; t,m=p.get('truebrg'),p.get('magbrg')
    if t is None or m is None or not p.get('threshlat'): continue
    d=(t-m+180)%360-180
    if -30<d<2: DEC.append((p['threshlon'],p['threshlat'],d))
def dec(lo,la):
    v=sorted(DEC,key=lambda q:(q[0]-lo)**2+(q[1]-la)**2)[:7]; w=sorted(x[2] for x in v); return w[len(w)//2]
PI=defaultdict(list)
for f in le('runway_v2'):
    p,g=f['properties'],f['geometry']
    if p.get('abandoned')=='YES' or not g: continue
    c=g['coordinates'][0] if g['type']=='Polygon' else g['coordinates'][0][0]; c=c[:-1] if c[0]==c[-1] else c
    if len(c)<4: continue
    o=c[0]; Q=[xy(o,x) for x in c]
    a,b=max(((i,j) for i in range(len(Q)) for j in range(i)),key=lambda t:math.dist(Q[t[0]],Q[t[1]]))
    A,B=Q[a],Q[b]; L=math.dist(A,B)
    if not 100<L<8000: continue
    # meio de cada cabeceira: media dos cantos no primeiro e no ultimo decimo da pista
    u=((B[0]-A[0])/L,(B[1]-A[1])/L); s=[((q[0]-A[0])*u[0]+(q[1]-A[1])*u[1],q) for q in Q]
    m=lambda T:(sum(q[0] for q in T)/len(T),sum(q[1] for q in T)/len(T))
    PI[p['airport_pk']].append(ll(o,m([q for x,q in s if x<L*.1]))+ll(o,m([q for x,q in s if x>L*.9])))
TAM=defaultdict(list)
for f in le('runway'):
    p=f['properties']; i=str(p.get('ident') or '')[:2]
    if p.get('type')!='RWY' or p.get('abandoned')=='YES' or not i.isdigit(): continue
    n=float(p.get('runwayleng') or 0)*(.3048 if p.get('nominallen')=='FT' else 1)
    if 100<n<8000: TAM[p['airport_pk']].append((int(i)*10,n))
A=[];em='';st=defaultdict(int)
for f in le('airport'):
    p=f['properties']; la,lo,k=p['latitude_dec'],p['longitude_dec'],p['airport_pk']; em=max(em,str(p.get('emenda') or '')[:10])
    R,e=PI.get(k),0
    if not R:
        R=[];e=1
        for rumo,n in TAM.get(k,[]):
            t=(rumo+dec(lo,la))*K; v=(math.sin(t)*n/2,math.cos(t)*n/2); R.append(ll((lo,la),(-v[0],-v[1]))+ll((lo,la),v))
        if not R: e=2
    st[e]+=1
    A.append([r5(lo),r5(la),f"{p['nome'].strip()} ({p.get('ciad') or p.get('localidade_id')})"+(f", {p['cidade'].strip()}" if p.get('cidade') and p['cidade'].strip().lower() not in p['nome'].lower() else ''),1 if p.get('tipo_util')=='PUB' else 0,e,R])
H=[]
for f in le('heliport'):
    p=f['properties']; H.append([r5(p['longitude_dec']),r5(p['latitude_dec']),f"{p['nome'].strip()} ({p.get('ciad') or p.get('localidade_id')})",1 if 'IFR' in (p.get('opr') or '') else 0])
Z=[]
pes=lambda v,u:None if v is None else round(v*(100 if u=='FL' else 1))
for t in 'prd':
    for f in le('eac_'+t):
        p=f['properties']; G=aneis(f['geometry'])
        for g in G: Z.append([t,f"{p['id']} {(p.get('nome') or '').strip()}".strip(),pes(p.get('lowerlimit'),p.get('uom_llimit')) or 0,pes(p.get('upperlimit'),p.get('uom_ulimit')),g])
for f in le('CV_REH_BR_COMPLETO'):
    p=f['properties']
    for g in aneis(f['geometry']): Z.append(['h',f"{(p.get('nome') or '').strip()} ({(p.get('carta_nome') or '').strip()})",0,p.get('altcomp'),g])
NOVO={'emenda':em,'a':A,'h':H,'z':Z}
VELHO=json.load(open(SAI,encoding='utf-8')) if os.path.exists(SAI) else None
conta=lambda D:{'aerodromos':len(D['a']),'com pista':sum(1 for x in D['a'] if x[5]),'helipontos':len(D['h']),**{'area '+t:sum(1 for z in D['z'] if z[0]==t) for t in 'prdh'}}
ordem=lambda D:[D['emenda']]+[sorted(json.dumps(x,ensure_ascii=False) for x in D[k]) for k in 'ahz']
if VELHO:
    if em<VELHO['emenda']: sys.exit(f"ERRO: a emenda do DECEA ({em}) e mais antiga que a publicada ({VELHO['emenda']})")
    n,v=conta(NOVO),conta(VELHO); ruim=[f'{k}: {v[k]} -> {n[k]}' for k in v if n[k]<v[k]*.85 or n[k]>v[k]*1.3+5]
    if ruim: sys.exit('ERRO: quantidade fora do esperado, nada foi trocado. '+'; '.join(ruim))
    if ordem(NOVO)==ordem(VELHO): print('sem mudanca | emenda',em,n); sys.exit(0)
with open(SAI+'.novo','w',encoding='utf-8',newline='') as f: f.write(json.dumps(NOVO,ensure_ascii=False,separators=(',',':')))
os.replace(SAI+'.novo',SAI)
print('emenda',em,'| aerodromos',len(A),'| pista desenhada',st[0],'estimada',st[1],'sem pista',st[2],'| helipontos',len(H),'| areas',len(Z),'|',os.path.getsize(SAI)//1024,'KB | declinacoes',len(DEC))
for n in ('Campo Grande','Bonito'): print([a for a in A if n in a[2]][:3])