# 2026-12-27 래피드슈터 전직 스킬 재료 → assets/img/town/rp-*.webp  (2차: 사용자 "정신없고 조잡" → 폭발 그림 · 많은 파티클을 버림)
#  sw0 sw1 회오리 결 · rg 바람 고리 · tr 빛줄기 · ar 빛의 화살 · fl 반짝임 + 여신 둘 (사용자 그림: 텍스쳐 템플릿/내 디자인2/바람의 여신 (기도, 바람).webp)
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/rapid-fx.py
import os
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter, label, sum as nsum
os.chdir('assets/img/town'); PI=np.pi
SK=np.array([[0,46,150,226],[.4,86,192,246],[.75,190,236,255],[1,255,255,255]],float)   # 세기 → 색 (하늘빛 하나)
ss=lambda x:(lambda k:k*k*(3-2*k))(np.clip(x,0,1))
def save(I,A,name,S=2):
    rgb=np.stack([np.interp(np.clip(I,0,1),SK[:,0],SK[:,c]) for c in (1,2,3)],-1); A=np.clip(A,0,1); P=np.dstack([rgb*A[...,None],A]); h,w=A.shape; P=P.reshape(h//S,S,w//S,S,4).mean((1,3)); a=P[...,3:]; o=np.dstack([P[...,:3]/np.maximum(a,1e-4),a*255]); Image.fromarray(np.clip(o+.5,0,255).astype(np.uint8),'RGBA').save(name+'.webp','WEBP',quality=92,method=6,alpha_quality=100,exact=True); print(name,(w//S,h//S),os.path.getsize(name+'.webp')//1024,'KB')
def polar(n): Y,X=np.mgrid[0:n,0:n]; x=(X-n/2+.5)/(n/2); y=(Y-n/2+.5)/(n/2); return np.hypot(x,y)+1e-6,np.arctan2(y,x)
# 회오리 결 (2026-12-27 사용자: "토네이도 텍스쳐 자체는 좋았어, 과하게 쓰지 말라는 것")
R=np.random.default_rng(7)
def noise(x,y,z,g=R.random((32,32,32))): return map_coordinates(g,[np.mod(x,32),np.mod(y,32),np.mod(z,32)],order=3,mode='grid-wrap',prefilter=False)
def fbm(x,y,z,o=5):
    s=0;a=.5;n=0
    for i in range(o): s=s+a*noise(x*2**i+i*7.3,y*2**i+i*3.1,z*2**i+i*5.7); n+=a; a*=.55
    s/=n; lo,hi=np.percentile(s,2),np.percentile(s,98); return np.clip((s-lo)/(hi-lo),0,1)
ST=np.array([[0,18,74,168],[.3,34,138,226],[.6,104,214,250],[.85,206,246,255],[1,255,255,255]],float)
def save0(d,al,name,st=ST,q=90):
    d=np.clip(d,0,1); rgb=np.stack([np.interp(d,st[:,0],st[:,i]) for i in (1,2,3)],-1); a=np.clip(al,0,1)*255; m=Image.fromarray(np.dstack([rgb,a]).astype(np.uint8),'RGBA'); m.save(name,'WEBP',quality=q,method=6,alpha_quality=92,exact=True); print(name,m.size,os.path.getsize(name)//1024,'KB'); return m
# 1) 회오리 결: 로그 나선으로 휘감긴 바람
def swirl(name,seed,tw,hole,arms):
    n=640; Y,X=np.mgrid[0:n,0:n]; x=(X-n/2+.5)/(n/2); y=(Y-n/2+.5)/(n/2); r=np.hypot(x,y)+1e-6; th=np.arctan2(y,x); L=np.log(r); t=th+tw*L
    f=fbm(np.cos(t)*2.2+seed,np.sin(t)*2.2+seed*2,L*.9+seed); fine=fbm(np.cos(t)*7+seed,np.sin(t)*7,L*1.3+3,4); arm=.5+.5*np.cos(arms*t+2.6*f)
    d=(.38*f+.34*fine+.42*arm*f)*1.15; d=np.clip((d-.36)/.5,0,1)**1.25
    m=np.clip((r-hole)/.2,0,1)*np.clip((1-r)/.42,0,1)**1.1; m=m*m*(3-2*m); d=d*m; save0(d**.85,np.clip(d*1.5,0,1)**.9,name)
swirl('rp-sw0.webp',1.3,2.6,.2,3); swirl('rp-sw1.webp',9.1,3.6,.34,4)
# 고리: 굵기가 부드럽게 변하는 초승달 둘이 맞물린 얇은 고리
n=1024; r,th=polar(n); I=np.zeros_like(r); A=np.zeros_like(r)
for ph,R in ((.4,.93),(PI+.4,.93)):
    d=np.mod(th-ph,2*PI)/(PI*1.06); k=np.clip(d,0,1); w=.13*np.sin(PI*k**1.5)**1.1+1e-4; q=(R-r)/w; b=np.where((d<1)&(q>0),np.exp(-q*1.5)*ss((2.4-q)/1.4),0)*ss((R-r)/.006); e=np.where(d<1,np.exp(-((r-R+.012)/(.017*np.sin(PI*k)**.9+1e-4))**2),0); a=np.minimum(1,b*.95+e); I=np.maximum(I,np.clip(b*.6+e,0,1)); A=np.maximum(A,a)
save(I,A,'rp-rg')
# 빛줄기 (머리 = 오른쪽)
def bar(w,h): Y,X=np.mgrid[0:h*2,0:w*2]; return (X+.5)/(w*2),((Y+.5)/(h*2)-.5)*2
u,v=bar(360,48); k=np.clip(u/.95,0,1); cap=np.sqrt(np.clip((.985-u)/.05,0,1)); t0=.30*k**1.5*cap+1e-4; core=np.exp(-(v/t0)**4); halo=np.exp(-(v/(.75*k**1.3*cap+1e-4))**2*2.2)*k**1.5*ss((1-u)/.04); A=np.maximum(core*k**.8,halo*.42); save(np.clip(core*(.55+.45*k)+halo*.2,0,1),A*ss((1-np.abs(v))/.1),'rp-tr')
# 빛의 화살: 날렵한 촉 + 짧은 깃 + 뒤로 풀리는 빛
u,v=bar(420,110); hd=(u-.76)/.225; H=ss((np.where(hd<.12,hd/.12*.40,.40*np.clip(1-(hd-.12)/.88,0,1)**1.05)-np.abs(v))/.035)*(hd>0)*(hd<1); H*=ss((hd-.16*(1-np.abs(v)/.4)-.0)/.03)
sh=np.exp(-(v/.045)**4)*ss(u/.55)*(u<.84); ft=np.zeros_like(u)
for c in (.27,.325): f=(u-c)/.13; ft=np.maximum(ft,ss((.05-np.abs(np.abs(v)-.30*np.clip(1-f,0,1)))/.03)*(f>0)*(f<1)*ss(f*2.2))
q=np.maximum(np.maximum(H,sh),ft*.9); gl=gaussian_filter(q,16)*np.sqrt(np.clip(1-np.abs(v),0,1)); tail=np.exp(-(v/(.42*np.clip(u/.8,0,1)**1.4+1e-4))**2)*np.clip(u/.8,0,1)**2*(u<.98)*.35*ss((.98-u)/.2); A=np.maximum(q,np.maximum(gl*.75,tail)); save(np.clip(q+gl*.35,0,1),A*ss((1-np.abs(v))/.12)*ss((1-u)/.012),'rp-ar')
# 반짝임: 가늘고 긴 네 갈래 + 부드러운 속빛
n=640; Y,X=np.mgrid[0:n,0:n]; x=np.abs((X-n/2+.5)/(n/2)); y=np.abs((Y-n/2+.5)/(n/2)); r=np.hypot(x,y); lx=np.exp(-(y/(.055*np.clip(1-x,0,1)**1.7+1e-4))**2); ly=np.exp(-(x/(.055*np.clip(1-y/.72,0,1)**1.7+1e-4))**2); cr=np.exp(-(r/.13)**2); hz=np.exp(-(r/.42)**2)*.42*ss((1-r)/.3); q=np.maximum(np.maximum(lx,ly),cr); save(np.clip(q+hz*.4,0,1),np.maximum(q,hz),'rp-fl')
# 바람의 여신: 두 장으로 나누고 떨어진 점을 지움
G=np.asarray(Image.open('../../../텍스쳐 템플릿/내 디자인2/바람의 여신 (기도, 바람).webp').convert('RGBA'))
for n,x0,x1 in (('rp-gdp',20,666),('rp-gdc',700,1404)):
    a=G[:,x0:x1].copy(); l,k=label(a[...,3]>40); s=nsum(a[...,3]>40,l,range(1,k+1)); a[...,3]=np.where(np.isin(l,[i+1 for i in range(k) if s[i]>60]),a[...,3],0); Image.fromarray(a[2:702]).save(n+'.webp','WEBP',quality=92,method=6); print(n,os.path.getsize(n+'.webp')//1024,'KB')
