# 2026-12-27 래피드슈터 전직 스킬 재료 → assets/img/town/rp-*.webp
#  여신 둘 (사용자 그림: 텍스쳐 템플릿/내 디자인2/바람의 여신 (기도, 바람).webp) + 회오리 결 · 빛줄기 · 빛의 화살 · 충돌 10장면 (잡음으로 그림)
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/rapid-fx.py
import os
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter, label, sum as nsum
os.chdir('assets/img/town')
R=np.random.default_rng(7)
def noise(x,y,z,g=R.random((32,32,32))): return map_coordinates(g,[np.mod(x,32),np.mod(y,32),np.mod(z,32)],order=3,mode='grid-wrap',prefilter=False)
def fbm(x,y,z,o=5):
    s=0;a=.5;n=0
    for i in range(o): s=s+a*noise(x*2**i+i*7.3,y*2**i+i*3.1,z*2**i+i*5.7); n+=a; a*=.55
    s/=n; lo,hi=np.percentile(s,2),np.percentile(s,98); return np.clip((s-lo)/(hi-lo),0,1)
ST=np.array([[0,18,74,168],[.3,34,138,226],[.6,104,214,250],[.85,206,246,255],[1,255,255,255]],float)
SG=np.array([[0,150,70,6],[.3,232,142,22],[.6,255,206,84],[.85,255,242,190],[1,255,255,250]],float)
def save(d,al,name,st=ST,q=90):
    d=np.clip(d,0,1); rgb=np.stack([np.interp(d,st[:,0],st[:,i]) for i in (1,2,3)],-1); a=np.clip(al,0,1)*255; m=Image.fromarray(np.dstack([rgb,a]).astype(np.uint8),'RGBA'); m.save(name,'WEBP',quality=q,method=6,alpha_quality=92,exact=True); print(name,m.size,os.path.getsize(name)//1024,'KB'); return m
# 1) 회오리 결: 로그 나선으로 휘감긴 바람
def swirl(name,seed,tw,hole,arms):
    n=640; Y,X=np.mgrid[0:n,0:n]; x=(X-n/2+.5)/(n/2); y=(Y-n/2+.5)/(n/2); r=np.hypot(x,y)+1e-6; th=np.arctan2(y,x); L=np.log(r); t=th+tw*L
    f=fbm(np.cos(t)*2.2+seed,np.sin(t)*2.2+seed*2,L*.9+seed); fine=fbm(np.cos(t)*7+seed,np.sin(t)*7,L*1.3+3,4); arm=.5+.5*np.cos(arms*t+2.6*f)
    d=(.38*f+.34*fine+.42*arm*f)*1.15; d=np.clip((d-.36)/.5,0,1)**1.25
    m=np.clip((r-hole)/.2,0,1)*np.clip((1-r)/.42,0,1)**1.1; m=m*m*(3-2*m); d=d*m; save(d**.85,np.clip(d*1.5,0,1)**.9,name)
swirl('rp-sw0.webp',1.3,2.6,.2,3); swirl('rp-sw1.webp',9.1,3.6,.34,4)
# 2) 빛줄기 (머리 = 오른쪽): 하얀 심 + 번지는 하늘빛 꼬리
def streak(name,w,h,st,core,arrow):
    S=3; W,H=w*S,h*S; Y,X=np.mgrid[0:H,0:W]; u=(X+.5)/W; v=((Y+.5)/H-.5)*2; hx=.9
    k=np.clip(u/hx,0,1); th=(.02+.26*k**2.2)*core; body=np.exp(-(v/th)**2)*k**1.5*np.clip((hx+.03-u)/.05,0,1); halo=np.exp(-(v/(.12+.5*k**1.8))**2)*k**2.2*np.clip((1-u)/.12,0,1)*.55
    wob=fbm(u*9,v*2+4,np.zeros_like(u)+2,4); halo*=(.45+.9*wob)*np.clip(1-np.hypot(np.clip((u-.84)/.16,0,1),v)**2,0,1)**2; d=np.maximum(body,halo*.62); al=np.maximum(body*1.25,halo)
    if arrow:   # 또렷한 화살촉 + 깃
        a=np.clip((u-.68)/.3,0,1); hd=((u>.68)&(u<.98)&(np.abs(v)<.36*np.maximum(0,1-a)**1.15)&(u-.68>.1*(1-np.clip(np.abs(v)/.36,0,1)))).astype(float); q=np.maximum(hd,((u>.3)&(u<.9)&(np.abs(v)<.05)).astype(float))
        for c0 in (.3,.355,.41): fi=(u-c0)/.12; q=np.maximum(q,((fi>0)&(fi<1)&(np.abs(np.abs(v)-.24*(1-np.clip(fi,0,1)))<.035)).astype(float)*np.clip(fi*1.2,0,1)*.6)
        q=gaussian_filter(q,S*.7); g=gaussian_filter(q,S*4)*np.clip(1-np.hypot(np.clip((u-.84)/.16,0,1),v)**2,0,1)**1.6*np.clip(u/.2,0,1); g/=g.max(); d=np.maximum(d*.8,np.maximum(q,g*.75)); al=np.maximum(al,np.maximum(q*1.2,g*.85))
    d=np.clip(d,0,1); A=np.clip(al,0,1)[...,None]; C=np.stack([np.interp(d,st[:,0],st[:,i]) for i in (1,2,3)],-1)*A; dn=lambda z:np.stack([np.asarray(Image.fromarray(z[...,i].astype(np.float32)).resize((w*2,h*2),Image.BOX)) for i in range(z.shape[-1])],-1); A2=dn(A); C2=dn(C)/np.maximum(A2,1e-3); Image.fromarray(np.clip(np.dstack([C2,A2*255])+.5,0,255).astype(np.uint8),'RGBA').save(name+'.webp','WEBP',lossless=True,exact=True,method=6); print(name,os.path.getsize(name+'.webp')//1024,'KB')
streak('rp-sk0',150,30,ST,1,0); streak('rp-skg',150,30,SG,1,0); streak('rp-ha0',170,58,ST,.7,1); streak('rp-hag',170,58,SG,.7,1)
# 3) 충돌: 결이 갈라지며 사방으로 터지는 10장면
def burst(name,st,seed):
    F=10; n=200; out=Image.new('RGBA',(n*F,n)); Y,X=np.mgrid[0:n,0:n]; x=(X-n/2+.5)/(n/2); y=(Y-n/2+.5)/(n/2); r=np.hypot(x,y)+1e-6; th=np.arctan2(y,x)
    sp=fbm(np.cos(th)*3.4+seed,np.sin(th)*3.4+seed,np.zeros_like(r)+seed,4); sp2=fbm(np.cos(th)*9+seed,np.sin(th)*9,np.zeros_like(r)+seed+4,3)
    for i in range(F):
        t=i/(F-1); e=1-(1-t)**2.2; Rm=(.34+.66*e)*(.4+.62*sp**1.3*(.5+.5*sp2)+.12*sp2); Ri=max(0,e*1.05-.32)*Rm*.9
        n1=fbm(np.cos(th)*5+seed,np.sin(th)*5,np.log(r)*2.4-t*3+seed,4); edge=np.clip((Rm-r)/(.09+.1*e),0,1)*np.clip((r-Ri)/(.05+.2*e),0,1); er=np.clip((n1-(-.3+1.2*t**1.9))/.28,0,1); d=edge*er; cr=np.exp(-(r/(.34*(1-t)+.02))**2)*(1-t)**1.5; d=np.maximum(d*(1-.35*t),cr); al=np.clip(d*1.5,0,1); dd=np.clip(d*(1.12-.5*t),0,1)
        rgb=np.stack([np.interp(dd,st[:,0],st[:,c]) for c in (1,2,3)],-1); out.paste(Image.fromarray(np.dstack([rgb,al*255]).astype(np.uint8),'RGBA'),(i*n,0))
    out.save(name,'WEBP',quality=88,method=6); print(name,os.path.getsize(name)//1024,'KB')
burst('rp-bu0.webp',ST,3.3); burst('rp-bug.webp',SG,11.7)
# 4) 바람의 여신: 두 장으로 나누고 떨어진 점을 지움
G=np.asarray(Image.open('../../../텍스쳐 템플릿/내 디자인2/바람의 여신 (기도, 바람).webp').convert('RGBA'))
for n,x0,x1 in (('rp-gdp',20,666),('rp-gdc',700,1404)):
    a=G[:,x0:x1].copy(); l,k=label(a[...,3]>40); s=nsum(a[...,3]>40,l,range(1,k+1)); a[...,3]=np.where(np.isin(l,[i+1 for i in range(k) if s[i]>60]),a[...,3],0); Image.fromarray(a[2:702]).save(n+'.webp','WEBP',quality=92,method=6); print(n,os.path.getsize(n+'.webp')//1024,'KB')
