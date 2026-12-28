// 👑 2026-12-28 사용자: 유일 칭호 2개 (한 사람만) — 최초의 패왕(은빛 교차 검 + 왕관) · 전설의 명장(교차 금망치). 시안 5개씩 중 둘 다 1번
//   머리 위 이름표 · 캐릭터창 · 프로필 · 도감이 모두 이 그림 하나를 같이 씀. 좌표 = 게임 단위, 글씨 가운데가 (0, 0), 오른쪽 반을 그려 그대로 뒤집음(좌우 대칭)
const FONT='800 11.5px "IBM Plex Sans KR", sans-serif';
const P=s=>new Path2D(s), INK='#3b1a06', N=v=>v.toFixed(2);
const lin=(g,a,b,...c)=>{const G=g.createLinearGradient(0,a,0,b);c.forEach(([o,k])=>G.addColorStop(o,k));return G};
const both=(g,f)=>{for(const k of [1,-1]){g.save();g.scale(k,1);f(g);g.restore()}};
const at=(g,x,y,r,k,f)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(k,k);f(g);g.restore()};
const AU=(g,a,b)=>lin(g,a,b,[0,'#fff8d6'],[.22,'#ffdf6e'],[.55,'#eda722'],[.82,'#b9700f'],[1,'#e8a93a']);
const ink=(g,p,w=1.3)=>{g.lineJoin='round';g.lineCap='round';g.strokeStyle=INK;g.lineWidth=w*2;g.stroke(p)};
// 이름판 모양 (i = 안쪽으로 들어간 만큼)
const OCT=(w,h)=>i=>{const W=w-i,H=h-i,c=5.4-i*.42;return P(`M${N(-W+c)} ${-H} L${N(W-c)} ${-H} L${W} ${N(-H+c)} L${W} ${N(H-c)} L${N(W-c)} ${H} L${N(-W+c)} ${H} L${-W} ${N(H-c)} L${-W} ${N(-H+c)} Z`)};
const LF=P('M0 0 Q1.7 -2.5 4.6 -2.1 Q7 -1.5 8.2 0 Q7 1.5 4.6 2.1 Q1.7 2.5 0 0 Z');
function plate(g,w,h,c){const f=OCT(w,h);ink(g,f(0));g.fillStyle=AU(g,-h,h);g.fill(f(0));
 g.strokeStyle=lin(g,-h,h,[0,'rgba(255,255,255,.95)'],[.3,'rgba(255,255,255,.25)'],[1,'rgba(255,236,170,.5)']);g.lineWidth=.7;g.stroke(f(.7));
 g.strokeStyle='#8a4d08';g.lineWidth=.7;g.stroke(f(1.9));g.strokeStyle='#ffe08a';g.lineWidth=.55;g.stroke(f(2.45));
 const q=f(3);g.fillStyle=lin(g,-h+3,h-3,[0,c[0]],[.5,c[1]],[1,c[2]]);g.fill(q);
 g.save();g.clip(q);const R=g.createRadialGradient(0,0,2,0,0,w*.8);R.addColorStop(0,c[3]);R.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=R;g.fillRect(-w,-h,w*2,h*2);
 both(g,()=>{g.globalAlpha=.2;g.fillStyle=c[4];for(let x=w-6;x>8;x-=11){at(g,x,h-3.4,-2.2,.75,q=>q.fill(LF));at(g,x,h-3.4,-.95,.75,q=>q.fill(LF));at(g,x-5.5,-h+3.4,2.2,.65,q=>q.fill(LF));at(g,x-5.5,-h+3.4,.95,.65,q=>q.fill(LF))}g.globalAlpha=1});
 g.fillStyle=lin(g,-h+3,-h+6.5,[0,'rgba(0,0,0,.45)'],[1,'rgba(0,0,0,0)']);g.fillRect(-w,-h,w*2,h);g.restore();
 g.strokeStyle='#4a2205';g.lineWidth=.8;g.stroke(q)}
function gem(g,x,y,r,c,ring=1){const d=(k)=>P(`M${x} ${N(y-r*k*1.25)} L${N(x+r*k)} ${y} L${x} ${N(y+r*k*1.25)} L${N(x-r*k)} ${y} Z`);if(ring){ink(g,d(1.5),1.1);g.fillStyle=AU(g,y-r*1.9,y+r*1.9);g.fill(d(1.5))}else ink(g,d(1),.8);
 g.fillStyle=c[1];g.fill(d(1));g.fillStyle=c[0];g.fill(P(`M${x} ${N(y-r*1.25)} L${N(x+r)} ${y} L${x} ${N(y-r*.1)} L${N(x-r)} ${y} Z`));g.fillStyle=c[2];g.fill(P(`M${x} ${N(y+r*1.25)} L${N(x+r)} ${y} L${x} ${N(y+r*.35)} L${N(x-r)} ${y} Z`));g.fillStyle='rgba(255,255,255,.8)';g.fill(P(`M${x} ${N(y-r*.95)} L${N(x+r*.36)} ${N(y-r*.35)} L${x} ${N(y-r*.2)} L${N(x-r*.36)} ${N(y-r*.35)} Z`));if(ring){g.strokeStyle='#6a1a08';g.lineWidth=.5;g.stroke(d(1))}}
const RU=['#ff8078','#e3252f','#9a0c1c'],EM=['#7dffc0','#14b46a','#067044'];
function leaf(g,k=1){g.save();g.scale(k,k);g.fillStyle=lin(g,-2.4,2.4,[0,'#fff1ae'],[.5,'#fbc23c'],[1,'#bf770f']);g.fill(LF);g.strokeStyle='rgba(130,72,6,.75)';g.lineWidth=.6;g.stroke(P('M1 0 L7 0'));g.restore()}
// 월계수: 점마다 [x,y,각도,크기]
function sprig(g,L){for(const [x,y,r,k] of L)at(g,x,y,r,k,q=>ink(q,LF,1.15));for(const [x,y,r,k] of L)at(g,x,y,r,1,q=>leaf(q,k))}
const CREST=[[13,-.6,-.02,.72],[9.6,-1,-.62,.74],[9.4,.2,.3,.6],[6,-1.4,-1,.76],[5.4,-.2,-.25,.72],[2.6,-1,-1.3,.7]];
const FOOT=[[11,.6,.02,.62],[7.6,1,.55,.62],[7.4,0,-.25,.52],[4,1.2,.85,.6],[3.6,.2,.2,.6]];
function crown(g,y,k=1){at(g,0,y,0,k,g=>{const p=P('M-7 3 L-8.4 -4 L-4.4 -1.2 L0 -8 L4.4 -1.2 L8.4 -4 L7 3 Q0 1.6 -7 3 Z');ink(g,p);g.fillStyle=AU(g,-8,3.4);g.fill(p);g.fillStyle='rgba(150,84,8,.65)';g.fill(P('M-7.4 1 Q0 -.4 7.4 1 L7 3 Q0 1.6 -7 3 Z'));for(const [x,z] of [[-8.4,-4.4],[8.4,-4.4],[0,-8.6]]){const c=new Path2D();c.arc(x,z,1.25,0,7);ink(g,c,.9);g.fillStyle='#ffe58c';g.fill(c)}gem(g,0,-1.7,1.9,RU,0)})}
// 은빛 검: 코등이가 (0,0), 칼끝이 위
function blade(g,L){const b=P(`M-2.1 0 L-2.1 ${-L+3.6} L0 ${-L} L2.1 ${-L+3.6} L2.1 0 Z`),gd=P('M-5.4 -1.9 Q-3 -.4 0 -.9 Q3 -.4 5.4 -1.9 Q6.2 .5 4 1.5 Q0 2.5 -4 1.5 Q-6.2 .5 -5.4 -1.9 Z'),gr=P('M-1.15 1.4 L1.15 1.4 L1.05 6.2 L-1.05 6.2 Z'),pm=new Path2D();pm.arc(0,7.4,1.9,0,7);for(const p of [b,gr,gd,pm])ink(g,p,1.15);
 g.fillStyle='#a9b6cc';g.fill(b);g.fillStyle='#f6f9ff';g.fill(P(`M-2.1 0 L-2.1 ${-L+3.6} L0 ${-L} L0 0 Z`));g.fillStyle='rgba(110,126,156,.75)';g.fill(P(`M-.45 -1 L-.45 ${-L+6} L0 ${-L+4.6} L.45 ${-L+6} L.45 -1 Z`));
 g.fillStyle='#b3202e';g.fill(gr);g.strokeStyle='#f3c24a';g.lineWidth=.7;for(const y of [2.8,4.1,5.4]){g.beginPath();g.moveTo(-1.1,y+.4);g.lineTo(1.1,y-.4);g.stroke()}g.fillStyle=AU(g,-2,2.2);g.fill(gd);g.fillStyle=AU(g,5.4,9.4);g.fill(pm);g.beginPath();g.arc(0,7.4,1,0,7);g.fillStyle='#e3252f';g.fill();g.beginPath();g.arc(0,.2,.95,0,7);g.fillStyle='#e3252f';g.fill()}
// 금 망치: 자루 가운데가 (0,0), 머리가 위
function maul(g,L,D=8){const hd=P(`M-1.3 ${-L} L1.3 ${-L} L1.3 ${D} L-1.3 ${D} Z`),cp=P(`M-1.9 ${D-1.6} L1.9 ${D-1.6} L1.9 ${D+.8} L-1.9 ${D+.8} Z`),y=-L,bd=P(`M-4.6 ${y-3.4} L4.6 ${y-3.4} L4.6 ${y+3.4} L-4.6 ${y+3.4} Z`),f=s=>P(`M${4.2*s} ${y-4.2} L${6.4*s} ${y-4.2} L${7.3*s} ${y-3} L${7.3*s} ${y+3} L${6.4*s} ${y+4.2} L${4.2*s} ${y+4.2} Z`);
 for(const p of [hd,cp,bd,f(1),f(-1)])ink(g,p,1.15);const W=g.createLinearGradient(-1.3,0,1.3,0);W.addColorStop(0,'#c98a4c');W.addColorStop(1,'#6d3b17');g.fillStyle=W;g.fill(hd);g.fillStyle=AU(g,D-1.6,D+.8);g.fill(cp);
 g.fillStyle=lin(g,y-3.4,y+3.4,[0,'#ffe383'],[.5,'#eda722'],[1,'#a8620c']);g.fill(bd);for(const s of [1,-1]){g.fillStyle=lin(g,y-4.2,y+4.2,[0,'#fff6cc'],[.45,'#ffd04a'],[1,'#c07a12']);g.fill(f(s))}g.strokeStyle='rgba(120,66,6,.8)';g.lineWidth=.6;g.stroke(P(`M4.4 ${y-4} L4.4 ${y+4} M-4.4 ${y-4} L-4.4 ${y+4}`));g.fillStyle='rgba(140,80,8,.85)';g.fill(P(`M0 ${y-2} L1.7 ${y} L0 ${y+2} L-1.7 ${y} Z`))}
const RD=['#7e1016','#a81a20','#c9282a','rgba(255,110,80,.35)','#ffb48a'],GN=['#064a2c','#0b6d42','#149058','rgba(90,255,170,.28)','#b8ffcf'],OR='#4e070b',OG='#033320';
const crest=(g,h,c,kind)=>{both(g,()=>at(g,0,-h-.8,0,1,q=>sprig(q,CREST)));kind==='crown'?crown(g,-h-1.7,.95):gem(g,0,-h-1.7,2.9,c)};
const foot=(g,h,c)=>{both(g,()=>at(g,0,h,0,1,q=>sprig(q,FOOT)));gem(g,0,h+.3,2.2,c)};
const X=(f,k=1,dy=0,a=.785)=>g=>at(g,0,dy,0,k,q=>{at(q,0,0,-a,1,f);at(q,0,0,a,1,f)});
const word=(g,t,ol)=>{g.font=FONT;g.textAlign='center';g.textBaseline='middle';const m=g.measureText('한글맞춤'),d=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2||0;g.lineJoin='round';g.lineWidth=2.6;g.strokeStyle=ol;g.strokeText(t,0,d);g.fillStyle=lin(g,-5,6,[0,'#fff'],[.6,'#fff'],[1,'#ffeec4']);g.fillText(t,0,d)};
const H=10.6;
const sword=(g,w,t)=>{plate(g,w,H,RD);crest(g,H,RU,'crown');foot(g,H,RU);both(g,()=>at(g,w+1,0,0,1,X(q=>at(q,0,3.4,0,1,z=>blade(z,14.5)),1,.4)));word(g,t,OR)};
const master=(g,w,t)=>{plate(g,w,H,GN);crest(g,H,EM,'gem');foot(g,H,EM);both(g,()=>at(g,w+1,0,0,1,X(q=>maul(q,6.4,9),1.02,.6)));word(g,t,OG)};
// kind → [이름판 밖 한쪽 너비, 위 · 아래로 나오는 만큼, 그리기]
const KIND={sword:[13,24,17,sword],master:[15.5,20.5,17,master]};
let mg=null;
const half=txt=>{mg||=document.createElement('canvas').getContext('2d');mg.font=FONT;return Math.ceil(mg.measureText(txt).width/2)+15};
export const uqW=(kind,txt)=>2*(half(txt)+KIND[kind][0]);
export const uqH=kind=>[KIND[kind][1],KIND[kind][2]];
export function uqDraw(g,kind,x,cy,txt){const W=uqW(kind,txt);g.save();g.translate(x+W/2,cy);KIND[kind][3](g,half(txt),txt);g.restore();return W}   // cy = 글씨 가운데 줄
// 창(DOM)에 넣는 그림. h = 글씨 11.5px 기준 배율
const IMG = {};
export function uqImg(kind, txt, k = 1.15) {
  const W = uqW(kind, txt), [u, d] = uqH(kind), key = kind + txt;
  if (!IMG[key]) { const S = 5, c = document.createElement('canvas'); c.width = W * S; c.height = Math.ceil((u + d) * S); const g = c.getContext('2d'); g.scale(S, S); uqDraw(g, kind, 0, u, txt); if (!document.fonts?.check?.(FONT)) return `<img class="uqt uqt-${kind}" alt="${txt}" src="${c.toDataURL()}" style="--uk:${k};--uw:${W}">`; IMG[key] = c.toDataURL(); }
  return `<img class="uqt uqt-${kind}" alt="${txt}" src="${IMG[key]}" style="--uk:${k};--uw:${W}">`;
}
