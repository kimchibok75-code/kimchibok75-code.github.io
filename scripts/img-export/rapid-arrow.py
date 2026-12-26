# 2026-12-27 래피드슈터 빛의 화살 → assets/img/town/rp-ha0(하늘빛) · rp-hag(금빛).webp
#  사용자 그림(텍스쳐 템플릿/내 디자인3/래피드슈터 빛 화살.png, 검은 바탕) 그대로: 검은 바탕을 투명으로, 게임에서 작아도 촉 · 깃이 보이게 가운데 화살대만 줄임
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/rapid-arrow.py
import os
import numpy as np
from PIL import Image
im=np.asarray(Image.open('텍스쳐 템플릿/내 디자인3/래피드슈터 빛 화살.png').convert('RGB')).astype(float)/255
CY=468.5; PAD=76; y0=int(CY-65-PAD+26); y1=int(CY+65+PAD-26)
a=im[y0:y1,206:700]; b=im[y0:y1,1120:1540]; k=np.linspace(0,1,40)[None,:,None]   # 화살대 700~1120 덜어 냄, 이음매 40px 섞음
b[:, :40]=a[:,-40:]*(1-k)+b[:,:40]*k; z=np.concatenate([a[:,:-40],b],1); H,W=z.shape[:2]; tip=(1484-1120+494-40)/W
m=z.max(2); al=np.clip((m-.02)/.98,0,1)**.55; c=np.clip(z/np.maximum(m,.02)[...,None],0,1)
from scipy.ndimage import gaussian_filter, maximum_filter
# 사용자: 더 밝게 → 심은 하얗게 달구고 살짝 두껍게, 바로 둘레는 진한 파랑(밝은 맵에서도 또렷), 바깥은 부드러운 빛
hot=gaussian_filter(maximum_filter(np.clip((m-.5)/.5,0,1),5),1.1); rim=np.clip(gaussian_filter(maximum_filter((m>.35).astype(float),9),2.6)*1.15,0,1)
c=c*(1-rim[...,None]*(1-hot[...,None])*.75)+np.array([.03,.42,1.])*(rim[...,None]*(1-hot[...,None])*.75); c=c+(1-c)*(.8*hot**1.1)[...,None]; al=np.maximum(np.maximum(al,rim*.92),hot)
ex=np.minimum(1,np.minimum(np.arange(W),np.arange(W)[::-1])/24)[None,:]; ey=np.minimum(1,np.minimum(np.arange(H),np.arange(H)[::-1])/18)[:,None]; al*=ex*ey
w=520; h=round(w*H/W)
for name,gold in (('ha0',0),('hag',1)):
    q=c.copy()
    if gold: q=np.stack([np.maximum(q[...,2],.98),np.clip(q[...,1]*.92+.1,0,1),q[...,0]*.95],-1)
    P=np.dstack([q*al[...,None],al]); P=np.stack([np.asarray(Image.fromarray(P[...,i].astype(np.float32)).resize((w,h),Image.LANCZOS)) for i in range(4)],-1); A=np.clip(P[...,3:],0,1); Q=np.clip(P[...,:3]/np.maximum(A,1e-3),0,1)
    p=f'assets/img/town/rp-{name}.webp'; Image.fromarray((np.dstack([Q,A])*255+.5).astype('uint8'),'RGBA').save(p,'WEBP',quality=92,alpha_quality=95,method=6); print(p,(w,h),os.path.getsize(p)//1024,'KB','촉 끝',round(tip,3))
