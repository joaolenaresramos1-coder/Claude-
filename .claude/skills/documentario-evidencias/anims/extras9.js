// ===== Animações 2D detalhadas: MH370 / busca no fundo do mar =====
const SEA9='#26414a',SEA9b='#1c3138',LAND9='#cbb98f',ARC9='#ff6a4d',PAPER9='#efe6cc';
// projeção equirretangular do Oceano Índico (lon 20..130, lat 30..-50)
const pj9=(lo,la)=>[(lo-20)/110*1800+60,(30-la)/80*1000+40];
const LANDS9=[
 [[5,30],[32,31],[34,27],[38,18],[43,12],[51,11.5],[49,6],[42,-1],[39,-6],[40,-11],[40,-16],[35,-20],[35,-24],[32,-28],[28,-33],[20,-35],[5,-35]],
 [[35,30],[35,28],[38,22],[43,13],[52,16],[58,21],[60,24],[56,26],[50,29],[48,31]],
 [[60,25],[62,25],[68,24],[72,21],[73,16],[76,9],[78,8],[80,13],[80,16],[87,21],[90,22],[92,22],[92,31],[60,31]],
 [[80,9.5],[82,7.5],[81.5,6],[80,6.2]],
 [[92,22],[94,18],[97,16],[98,10],[100,6],[101,3],[103.5,1.3],[104,2],[103,5],[102,6.5],[100.5,13],[103,11],[105,9],[107,11],[109,12],[108,16],[106,20],[110,21],[115,23],[122,25],[124,31],[92,31]],
 [[95.3,5.5],[98,3.5],[101,1],[104,-1],[106,-3],[106,-6],[104,-5.5],[101,-3],[99,0],[96.5,3]],
 [[105.5,-6],[108,-6.3],[111,-6.6],[114.5,-7.6],[114.5,-8.7],[111,-8.3],[108,-7.8],[105.5,-6.9]],
 [[109,1.5],[110,-1],[111,-3],[114,-3.5],[116,-4],[116.5,-1],[118,1],[119,5],[117,7],[115.5,5],[113,3.5],[111,2.5]],
 [[119,-1],[121,1],[125,1.5],[123,-1],[122,-5],[120,-5.5]],
 [[113,-22],[114,-26],[115,-31],[115,-34],[117.5,-35],[123,-34],[129,-31.5],[131,-31.5],[135,-35],[138,-35],[140,-38],[145,-38],[150,-37],[153,-28],[153,-25],[146,-19],[142,-11],[141,-13],[136,-12],[132,-11],[129,-15],[126,-14],[122,-17],[120,-19.5],[116,-21]],
 [[49.5,-12],[50.5,-15.5],[49.5,-17],[48,-21],[47,-25],[45,-25.5],[43.5,-22],[44,-17],[46,-15.8],[48,-13.5]]];
function mapa9(c,opt={}){svgEl('rect',{x:-800,y:-800,width:3520,height:2680,fill:grad6(c,[[0,'#2f505a'],[1,SEA9b]])},c);
  for(let lo=20;lo<=130;lo+=10){const [x]=pj9(lo,0);svgEl('line',{x1:x,y1:-800,x2:x,y2:1880,stroke:'#3d616b','stroke-width':1.5},c);}
  for(let la=30;la>=-50;la-=10){const [,y]=pj9(0,la);svgEl('line',{x1:-800,y1:y,x2:2720,y2:y,stroke:'#3d616b','stroke-width':1.5},c);if(!opt.semGraus)tx6(c,(la>0?la+'°N':la<0?(-la)+'°S':'0°'),70,y-6,14,'#7fa3ab','start');}
  for(let i=0;i<60;i++){const x=hash(i*7)*1920,y=hash(i*11)*1080;svgEl('path',{d:`M${x} ${y} q 12 -8 24 0 q 12 8 24 0`,stroke:'#3f6670','stroke-width':2,fill:'none',opacity:.6},c);}
  LANDS9.forEach(p=>{const d='M'+p.map(q=>pj9(...q).join(' ')).join(' L')+'Z';svgEl('path',{d,fill:'#9c8f6a',opacity:.5,transform:'translate(6,7)'},c);svgEl('path',{d,fill:LAND9,stroke:ink,'stroke-width':2.5,'stroke-linejoin':'round'},c);svgEl('path',{d,fill:hatch6(c,'#b5a276',12,45,.5)},c);});
  if(!opt.semNomes){[['ÁFRICA',28,5],['ÍNDIA',78,20],['AUSTRÁLIA',128,-26],['MADAGÁSCAR',46.5,-20],['SUMATRA',101,-1.5]].forEach(([n,lo,la])=>{const [x,y]=pj9(lo,la);tx6(c,n,x,y,lo==46.5?13:20,ink2);});
    const [ox,oy]=pj9(58,-33);tx6(c,'OCEANO ÍNDICO',ox,oy,34,'#7fa3ab','middle','Libre Baskerville',{'font-style':'italic','letter-spacing':8});}
}
// distância angular (graus) e ponto a partir de centro, raio e azimute
const R9=Math.PI/180;
function dist9(a,b){const [l1,p1]=[a[0]*R9,a[1]*R9],[l2,p2]=[b[0]*R9,b[1]*R9];return Math.acos(Math.sin(p1)*Math.sin(p2)+Math.cos(p1)*Math.cos(p2)*Math.cos(l2-l1))/R9;}
function dest9(c0,r,th){const p1=c0[1]*R9,l1=c0[0]*R9,d=r*R9,t=th*R9;const p2=Math.asin(Math.sin(p1)*Math.cos(d)+Math.cos(p1)*Math.sin(d)*Math.cos(t));const l2=l1+Math.atan2(Math.sin(t)*Math.sin(d)*Math.cos(p1),Math.cos(d)-Math.sin(p1)*Math.sin(p2));return [l2/R9,p2/R9];}
const SAT9=[64.5,0],END9=[92.8,-35.6],RA9=dist9(SAT9,[96.5,6.8]),RZ9=dist9(SAT9,END9);
function arcPath9(r,th0=40,th1=175,n=70){let d='';for(let i=0;i<=n;i++){const [x,y]=pj9(...dest9(SAT9,r,th0+(th1-th0)*i/n));d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);}return d;}
function bandPath9(r0,r1,th0,th1,n=30){const a=[],b2=[];for(let i=0;i<=n;i++){const th=th0+(th1-th0)*i/n;a.push(pj9(...dest9(SAT9,r0,th)));b2.push(pj9(...dest9(SAT9,r1,th)));}return 'M'+a.concat(b2.reverse()).map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L')+'Z';}
function plane9(par,s=1,col='#efe6cc'){const g=G(par);const k=G(g,{transform:`scale(${s})`});svgEl('path',{d:'M0 -30 C4 -30 5 -24 5 -14 L5 -4 L32 10 L32 16 L5 8 L4 22 L12 28 L12 32 L0 29 L-12 32 L-12 28 L-4 22 L-5 8 L-32 16 L-32 10 L-5 -4 L-5 -14 C-5 -24 -4 -30 0 -30Z',fill:col,stroke:ink,'stroke-width':2.5},k);return g;}
function ship9(par,x,y,s=1){const g=G(par,{transform:`translate(${x},${y})`});const k=G(g,{transform:`scale(${s})`});
  svgEl('path',{d:'M-260 0 L250 0 L210 60 L-240 60Z',fill:'#5d6b6e',stroke:ink,'stroke-width':4},k);svgEl('rect',{x:-260,y:28,width:500,height:10,fill:RED},k);
  svgEl('rect',{x:80,y:-90,width:150,height:90,fill:PAPER9,stroke:ink,'stroke-width':4},k);svgEl('rect',{x:100,y:-140,width:110,height:52,fill:PAPER9,stroke:ink,'stroke-width':4},k);for(let i=0;i<4;i++)svgEl('rect',{x:108+i*26,y:-128,width:18,height:16,fill:'#3a5560'},k);
  for(let i=0;i<5;i++)svgEl('rect',{x:92+i*27,y:-70,width:16,height:14,fill:'#3a5560'},k);svgEl('line',{x1:160,y1:-140,x2:160,y2:-200,stroke:ink,'stroke-width':4},k);svgEl('line',{x1:140,y1:-185,x2:180,y2:-185,stroke:ink,'stroke-width':3},k);
  svgEl('path',{d:'M-230 0 L-200 -150 L-170 0',fill:'none',stroke:GOLD,'stroke-width':10},k);svgEl('path',{d:'M-200 -150 L-250 -60',stroke:ink,'stroke-width':4},k);
  for(let i=0;i<3;i++)svgEl('rect',{x:-140+i*60,y:-30,width:46,height:30,fill:['#c9a400','#e9e3cf','#8c6a44'][i],stroke:ink,'stroke-width':2.5},k);return g;}
function auv9(par,s=1){const g=G(par);const k=G(g,{transform:`scale(${s})`});svgEl('rect',{x:-70,y:-13,width:130,height:26,rx:13,fill:'#f2c200',stroke:ink,'stroke-width':3},k);svgEl('path',{d:'M60 -13 Q 86 0 60 13Z',fill:'#e0b000',stroke:ink,'stroke-width':3},k);
  svgEl('rect',{x:-30,y:-13,width:30,height:26,fill:'#1d1d1d',opacity:.85},k);svgEl('path',{d:'M-70 -13 L-86 -24 L-86 24 L-70 13Z',fill:'#3a3a3a',stroke:ink,'stroke-width':2.5},k);svgEl('circle',{cx:-92,cy:0,r:6,fill:'#3a3a3a',stroke:ink,'stroke-width':2},k);tx6(k,'AUV',22,6,14,ink);return g;}
function waves9(par,y,amp,col,ph=0){return svgEl('path',{d:'',fill:col},par);}
function wavePath9(y,amp,len,t,ph=0,x0=-200,x1=2120){let d=`M${x0} 1400 L${x0} ${y}`;for(let x=x0;x<=x1;x+=20)d+=` L${x} ${(y+Math.sin(x/len+t*1.3+ph)*amp+Math.sin(x/(len*0.37)+t*2.1+ph)*amp*0.25).toFixed(1)}`;return d+` L${x1} 1400Z`;}

// ---------- 1. a rota do voo ----------
ANIMS.rota_voo=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);mapa9(c);
  const KL=pj9(101.7,3.1),IG=pj9(103.6,6.9),PN=pj9(100.3,5.4),LR=pj9(96.0,6.9),BJ=pj9(110.5,25);
  const city=(p,n,dx=14,dy=-14,a='start')=>{svgEl('circle',{cx:p[0],cy:p[1],r:9,fill:RED,stroke:PAPER9,'stroke-width':3},c);tx6(c,n,p[0]+dx,p[1]+dy,18,PAPER9,a,null,{stroke:ink,'stroke-width':.6});};
  city(KL,'KUALA LUMPUR',-16,30,'end');
  const p1=svgEl('path',{d:`M${KL[0]} ${KL[1]} L${IG[0]} ${IG[1]}`,stroke:PAPER9,'stroke-width':5,fill:'none'},c);const L1=p1.getTotalLength();
  const plan=svgEl('path',{d:`M${IG[0]} ${IG[1]} L${BJ[0]} ${BJ[1]}`,stroke:PAPER9,'stroke-width':3,'stroke-dasharray':'6 12',fill:'none',opacity:0},c);const pl=G(c,{opacity:0});tx6(pl,'↑ PEQUIM (DESTINO)',BJ[0]+10,BJ[1]-10,18,PAPER9,'start');
  const p2=svgEl('path',{d:`M${IG[0]} ${IG[1]} C ${IG[0]+10} ${IG[1]-40}, ${IG[0]-40} ${IG[1]-30}, ${PN[0]} ${PN[1]} L${LR[0]} ${LR[1]}`,stroke:GOLD,'stroke-width':5,fill:'none'},c);const L2=p2.getTotalLength();
  const E=pj9(...END9);const p3=svgEl('path',{d:`M${LR[0]} ${LR[1]} C ${LR[0]-120} ${LR[1]+120}, ${LR[0]-160} ${LR[1]+380}, ${E[0]} ${E[1]}`,stroke:ARC9,'stroke-width':5,'stroke-dasharray':'4 14','stroke-linecap':'round',fill:'none'},c);const L3=p3.getTotalLength();p3.setAttribute('opacity',0);const dots3=[...Array(60)].map((_,i)=>{const pp=p3.getPointAtLength((i+0.5)/60*L3);return svgEl('circle',{cx:pp.x,cy:pp.y,r:4,fill:ARC9,opacity:0},c);});
  const q=G(c,{opacity:0});tx6(q,'?',E[0]+40,E[1]+10,90,ARC9,'middle','Libre Baskerville');
  const radar=G(c,{opacity:0});svgEl('circle',{cx:LR[0],cy:LR[1],r:22,fill:'none',stroke:GOLD,'stroke-width':3},radar);svgEl('rect',{x:LR[0]-260,y:LR[1]-90,width:250,height:56,fill:PAPER9,stroke:ink,'stroke-width':3},radar);tx6(radar,'ÚLTIMO PONTO NO RADAR',LR[0]-135,LR[1]-54,16,RED);
  const pings=[...Array(7)].map((_,i)=>svgEl('circle',{cx:0,cy:0,r:10,fill:'none',stroke:'#7fd1b0','stroke-width':3,opacity:0},c));
  const pl9=plane9(c,0.9);const tv=o.volta?T(o.volta):b.t0+3,tp=o.pings?T(o.pings):tv+3;
  const clk=G(world,{opacity:0});svgEl('rect',{x:1560,y:880,width:300,height:110,fill:PAPER9,stroke:ink,'stroke-width':3},clk);const ct=tx6(clk,'',1710,948,40,ink,'middle','Libre Baskerville');tx6(clk,'8 MAR 2014',1710,980,16,RED);
  SFX.push({t:b.t0+0.6,type:'whoosh'});SFX.push({t:tv,type:'whoosh'});SFX.push({t:tp,type:'geiger',d:3,r:2.5});
  const h1=hud(o.rotulo||'O VOO MH370 · 8 DE MARÇO DE 2014',70,60);
  ITEMS.push(t=>{if(!film(t))return;const k1=eio(P(t,b.t0+0.6,b.t0+2.6)),k2=eio(P(t,tv,tv+2.4)),k3=eio(P(t,tp,tp+4));
    p1.setAttribute('stroke-dasharray',`${k1*L1} ${L1}`);plan.setAttribute('opacity',P(t,b.t0+2.4,b.t0+3)*0.7);pl.setAttribute('opacity',P(t,b.t0+2.4,b.t0+3));
    p2.setAttribute('stroke-dasharray',`${k2*L2} ${L2}`);p2.style.opacity=k2>0?1:0;radar.setAttribute('opacity',P(t,tv+2.2,tv+2.6));
    let pt,ang;if(k3>0){const pp=p3.getPointAtLength(k3*L3),pq=p3.getPointAtLength(Math.min(L3,k3*L3+2));pt=pp;ang=Math.atan2(pq.y-pp.y,pq.x-pp.x);}else if(k2>0){const pp=p2.getPointAtLength(k2*L2),pq=p2.getPointAtLength(Math.min(L2,k2*L2+2));pt=pp;ang=Math.atan2(pq.y-pp.y,pq.x-pp.x);}else{const pp=p1.getPointAtLength(k1*L1);pt=pp;ang=Math.atan2(IG[1]-KL[1],IG[0]-KL[0]);}
    pl9.setAttribute('transform',`translate(${pt.x},${pt.y}) rotate(${ang/R9+90})`);pl9.style.opacity=k3>0?(1-P(t,tp+3.2,tp+4)):1;q.setAttribute('opacity',P(t,tp+3.6,tp+4.2));
    dots3.forEach((d,i)=>d.setAttribute('opacity',i/dots3.length<k3?1:0));
    pings.forEach((r,i)=>{const ti=tp+0.4+i*0.5;const kk=P(t,ti,ti+1.2);const pp=p3.getPointAtLength(Math.min(L3,(i+1)/7*L3*Math.min(1,k3*1.02)));r.setAttribute('cx',pp.x);r.setAttribute('cy',pp.y);r.setAttribute('r',10+kk*50);r.setAttribute('opacity',kk>0&&kk<1?1-kk:0);});
    const hh=Math.floor(42+37*k1+63*k2+357*k3);ct.textContent=String(Math.floor(hh/60)).padStart(2,'0')+':'+String(hh%60).padStart(2,'0');clk.setAttribute('opacity',P(t,b.t0+0.4,b.t0+0.8));
    const z=eio(P(t,b.t0,tv+2)),z2=eio(P(t,tp,tp+4));cam6(c,lerp(lerp(1500,1400,z),1250,z2),lerp(lerp(380,420,z),600,z2),lerp(lerp(2.2,1.9,z),1.15,z2));vis(h1,t,b.t0+0.3);});};

// ---------- 2. os arcos do satélite ----------
ANIMS.arcos=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);mapa9(c);
  const S=pj9(...SAT9);const sat=G(c);svgEl('rect',{x:S[0]-16,y:S[1]-12,width:32,height:24,fill:GOLD,stroke:ink,'stroke-width':2.5},sat);svgEl('rect',{x:S[0]-70,y:S[1]-8,width:48,height:16,fill:'#3a5560',stroke:ink,'stroke-width':2},sat);svgEl('rect',{x:S[0]+22,y:S[1]-8,width:48,height:16,fill:'#3a5560',stroke:ink,'stroke-width':2},sat);
  const sl=G(c);svgEl('rect',{x:S[0]-130,y:S[1]-80,width:260,height:46,fill:PAPER9,stroke:ink,'stroke-width':2.5},sl);tx6(sl,'SATÉLITE · 64,5° L',S[0],S[1]-49,18,ink);
  const N=7;const arcs=[...Array(N)].map((_,i)=>{const r=RA9+(RZ9-RA9)*Math.pow(i/(N-1),0.8);const last=i==N-1;const p=svgEl('path',{d:arcPath9(r,last?60:70,last?178:160),stroke:last?ARC9:'#7fd1b0','stroke-width':last?7:3,fill:'none','stroke-dasharray':last?'':'10 8',opacity:0},c);
    const lab=dest9(SAT9,r,last?60:70);const [lx,ly]=pj9(...lab);const tl=tx6(c,(i+1)+'º',lx+10,ly-8,last?26:18,last?ARC9:'#7fd1b0','start');tl.style.opacity=0;return [p,tl,p.getTotalLength(),r];});
  const ruler=svgEl('line',{x1:S[0],y1:S[1],x2:S[0],y2:S[1],stroke:PAPER9,'stroke-width':3,'stroke-dasharray':'8 6'},c);const rl=G(c,{opacity:0});
  const RP=pj9(...dest9(SAT9,RZ9,135));const mid=[(S[0]+RP[0])/2,(S[1]+RP[1])/2];svgEl('rect',{x:mid[0]-10,y:mid[1]-24,width:330,height:44,fill:PAPER9,stroke:ink,'stroke-width':2.5},rl);tx6(rl,'SÓ A DISTÂNCIA',mid[0]+155,mid[1]+6,20,RED);
  const tag=G(world,{opacity:0});svgEl('rect',{x:560,y:940,width:800,height:74,fill:PAPER9,stroke:ink,'stroke-width':3},tag);tx6(tag,o.tagTxt||'O 7º ARCO · ÚLTIMO SINAL DO AVIÃO',960,988,28,RED);
  const ta=o.arcos?T(o.arcos):b.t0+1,t7=o.setimo?T(o.setimo):ta+4,td=o.distancia?T(o.distancia):ta+1;
  SFX.push({t:td,type:'scribble',d:1.2});for(let i=0;i<N;i++)SFX.push({t:ta+i*(t7-ta)/N,type:'whoosh',v:0.5});SFX.push({t:t7,type:'hit'});
  const h1=hud(o.rotulo||'INMARSAT · OS SINAIS AUTOMÁTICOS',70,60);
  ITEMS.push(t=>{if(!film(t))return;const pul=0.5+0.5*Math.sin(t*5);sat.setAttribute('opacity',0.8+0.2*pul);
    arcs.forEach(([p,tl,L,r],i)=>{const ti=i==N-1?t7:ta+i*(t7-ta)/N;const k=eio(P(t,ti,ti+1.1));p.setAttribute('opacity',k>0?1:0);p.style.strokeDasharray=i==N-1?`${k*L} ${L}`:(k<1?`${k*L} ${L}`:'10 8');tl.style.opacity=P(t,ti+0.8,ti+1.1);if(i==N-1&&k>=1)p.setAttribute('stroke-width',6+2*pul);});
    const kr=eio(P(t,td,td+1.2));ruler.setAttribute('x2',lerp(S[0],RP[0],kr));ruler.setAttribute('y2',lerp(S[1],RP[1],kr));rl.setAttribute('opacity',P(t,td+1,td+1.4));tag.setAttribute('opacity',P(t,t7+1,t7+1.4));
    const z=eio(P(t,t7,t7+2.5));cam6(c,lerp(1020,1240,z),lerp(560,720,z),lerp(1.05,1.5,z));vis(h1,t,b.t0+0.3);});};

// ---------- 3. o contrato "sem achado, sem pagamento" ----------
ANIMS.contrato=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#3f4a46'},c);svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:hatch6(c,'#35403c',26,90,.5)},c);
  const D=G(c,{transform:'rotate(-2 520 540)'});svgEl('rect',{x:230,y:110,width:600,height:820,fill:'#000',opacity:.3,transform:'translate(12,14)'},D);svgEl('rect',{x:230,y:110,width:600,height:820,fill:'#f1ead6',stroke:'#a39d8f','stroke-width':2},D);
  tx6(D,'CONTRATO',530,190,40,ink,'middle','Libre Baskerville');tx6(D,'GOVERNO DA MALÁSIA × OCEAN INFINITY',530,232,16,ink2);
  const rows=[...Array(14)].map((_,i)=>svgEl('rect',{x:280,y:280+i*34,width:0,height:10,fill:'#3a3a3a',opacity:.5},D));const ww=[...Array(14)].map((_,i)=>440+hash(i*5)*60);
  const clause=G(D,{opacity:0});svgEl('rect',{x:270,y:770,width:520,height:90,fill:GOLD,opacity:.35},clause);tx6(clause,'NO FIND, NO FEE',530,814,30,RED,'middle','Libre Baskerville');tx6(clause,'SEM ACHADO, SEM PAGAMENTO',530,846,16,ink);
  const area=G(D,{opacity:0});svgEl('rect',{x:280,y:420,width:500,height:120,fill:PAPER9,stroke:ink,'stroke-width':2},area);const an=tx6(area,'0 KM²',530,490,48,ink,'middle','Libre Baskerville');tx6(area,'ÁREA DO FUNDO DO MAR',530,524,14,ink2);
  // balança
  const BX=1380,BY=300;const bal=G(c,{opacity:0});svgEl('path',{d:`M${BX-120} 900 L${BX+120} 900 L${BX+40} 860 L${BX-40} 860Z`,fill:'#8c6a44',stroke:ink,'stroke-width':4},bal);svgEl('rect',{x:BX-12,y:BY,width:24,height:560,fill:'#a37f50',stroke:ink,'stroke-width':3},bal);svgEl('circle',{cx:BX,cy:BY,r:22,fill:GOLD,stroke:ink,'stroke-width':3},bal);
  const beam=G(bal);svgEl('rect',{x:BX-330,y:BY-8,width:660,height:16,rx:8,fill:'#a37f50',stroke:ink,'stroke-width':3},beam);
  const pan=(sx,lab,val,col)=>{const g=G(bal);svgEl('line',{x1:0,y1:0,x2:-90,y2:210,stroke:ink,'stroke-width':3},g);svgEl('line',{x1:0,y1:0,x2:90,y2:210,stroke:ink,'stroke-width':3},g);svgEl('path',{d:'M-120 210 Q 0 270 120 210Z',fill:'#c9a400',stroke:ink,'stroke-width':3},g);
    svgEl('rect',{x:-130,y:290,width:260,height:110,fill:PAPER9,stroke:ink,'stroke-width':3},g);tx6(g,lab,0,330,16,ink);tx6(g,val,0,380,40,col,'middle','Libre Baskerville');return g;};
  const pA=pan(BX-300,'AVIÃO ENCONTRADO','US$ 70 MI','#2f6f3a'),pB=pan(BX+300,'NÃO ENCONTRADO','US$ 0',RED);
  const coins=[...Array(14)].map((_,i)=>{const g=G(pA,{opacity:0});svgEl('ellipse',{cx:-70+(i%5)*35,cy:200-Math.floor(i/5)*14,rx:20,ry:8,fill:GOLD,stroke:ink,'stroke-width':2},g);return g;});
  const ta=o.area?T(o.area):b.t0+1,tr=o.regra?T(o.regra):b.t0+3,tv=o.valor?T(o.valor):tr+2;const st=o.carimbo?stamp7(world,530,640,o.carimboTxt||'APROVADO · 20 MAR 2025',-10,34)(T(o.carimbo)):null;
  SFX.push({t:b.t0+0.3,type:'type',n:30,cps:16});SFX.push({t:ta,type:'scribble',d:1.4});SFX.push({t:tr,type:'whoosh'});SFX.push({t:tv,type:'type',n:14,cps:12});if(o.carimbo)SFX.push({t:T(o.carimbo),type:'stamp'});
  const h1=hud(o.rotulo||'O ACORDO',70,60);
  ITEMS.push(t=>{if(!film(t))return;rows.forEach((r,i)=>r.setAttribute('width',ww[i]*clamp((t-b.t0-0.3)*3-i*0.2)));const ka=eo(P(t,ta,ta+1.6));area.setAttribute('opacity',P(t,ta-0.2,ta));an.textContent=Math.round(ka*(o.km||15000)).toLocaleString('pt-BR')+' KM²';
    clause.setAttribute('opacity',P(t,tr,tr+0.5));bal.setAttribute('opacity',P(t,tr,tr+0.6));const kv=eo(P(t,tv,tv+1.4));const ang=lerp(0,-9,kv)+Math.sin(t*1.8)*1.2*(1-kv*0.5);
    beam.setAttribute('transform',`rotate(${ang} ${BX} ${BY})`);const ex=Math.cos(ang*R9)*300,ey=Math.sin(ang*R9)*300;pA.setAttribute('transform',`translate(${BX-ex},${BY-ey})`);pB.setAttribute('transform',`translate(${BX+ex},${BY+ey})`);
    coins.forEach((g,i)=>g.setAttribute('opacity',P(t,tv+i*0.08,tv+i*0.08+0.1)));if(st)st(t);const z=eio(P(t,b.t0,b.t1));cam6(c,960,540,lerp(1,1.06,z));vis(h1,t,b.t0+0.3);});};

// ---------- 4. o robô desce e varre o fundo ----------
ANIMS.auv=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  const SY=230,FY=900;svgEl('rect',{x:-300,y:-400,width:2520,height:SY+400,fill:grad6(c,[[0,'#9bb4b8'],[1,'#d8d0b8']])},c);
  svgEl('rect',{x:-300,y:SY,width:2520,height:FY-SY+200,fill:grad6(c,[[0,'#2f5966'],[0.4,'#1f3a44'],[1,'#0c171b']])},c);
  for(let i=0;i<40;i++)svgEl('circle',{cx:hash(i*3)*1920,cy:SY+60+hash(i*7)*600,r:1.5+hash(i)*2,fill:'#9fc3c9',opacity:.25},c);
  let fd=`M-300 1300 L-300 ${FY}`;for(let x=-300;x<=2220;x+=30)fd+=` L${x} ${(FY+Math.sin(x/170)*18+Math.sin(x/53)*7+hash(x)*6).toFixed(1)}`;fd+=' L2220 1300Z';svgEl('path',{d:fd,fill:'#6b5a40',stroke:'#3d3324','stroke-width':3},c);svgEl('path',{d:fd,fill:hatch6(c,'#4f422e',16,30,.5)},c);
  for(let i=0;i<26;i++){const x=hash(i*13)*1900;svgEl('ellipse',{cx:x,cy:FY+20+hash(i*5)*60,rx:10+hash(i)*22,ry:6+hash(i*2)*8,fill:'#5a4a33'},c);}
  // régua de profundidade
  const rg=G(c);svgEl('line',{x1:1830,y1:SY,x2:1830,y2:FY,stroke:PAPER9,'stroke-width':3},rg);for(let i=0;i<=4;i++){const y=SY+(FY-SY)*i/4;svgEl('line',{x1:1812,y1:y,x2:1848,y2:y,stroke:PAPER9,'stroke-width':3},rg);tx6(rg,(i*1000).toLocaleString('pt-BR')+' m',1800,y+7,18,PAPER9,'end');}
  const sea=svgEl('path',{d:'',fill:'#3d6b78',opacity:.9},c);const ship=ship9(c,560,SY-10,0.8);
  const cab=svgEl('line',{x1:400,y1:SY-30,x2:400,y2:SY,stroke:'#1d1d1d','stroke-width':2.5},c);
  const auv=auv9(c,1.15);const fan=G(c,{opacity:0});const fid=rgrad6(c,'#7fd1b0');svgEl('path',{d:'M0 0 L-260 240 L260 240Z',fill:fid,opacity:.5},fan);for(let i=1;i<=4;i++)svgEl('path',{d:`M${-65*i} ${60*i} Q 0 ${60*i+20} ${65*i} ${60*i}`,stroke:'#7fd1b0','stroke-width':2,fill:'none',opacity:.6},fan);
  const dl=G(world,{opacity:0});svgEl('rect',{x:1440,y:110,width:330,height:96,fill:PAPER9,stroke:ink,'stroke-width':3},dl);const dv=tx6(dl,'0 m',1605,168,44,ink,'middle','Libre Baskerville');tx6(dl,'PROFUNDIDADE',1605,196,14,RED);
  // inset: vista de cima, padrão "cortar grama"
  const IX=90,IY=700,IW=420,IH=300;const ins=G(world,{opacity:0});svgEl('rect',{x:IX,y:IY,width:IW,height:IH,fill:'#6b5a40',stroke:PAPER9,'stroke-width':4},ins);svgEl('rect',{x:IX,y:IY,width:IW,height:IH,fill:hatch6(ins,'#4f422e',12,60,.5)},ins);tx6(ins,'VISTA DE CIMA',IX+IW/2,IY-12,16,PAPER9);
  let lm='';const LN=6;for(let i=0;i<LN;i++){const y=IY+30+i*(IH-60)/(LN-1);lm+=(i?` L${i%2?IX+IW-30:IX+30} ${y}`:`M${IX+30} ${y}`)+` L${i%2?IX+30:IX+IW-30} ${y}`;}
  const lmp=svgEl('path',{d:lm,stroke:'#7fd1b0','stroke-width':18,opacity:.35,fill:'none','stroke-linejoin':'round'},ins);const lmp2=svgEl('path',{d:lm,stroke:GOLD,'stroke-width':3,fill:'none'},ins);const LL=lmp.getTotalLength();const dot=svgEl('circle',{r:7,fill:GOLD,stroke:ink,'stroke-width':2},ins);
  const td=o.desce?T(o.desce):b.t0+1,tv=o.varre?T(o.varre):td+4;SFX.push({t:td,type:'whoosh'});SFX.push({t:td+0.5,type:'rumble',d:3});SFX.push({t:tv,type:'geiger',d:4,r:3});
  const h1=hud(o.rotulo||'VEÍCULO SUBMARINO AUTÔNOMO · ESQUEMA',70,60);
  ITEMS.push(t=>{if(!film(t))return;sea.setAttribute('d',wavePath9(SY,8,90,t,0,-300,2220).replace(/L2220 1400Z$/,`L2220 ${SY+24}`).replace(/M-300 1400/,`M-300 ${SY+24}`));
    ship.setAttribute('transform',`translate(560,${SY-30+Math.sin(t*1.3)*4}) rotate(${Math.sin(t*1.1)*1.5})`);
    const kd=eio(P(t,td,tv-0.2));const kx=P(t,tv,b.t1);const ay=lerp(SY+40,FY-80,kd),ax=lerp(400,520,kd)+kx*1100;auv.setAttribute('transform',`translate(${ax},${ay+Math.sin(t*2)*3}) rotate(${kd<1?lerp(0,25,Math.sin(kd*Math.PI)):0})`);
    cab.setAttribute('opacity',kd<0.02?1:0);dv.textContent=Math.round(kd*(o.prof||4000)).toLocaleString('pt-BR')+' m';dl.setAttribute('opacity',P(t,td,td+0.4));
    fan.setAttribute('opacity',P(t,tv-0.3,tv+0.3)*(0.7+0.3*Math.sin(t*8)));fan.setAttribute('transform',`translate(${ax},${ay+14}) scale(${0.9+0.1*Math.sin(t*6)},0.42)`);
    ins.setAttribute('opacity',P(t,tv+0.4,tv+0.9));const kl=P(t,tv+0.6,b.t1-0.2);lmp.style.strokeDasharray=`${kl*LL} ${LL}`;lmp2.style.strokeDasharray=`${kl*LL} ${LL}`;const pp=lmp.getPointAtLength(kl*LL);dot.setAttribute('cx',pp.x);dot.setAttribute('cy',pp.y);
    const z=eio(P(t,td,tv));cam6(c,lerp(700,ax,z*0.6),lerp(SY+80,ay,z*0.7),lerp(1.1,1.35,z));vis(h1,t,b.t0+0.3);});};

// ---------- 5. o mosaico do sonar ----------
ANIMS.sonar=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#111'},c);const X0=160,X1=1760,Y0=140,Y1=980;const NS=8;const SW=(Y1-Y0)/NS;
  const strips=[...Array(NS)].map((_,i)=>{const g=G(c);const y=Y0+i*SW;svgEl('rect',{x:X0,y,width:X1-X0,height:SW,fill:grad6(g,[[0,'#3b2a12'],[0.5,'#b08a48'],[1,'#3b2a12']])},g);
    for(let q=0;q<90;q++){const x=X0+hash(i*97+q)*(X1-X0),yy=y+hash(i*31+q*3)*SW;svgEl('ellipse',{cx:x,cy:yy,rx:6+hash(q+i)*26,ry:2+hash(q*2+i)*6,fill:hash(q*5+i)>0.5?'#e8c98a':'#5a4220',opacity:.55},g);}
    for(let q=0;q<4;q++){const x=X0+hash(i*13+q*7)*(X1-X0),yy=y+SW*0.5;svgEl('path',{d:`M${x} ${yy-14} q 30 -10 60 0 q -20 10 -60 0`,fill:'#f2dca8'},g);svgEl('path',{d:`M${x} ${yy+2} q 30 18 70 4 l 30 10 q -40 6 -100 -14`,fill:'#120c05',opacity:.85},g);}
    svgEl('line',{x1:X0,y1:y+SW/2,x2:X1,y2:y+SW/2,stroke:'#120c05','stroke-width':6,opacity:.7},g);const m=svgEl('rect',{x:X0,y,width:X1-X0,height:SW+1,fill:'#111'},c);return m;});
  // cratera e objeto
  const CX=1180,CY=Y0+SW*4.5;const cr=G(c);svgEl('ellipse',{cx:CX-260,cy:Y0+SW*2.5,rx:90,ry:40,fill:'#2a1c0a',opacity:.8},cr);svgEl('ellipse',{cx:CX-250,cy:Y0+SW*2.5-8,rx:70,ry:28,fill:'#caa262',opacity:.6},cr);
  const obj=G(c);svgEl('rect',{x:CX-30,y:CY-12,width:60,height:24,fill:'#f7e6b8',transform:`rotate(-18 ${CX} ${CY})`},obj);svgEl('path',{d:`M${CX-20} ${CY+12} l 90 30 l 10 -14 l -80 -22Z`,fill:'#0b0703',opacity:.9},obj);
  const masks=strips;const ring=ring6(c,CX+10,CY+8,90,60);
  const box=G(world,{opacity:0});svgEl('rect',{x:CX+120,y:CY-140,width:330,height:110,fill:PAPER9,stroke:ink,'stroke-width':3},box);tx6(box,o.objTxt||'OBJETO?',CX+285,CY-90,32,RED,'middle','Libre Baskerville');tx6(box,o.objSub||'VERIFICAR DE PERTO',CX+285,CY-56,16,ink);
  const hudR=G(world);tx6(hudR,'SONAR DE VARREDURA LATERAL · ILUSTRAÇÃO',960,1040,20,'#8fb5bc');const sc=svgEl('line',{x1:0,y1:0,x2:0,y2:0,stroke:'#7fd1b0','stroke-width':4},c);
  const to=o.objeto?T(o.objeto):b.t0+(b.t1-b.t0)*0.6;SFX.push({t:b.t0+0.3,type:'geiger',d:Math.min(6,to-b.t0),r:2});SFX.push({t:to,type:'hit'});SFX.push({t:to+0.3,type:'scribble',d:0.8});
  const h1=hud(o.rotulo||'O QUE O SONAR ENXERGA',70,60);
  ITEMS.push(t=>{if(!film(t))return;const tot=Math.max(1.5,to-b.t0-0.6);masks.forEach((m,i)=>{const k=P(t,b.t0+0.3+i*tot/NS,b.t0+0.3+(i+1)*tot/NS);const dir=i%2;m.setAttribute('x',dir?X0:X0+(X1-X0)*k);m.setAttribute('width',(X1-X0)*(1-k));
      if(k>0&&k<1){const x=dir?X1-(X1-X0)*k:X0+(X1-X0)*k;sc.setAttribute('x1',x);sc.setAttribute('x2',x);sc.setAttribute('y1',Y0+i*SW);sc.setAttribute('y2',Y0+(i+1)*SW);}});
    sc.setAttribute('opacity',t<to?1:0);ring(eo(P(t,to,to+0.6)));box.setAttribute('opacity',P(t,to+0.5,to+0.9));
    const z=eio(P(t,to,to+1.5));cam6(c,lerp(960,CX+80,z),lerp(560,CY-20,z),lerp(1,1.6,z));vis(h1,t,b.t0+0.3);});};

// ---------- 6. tempestade: a operação suspensa ----------
ANIMS.tempestade=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-300,y:-300,width:2520,height:1700,fill:grad6(c,[[0,'#2b3336'],[0.6,'#55605f'],[1,'#2b3336']])},c);
  const clouds=[...Array(9)].map((_,i)=>svgEl('path',{d:blob7(0,0,260+hash(i)*160,70+hash(i*3)*40,i*7,.18,26),fill:i%2?'#3b4447':'#465053',opacity:.9},c));
  const back=svgEl('path',{d:'',fill:'#3a5760'},c);const ship=ship9(c,960,560,1);const crane=G(c);const cl=svgEl('line',{x1:0,y1:0,x2:0,y2:0,stroke:'#1d1d1d','stroke-width':3},crane);const au=auv9(crane,0.9);
  const front=svgEl('path',{d:'',fill:'#2c4750'},c);const foam=svgEl('path',{d:'',fill:'none',stroke:'#dfe8e6','stroke-width':4,opacity:.7},c);
  const rain=[...Array(90)].map((_,i)=>svgEl('line',{x1:0,y1:0,x2:0,y2:0,stroke:'#c9d4d4','stroke-width':2,opacity:.45},c));
  const flash=svgEl('rect',{x:-300,y:-300,width:2520,height:1700,fill:'#fff',opacity:0},c);
  const mt=G(world,{opacity:0});svgEl('rect',{x:1520,y:120,width:320,height:120,fill:PAPER9,stroke:ink,'stroke-width':3},mt);const bars=[...Array(8)].map((_,i)=>svgEl('rect',{x:1548+i*34,y:200-i*9,width:26,height:16+i*9,fill:i<4?'#7fd1b0':i<6?GOLD:RED,stroke:ink,'stroke-width':1.5,opacity:.15},mt));const mv=tx6(mt,'',1680,150,22,RED);tx6(mt,'ALTURA DAS ONDAS',1680,234,14,ink);
  const ts=o.suspensa?T(o.suspensa):b.t1-2.5,tw=o.ondas?T(o.ondas):b.t0+1;const st=stamp7(world,960,300,o.carimboTxt||'OPERAÇÃO SUSPENSA',-8,56)(ts);
  SFX.push({t:b.t0+0.2,type:'rumble',d:Math.min(8,b.t1-b.t0)});SFX.push({t:tw+0.6,type:'boom'});SFX.push({t:ts,type:'stamp'});
  const h1=hud(o.rotulo||'INVERNO NO HEMISFÉRIO SUL',70,60);
  ITEMS.push(t=>{if(!film(t))return;const kw=eio(P(t,tw,tw+3));const A=lerp(14,70,kw);
    clouds.forEach((cc,i)=>cc.setAttribute('transform',`translate(${((hash(i)*2400+t*(30+i*6))%2600)-400},${-40+i*36})`));
    back.setAttribute('d',wavePath9(620,A*0.7,140,t*1.2,1.3,-300,2220));front.setAttribute('d',wavePath9(700,A,110,t*1.6,0,-300,2220));foam.setAttribute('d',wavePath9(700,A,110,t*1.6,0,-300,2220).replace(/^M-300 1400 L/,'M').replace(/ L2220 1400Z$/,''));
    const pitch=Math.sin(t*1.7)*lerp(2,11,kw),heave=Math.sin(t*1.3)*lerp(4,40,kw);ship.setAttribute('transform',`translate(960,${560+heave}) rotate(${pitch})`);
    const sx=960-200*Math.cos(pitch*R9),sy=560+heave-150+(-200)*Math.sin(pitch*R9);const sw=Math.sin(t*2.2)*lerp(4,30,kw);const ex=sx-60+sw*3,ey=sy+150;cl.setAttribute('x1',sx);cl.setAttribute('y1',sy);cl.setAttribute('x2',ex);cl.setAttribute('y2',ey);au.setAttribute('transform',`translate(${ex},${ey+14}) rotate(${sw})`);
    rain.forEach((r,i)=>{const x=(hash(i*3)*2200+t*(300+hash(i)*200))%2200-140,y=(hash(i*7)*1100+t*(900+hash(i*2)*300))%1100;r.setAttribute('x1',x);r.setAttribute('y1',y);r.setAttribute('x2',x-18*kw-6);r.setAttribute('y2',y+40);r.setAttribute('opacity',0.15+0.4*kw);});
    flash.setAttribute('opacity',Math.max(0,1-Math.abs(t-tw-0.6)*6)*0.5);mt.setAttribute('opacity',P(t,tw,tw+0.4));bars.forEach((r,i)=>r.setAttribute('opacity',i<1+kw*7?1:.15));mv.textContent=kw>0.75?'PERIGOSO':'';st(t);
    const z=eio(P(t,b.t0,b.t1));cam6(c,960,lerp(520,560,z),lerp(1.05,1.15,z));vis(h1,t,b.t0+0.3);});};

// ---------- 7. linha do tempo da busca ----------
ANIMS.cronologia=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#2d2a25'},c);svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:hatch6(c,'#35312b',30,0,.5)},c);
  const A=2024.9,Z=2027.6,x=y=>140+(y-A)/(Z-A)*1640;const Y=560;
  svgEl('rect',{x:120,y:Y-6,width:1680,height:12,fill:'#5d5a52'},c);for(let y=2025;y<=2027;y++){svgEl('line',{x1:x(y),y1:Y-26,x2:x(y),y2:Y+26,stroke:PAPER9,'stroke-width':4},c);tx6(c,String(y),x(y),Y+62,30,PAPER9,'middle','Libre Baskerville');}
  for(let m=0;m<32;m++){const yy=A+m/12;if(yy>Z)break;svgEl('line',{x1:x(yy),y1:Y-10,x2:x(yy),y2:Y+10,stroke:'#8a857a','stroke-width':2},c);}
  // janelas de mar calmo (nov–abr)
  [[2024.9,2025.33],[2025.83,2026.33],[2026.83,2027.33]].forEach(([a,bq])=>{svgEl('rect',{x:x(a),y:Y-140,width:x(bq)-x(a),height:120,fill:'#7fd1b0',opacity:.08},c);});
  const PH=[[2025.2,2025.3],[2025.997,2026.06],[2026.93,2027.1]];const ph=PH.map(([a,bq],i)=>{const g=G(c,{opacity:0});svgEl('rect',{x:x(a),y:Y-20,width:Math.max(14,x(bq)-x(a)),height:40,fill:GOLD,stroke:ink,'stroke-width':2.5},g);return g;});
  const ms=(o.marcos||[]).map(([yr,txt,phr,up,col],i)=>{const t0=T(phr);const g=G(c,{opacity:0});const xx=x(yr);const yy=up?Y-150-((i%2)*90):Y+130+((i%2)*90);
    svgEl('line',{x1:xx,y1:Y,x2:xx,y2:up?yy+30:yy-40,stroke:col||PAPER9,'stroke-width':3,'stroke-dasharray':'6 5'},g);svgEl('circle',{cx:xx,cy:Y,r:12,fill:col||RED,stroke:PAPER9,'stroke-width':3},g);
    const lines=txt.split('|');const w=Math.max(...lines.map(l=>l.length))*14+40;svgEl('rect',{x:xx-w/2,y:yy-36,width:w,height:30+lines.length*28,fill:PAPER9,stroke:ink,'stroke-width':2.5,transform:`rotate(${(hash(i)-.5)*4} ${xx} ${yy})`},g);
    lines.forEach((l,j)=>tx6(g,l,xx,yy-6+j*28,j?17:21,j?ink:(col==GOLD?'#8a6a00':col=='#7fd1b0'?'#2f6f5a':(col||RED))));SFX.push({t:t0,type:'type',n:Math.min(14,txt.length/2),cps:20});return [g,t0,xx];});
  const hoje=G(c,{opacity:0});svgEl('line',{x1:x(2026.96),y1:Y-260,x2:x(2026.96),y2:Y+40,stroke:ARC9,'stroke-width':4},hoje);tx6(hoje,'HOJE',x(2026.96),Y-272,20,ARC9);
  const h1=hud(o.rotulo||'A NOVA BUSCA · 2025–2027',70,60);const foc=o.foco!=null?o.foco:null;
  ITEMS.push(t=>{if(!film(t))return;ph.forEach((g,i)=>g.setAttribute('opacity',P(t,b.t0+0.4+i*0.3,b.t0+0.8+i*0.3)));ms.forEach(([g,t0])=>g.setAttribute('opacity',P(t,t0-0.1,t0+0.3)));hoje.setAttribute('opacity',o.hoje?P(t,b.t0+1,b.t0+1.4):0);
    let fx=960;const vis2=ms.filter(m=>t>=m[1]);if(vis2.length&&o.seguir)fx=vis2[vis2.length-1][2];const z=eio(P(t,b.t0,b.t0+2));cam6(c,lerp(960,clamp(fx,700,1220),z),540,lerp(1,o.seguir?1.3:1.05,z));vis(h1,t,b.t0+0.3);});};

// ---------- 8. mapa das áreas de busca ----------
ANIMS.mapa_busca=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);mapa9(c);
  const arc=svgEl('path',{d:arcPath9(RZ9,55,178),stroke:ARC9,'stroke-width':4,fill:'none','stroke-dasharray':'12 8'},c);const [ax,ay]=pj9(...dest9(SAT9,RZ9,100));tx6(c,'7º ARCO',ax+20,ay,22,ARC9,'start');
  const Z=(r0,r1,a0,a1,fill,stroke,lab,lx,ly)=>{const g=G(c,{opacity:0});svgEl('path',{d:bandPath9(RZ9+r0,RZ9+r1,a0,a1),fill,stroke,'stroke-width':3},g);if(lab){const [x,y]=pj9(...dest9(SAT9,RZ9+(r0+r1)/2,(a0+a1)/2));const ww=lab.length*12+30;svgEl('rect',{x:x+lx-ww/2,y:y+ly-26,width:ww,height:38,fill:PAPER9,stroke:ink,'stroke-width':2},g);tx6(g,lab,x+lx,y+ly,16,ink);}return g;};
  const old=Z(-0.9,1.1,128,152,hatch6(c,'#b9b3a3',14,45,.7),'#b9b3a3','2014–2017 · 120 MIL KM²',-40,140);const oi=Z(-0.5,1.6,110,134,hatch6(c,'#7fd1b0',14,-45,.6),'#7fd1b0','2018 · OCEAN INFINITY',-260,-40);
  const done=Z(-0.35,0.45,135,142,hatch6(c,GOLD,10,45,.9),GOLD,null);const left=Z(-0.35,0.45,142,149,'rgba(255,106,77,.35)',ARC9,null);
  const lb1=G(c,{opacity:0}),lb2=G(c,{opacity:0});const P1=pj9(...dest9(SAT9,RZ9-0.35,138)),P2=pj9(...dest9(SAT9,RZ9+0.45,146));
  svgEl('line',{x1:P1[0],y1:P1[1],x2:P1[0]+150,y2:P1[1]+90,stroke:GOLD,'stroke-width':3},lb1);svgEl('rect',{x:P1[0]+150,y:P1[1]+70,width:300,height:70,fill:PAPER9,stroke:ink,'stroke-width':2.5},lb1);tx6(lb1,o.feitoTxt||'2025–26 · VASCULHADO',P1[0]+300,P1[1]+100,16,ink);tx6(lb1,o.feitoNum||'≈ 7.500 KM²',P1[0]+300,P1[1]+126,20,'#8a6a00');
  svgEl('line',{x1:P2[0],y1:P2[1],x2:P2[0]+170,y2:P2[1]-60,stroke:ARC9,'stroke-width':3},lb2);svgEl('rect',{x:P2[0]+170,y:P2[1]-100,width:300,height:70,fill:PAPER9,stroke:ink,'stroke-width':2.5},lb2);tx6(lb2,o.faltaTxt||'FALTA VASCULHAR',P2[0]+320,P2[1]-70,16,ink);tx6(lb2,o.faltaNum||'≈ 7.400 KM²',P2[0]+320,P2[1]-44,20,RED);
  const tot=G(world,{opacity:0});svgEl('rect',{x:1440,y:110,width:410,height:110,fill:PAPER9,stroke:ink,'stroke-width':3},tot);const tn=tx6(tot,'0 KM²',1645,172,44,ink,'middle','Libre Baskerville');tx6(tot,o.totTxt||'MAPEADOS DESDE 2018',1645,204,15,RED);
  const tA=o.antigas?T(o.antigas):b.t1+9,tO=o.oi?T(o.oi):b.t1+9,tN=o.nova?T(o.nova):b.t0+0.8,tF=o.falta?T(o.falta):b.t1+9,tT=o.total?T(o.total):b.t1+9;const st=o.carimbo?stamp7(world,960,880,o.carimboTxt||'NADA ENCONTRADO',-6,46)(T(o.carimbo)):null;
  [tA,tO,tN,tF].forEach(tt=>SFX.push({t:tt,type:'scribble',d:1}));if(o.carimbo)SFX.push({t:T(o.carimbo),type:'stamp'});
  const h1=hud(o.rotulo||'SUL DO OCEANO ÍNDICO · ÁREAS DE BUSCA (ESQUEMA)',70,60);
  ITEMS.push(t=>{if(!film(t))return;old.setAttribute('opacity',P(t,tA,tA+0.6));oi.setAttribute('opacity',P(t,tO,tO+0.6));done.setAttribute('opacity',P(t,tN,tN+0.6));lb1.setAttribute('opacity',P(t,tN+0.4,tN+0.8));
    left.setAttribute('opacity',P(t,tF,tF+0.5)*(0.65+0.35*Math.sin(t*4)));lb2.setAttribute('opacity',P(t,tF+0.3,tF+0.7));tot.setAttribute('opacity',P(t,tT,tT+0.3));tn.textContent=Math.round(eo(P(t,tT,tT+2))*(o.valor||140000)).toLocaleString('pt-BR')+' KM²';if(st)st(t);
    const F=pj9(...dest9(SAT9,RZ9,142));const z=eio(P(t,b.t0,b.t0+2.5));cam6(c,lerp(1150,F[0]+150,z),lerp(640,F[1]-10,z),lerp(1.15,o.zoom||2.6,z));vis(h1,t,b.t0+0.3);});};

// ---------- 9. a deriva dos destroços ----------
ANIMS.deriva=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);mapa9(c);
  const E=pj9(...END9);const arc=svgEl('path',{d:arcPath9(RZ9,60,178),stroke:ARC9,'stroke-width':3,fill:'none','stroke-dasharray':'10 8',opacity:.7},c);
  const DEST=[[55.5,-21.1,'ILHA DA REUNIÃO','FLAPERON · 29 JUL 2015',o.flaperon],[57.5,-20.2,'MAURÍCIO','',o.africa,1],[39.7,-5.2,'TANZÂNIA','',o.africa],[35.4,-23.8,'','',o.africa],[49.4,-17.5,'','',o.africa],[31,-29.5,'','',o.africa]];
  const curr=[...Array(7)].map((_,i)=>{const y0=-30-i*2.2;const d=`M${pj9(115,y0).join(' ')} C ${pj9(90,y0+3).join(' ')}, ${pj9(70,y0+8).join(' ')}, ${pj9(52,y0+12).join(' ')}`;return svgEl('path',{d,stroke:'#7fa3ab','stroke-width':2,fill:'none','stroke-dasharray':'3 14',opacity:.8},c);});
  const parts=[...Array(46)].map((_,i)=>{const dd=DEST[i%DEST.length];const s=[END9[0]+(hash(i)-.5)*6,END9[1]+(hash(i*3)-.5)*4];const A=pj9(...s),Bp=pj9(dd[0]+(hash(i*5)-.5)*2,dd[1]+(hash(i*7)-.5)*2);
    const m1=pj9(lerp(s[0],dd[0],0.35),s[1]+4+hash(i*9)*4),m2=pj9(lerp(s[0],dd[0],0.75),lerp(s[1],dd[1],0.8)-2);const p=svgEl('path',{d:`M${A[0]} ${A[1]} C ${m1[0]} ${m1[1]}, ${m2[0]} ${m2[1]}, ${Bp[0]} ${Bp[1]}`,fill:'none',stroke:'none'},c);
    const dot=svgEl('rect',{x:-4,y:-3,width:8,height:6,fill:PAPER9,stroke:ink,'stroke-width':1},c);return [p,dot,p.getTotalLength(),hash(i*11)*0.4];});
  const pins=DEST.map(([lo,la,n,sub,ph,up],i)=>{const [x,y]=pj9(lo,la);const g=G(c,{opacity:0});svgEl('path',{d:`M${x} ${y} l -12 -30 a 14 14 0 1 1 24 0Z`,fill:RED,stroke:ink,'stroke-width':2},g);svgEl('circle',{cx:x,cy:y-36,r:5,fill:PAPER9},g);
    if(n){const w=Math.max(n.length,sub.length)*12+40;const oy=up?-60:0;svgEl('rect',{x:x+18,y:y-70+oy,width:w,height:sub?62:38,fill:PAPER9,stroke:ink,'stroke-width':2},g);tx6(g,n,x+18+w/2,y-44+oy,18,ink);if(sub)tx6(g,sub,x+18+w/2,y-18+oy,14,RED);}return [g,ph?T(ph):b.t0+2+i*0.3];});
  const mo=G(world,{opacity:0});svgEl('rect',{x:1480,y:110,width:340,height:100,fill:PAPER9,stroke:ink,'stroke-width':3},mo);const mt=tx6(mo,'0 MESES',1650,168,40,ink,'middle','Libre Baskerville');tx6(mo,'À DERIVA',1650,196,14,RED);
  const back=G(c,{opacity:0});const tb=o.estudo?T(o.estudo):b.t1+9;const zz=pj9(92.8,-35.6);svgEl('circle',{cx:zz[0],cy:zz[1],r:60,fill:'none',stroke:GOLD,'stroke-width':5,'stroke-dasharray':'10 6'},back);
  svgEl('rect',{x:zz[0]+70,y:zz[1]+40,width:330,height:64,fill:PAPER9,stroke:ink,'stroke-width':2.5},back);tx6(back,'ESTUDO DE DERIVA · 2017',zz[0]+235,zz[1]+66,16,ink);tx6(back,'≈ 35° SUL',zz[0]+235,zz[1]+94,22,RED);
  const tf=o.flaperon?T(o.flaperon):b.t0+2;SFX.push({t:b.t0+0.5,type:'whoosh'});pins.forEach(([g,t0])=>SFX.push({t:t0,type:'stamp'}));if(o.estudo)SFX.push({t:tb,type:'scribble',d:1.5});
  const h1=hud(o.rotulo||'OS DESTROÇOS QUE O MAR TROUXE',70,60);
  ITEMS.push(t=>{if(!film(t))return;curr.forEach((p,i)=>p.setAttribute('stroke-dashoffset',-t*30-i*7));const kd=P(t,b.t0+0.6,tf+0.6);
    parts.forEach(([p,d,L,dl])=>{const k=eio(clamp((kd-dl)/(1-dl)));const pp=p.getPointAtLength(k*L);d.setAttribute('transform',`translate(${pp.x},${pp.y}) rotate(${t*40+dl*900})`);d.setAttribute('opacity',kd>dl?1:0);});
    pins.forEach(([g,t0])=>g.setAttribute('opacity',P(t,t0,t0+0.3)));mo.setAttribute('opacity',P(t,b.t0+0.6,b.t0+1));mt.textContent=Math.round(kd*16)+' MESES';back.setAttribute('opacity',P(t,tb,tb+0.5));
    const z=eio(P(t,tb-0.5,tb+1.5));cam6(c,lerp(760,1250,z),lerp(620,700,z),lerp(1.4,1.6,z));vis(h1,t,b.t0+0.3);});};

// ---------- 10. o flaperon ----------
ANIMS.flaperon=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#c9b088'},c);for(let i=0;i<200;i++)svgEl('circle',{cx:hash(i*3)*1920,cy:hash(i*5)*1080,r:1+hash(i)*3,fill:i%2?'#b39a6e':'#dcc79f',opacity:.8},c);
  const F=G(c,{transform:'translate(960,520) rotate(-6)'});svgEl('path',{d:'M-480 -60 L470 -110 L500 70 L-470 110Z',fill:'#000',opacity:.25,transform:'translate(14,18)'},F);
  svgEl('path',{d:'M-480 -60 L470 -110 L500 70 L-470 110Z',fill:'#e8e4da',stroke:ink,'stroke-width':4},F);svgEl('path',{d:'M-480 -60 L470 -110 L480 -40 L-476 10Z',fill:'#d4cfc2'},F);
  for(let i=0;i<9;i++)svgEl('line',{x1:-420+i*105,y1:-60-i*5.5,x2:-412+i*105,y2:106-i*4,stroke:'#b6b0a2','stroke-width':3},F);for(let i=0;i<40;i++)svgEl('circle',{cx:-440+hash(i)*900,cy:-50+hash(i*3)*140,r:2,fill:'#8a857a'},F);
  const bar=[...Array(70)].map((_,i)=>{const x=-470+hash(i*7)*980,y=60+hash(i*3)*40-x*0.04;const g=G(F,{opacity:0});svgEl('ellipse',{cx:x,cy:y,rx:9+hash(i)*6,ry:6+hash(i*2)*4,fill:'#f3efe6',stroke:'#6b5a40','stroke-width':1.5},g);svgEl('path',{d:`M${x-4} ${y} l 4 -4 l 4 4`,stroke:'#6b5a40','stroke-width':1.5,fill:'none'},g);return g;});
  const ms=G(c,{opacity:0});svgEl('line',{x1:480,y1:820,x2:1440,y2:780,stroke:ink,'stroke-width':3},ms);svgEl('line',{x1:480,y1:800,x2:480,y2:840,stroke:ink,'stroke-width':3},ms);svgEl('line',{x1:1440,y1:760,x2:1440,y2:800,stroke:ink,'stroke-width':3},ms);tx6(ms,'≈ 2 METROS',960,850,24,ink);
  // asa esquemática
  const W=G(world,{opacity:0});svgEl('rect',{x:1350,y:80,width:500,height:250,fill:PAPER9,stroke:ink,'stroke-width':3},W);svgEl('path',{d:'M1400 290 L1600 140 L1820 120 L1820 150 L1640 190 L1430 300Z',fill:'#cfc8b6',stroke:ink,'stroke-width':2.5},W);
  const fl=svgEl('path',{d:'M1545 228 L1610 195 L1616 212 L1552 245Z',fill:RED,stroke:ink,'stroke-width':2},W);tx6(W,'POSIÇÃO NA ASA',1600,310,16,ink);
  const lab=G(world,{opacity:0});svgEl('rect',{x:440,y:900,width:1040,height:90,fill:PAPER9,stroke:ink,'stroke-width':3},lab);tx6(lab,o.titulo||'FLAPERON · ILHA DA REUNIÃO · 29 JUL 2015',960,946,28,RED);tx6(lab,o.sub||'ILUSTRAÇÃO · COBERTO DE CRACAS',960,976,16,ink);
  const tc=o.cracas?T(o.cracas):b.t0+1.5;SFX.push({t:b.t0+0.4,type:'whoosh'});SFX.push({t:tc,type:'scribble',d:1.5});
  const h1=hud(o.rotulo||'A PRIMEIRA PEÇA',70,60);
  ITEMS.push(t=>{if(!film(t))return;bar.forEach((g,i)=>g.setAttribute('opacity',P(t,tc+i*0.02,tc+i*0.02+0.15)));ms.setAttribute('opacity',P(t,b.t0+0.6,b.t0+1));W.setAttribute('opacity',P(t,b.t0+1.2,b.t0+1.6));fl.setAttribute('opacity',0.6+0.4*Math.sin(t*6));lab.setAttribute('opacity',P(t,b.t0+0.3,b.t0+0.7));
    const z=eio(P(t,b.t0,b.t1));cam6(c,lerp(900,1000,z),lerp(520,560,z),lerp(1.15,1.3,z));vis(h1,t,b.t0+0.3);});};

// ---------- 11. mergulho ou planeio ----------
ANIMS.planeio=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-300,y:-300,width:2520,height:1100,fill:grad6(c,[[0,'#1d2a33'],[1,'#57707a']])},c);for(let i=0;i<70;i++)svgEl('circle',{cx:hash(i*5)*1920,cy:hash(i*9)*450,r:1+hash(i)*1.5,fill:'#fff',opacity:.5},c);
  const SY=820;const sea=svgEl('path',{d:'',fill:SEA9},c);svgEl('rect',{x:-300,y:SY+40,width:2520,height:700,fill:SEA9b},c);
  const AX=700;const arc=G(c);svgEl('line',{x1:AX,y1:120,x2:AX,y2:SY+40,stroke:ARC9,'stroke-width':5,'stroke-dasharray':'14 10'},arc);svgEl('rect',{x:AX-110,y:70,width:220,height:46,fill:PAPER9,stroke:ink,'stroke-width':2.5},arc);tx6(arc,'7º ARCO',AX,102,22,RED);
  const ST=[AX-80,300];const pd=`M${ST[0]} ${ST[1]} C ${AX+20} ${ST[1]+40}, ${AX+90} ${SY-300}, ${AX+130} ${SY+20}`;const pg=`M${ST[0]} ${ST[1]} C ${AX+300} ${ST[1]+30}, ${AX+800} ${SY-260}, ${AX+1050} ${SY+20}`;
  const d1=svgEl('path',{d:pd,stroke:RED,'stroke-width':6,fill:'none'},c),d2=svgEl('path',{d:pg,stroke:GOLD,'stroke-width':6,fill:'none','stroke-dasharray':'16 10'},c);const L1=d1.getTotalLength(),L2=d2.getTotalLength();
  const pl1=G(c),pl2=G(c);[pl1,pl2].forEach(p=>{const k=G(p,{transform:'scale(1.1)'});svgEl('path',{d:'M-60 0 L50 -6 Q 64 0 50 6 L-60 6Z',fill:'#efe6cc',stroke:ink,'stroke-width':3},k);svgEl('path',{d:'M-10 0 L-30 -26 L-16 -26 L14 0Z',fill:'#d8d0bc',stroke:ink,'stroke-width':2},k);svgEl('path',{d:'M-56 0 L-66 -22 L-54 -22 L-46 0Z',fill:'#d8d0bc',stroke:ink,'stroke-width':2},k);});
  const fuel=G(world,{opacity:0});svgEl('rect',{x:110,y:160,width:340,height:90,fill:PAPER9,stroke:ink,'stroke-width':3},fuel);tx6(fuel,'COMBUSTÍVEL',280,196,18,ink);const fb=svgEl('rect',{x:140,y:212,width:280,height:20,fill:'#2f6f3a'},fuel);svgEl('rect',{x:140,y:212,width:280,height:20,fill:'none',stroke:ink,'stroke-width':2},fuel);
  const l1=G(c,{opacity:0}),l2=G(c,{opacity:0});svgEl('rect',{x:AX+150,y:SY-120,width:290,height:72,fill:PAPER9,stroke:ink,'stroke-width':2.5},l1);tx6(l1,'MERGULHO',AX+295,SY-90,22,RED);tx6(l1,'PERTO DA LINHA',AX+295,SY-62,15,ink);
  svgEl('rect',{x:AX+860,y:SY-120,width:330,height:72,fill:PAPER9,stroke:ink,'stroke-width':2.5},l2);tx6(l2,'PLANEIO CONTROLADO',AX+1025,SY-90,20,'#8a6a00');tx6(l2,'BEM MAIS LONGE',AX+1025,SY-62,15,ink);
  const td=o.mergulho?T(o.mergulho):b.t0+1,tg=o.planeio?T(o.planeio):td+3,tc=o.conclusao?T(o.conclusao):b.t1+9;const st=stamp7(world,1380,300,o.carimboTxt||'SEM SINAIS DE POUSO NA ÁGUA',-6,30)(tc+0.4);
  SFX.push({t:td,type:'whoosh'});SFX.push({t:td+2,type:'land'});SFX.push({t:tg,type:'whoosh',v:0.6});if(o.conclusao)SFX.push({t:tc+0.4,type:'stamp'});
  const h1=hud(o.rotulo||'O FIM DO VOO · DUAS HIPÓTESES (ESQUEMA)',70,60);
  ITEMS.push(t=>{if(!film(t))return;sea.setAttribute('d',wavePath9(SY+30,6,80,t,0,-300,2220));fuel.setAttribute('opacity',P(t,b.t0+0.3,b.t0+0.6));fb.setAttribute('width',280*(1-P(t,b.t0+0.5,td)));
    const pos=(p,L,k)=>{const a=p.getPointAtLength(k*L),bq=p.getPointAtLength(Math.min(L,k*L+2));return [a.x,a.y,Math.atan2(bq.y-a.y,bq.x-a.x)/R9];};
    const k1=eio(P(t,td,td+2)),k2=eio(P(t,tg,tg+3.2));d1.style.strokeDasharray=`${k1*L1} ${L1}`;d2.style.strokeDasharray=k2<1?`${k2*L2} ${L2}`:'16 10';d2.style.opacity=k2>0?1:0;
    const [x1,y1,a1]=pos(d1,L1,k1);pl1.setAttribute('transform',`translate(${x1},${y1}) rotate(${a1})`);pl1.style.opacity=k1<1?1:1-P(t,td+2,td+2.4);const [x2,y2,a2]=pos(d2,L2,k2);pl2.setAttribute('transform',`translate(${x2},${y2}) rotate(${a2})`);pl2.style.opacity=k2>0?(k2<1?1:1-P(t,tg+3.2,tg+3.6)):0;
    l1.setAttribute('opacity',P(t,td+2,td+2.4));l2.setAttribute('opacity',P(t,tg+3.1,tg+3.5));st(t);const z=eio(P(t,b.t0,b.t1));cam6(c,lerp(900,1100,z),lerp(520,560,z),lerp(1.05,1,z));vis(h1,t,b.t0+0.3);});};

// ---------- 12. dezembro de 2026 ----------
ANIMS.dezembro=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#3f4a46'},c);svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:hatch6(c,'#35403c',26,90,.5)},c);
  const X=360,Y=170,W=170,H=120;svgEl('rect',{x:X-30,y:Y-120,width:W*7+60,height:H*5+170,fill:'#000',opacity:.3,transform:'translate(14,16)'},c);svgEl('rect',{x:X-30,y:Y-120,width:W*7+60,height:H*5+170,fill:'#f1ead6',stroke:ink,'stroke-width':4},c);
  svgEl('rect',{x:X-30,y:Y-120,width:W*7+60,height:80,fill:RED},c);tx6(c,'DEZEMBRO · 2026',X+W*3.5,Y-66,40,'#f1ead6','middle','Libre Baskerville');
  ['DOM','SEG','TER','QUA','QUI','SEX','SÁB'].forEach((d,i)=>tx6(c,d,X+W*i+W/2,Y-6,18,ink2));const off=2;const cells={};
  for(let d=1;d<=31;d++){const k=d+off-1;const x=X+(k%7)*W,y=Y+10+Math.floor(k/7)*H;svgEl('rect',{x,y,width:W,height:H,fill:'none',stroke:'#cbbf9f','stroke-width':2},c);tx6(c,String(d),x+20,y+36,26,d>7?'#9a9080':ink,'start','Libre Baskerville');cells[d]=[x,y];}
  const marks=(o.dias||[]).map(([d,txt,ph,col],i)=>{const [x,y]=cells[d];const t0=T(ph);const r=ring6(c,x+W/2,y+H/2,W*0.45,H*0.42);const g=G(c,{opacity:0});const lines=txt.split('|');
    svgEl('rect',{x:x+6,y:y+48,width:W-12,height:lines.length*22+12,fill:col||GOLD,opacity:.85},g);lines.forEach((l,j)=>tx6(g,l,x+W/2,y+68+j*22,14,ink));SFX.push({t:t0,type:'scribble',d:0.7});return [r,g,t0,x,y];});
  const env=G(world,{opacity:0});const te=o.email?T(o.email):b.t1+9;svgEl('rect',{x:1500,y:620,width:340,height:220,fill:PAPER9,stroke:ink,'stroke-width':4},env);svgEl('path',{d:'M1500 620 L1670 750 L1840 620',stroke:ink,'stroke-width':4,fill:'none'},env);tx6(env,'E-MAIL ÀS FAMÍLIAS',1670,880,18,'#efe6cc');
  if(o.email)SFX.push({t:te,type:'whoosh'});const h1=hud(o.rotulo||'A RETOMADA',70,60);
  ITEMS.push(t=>{if(!film(t))return;marks.forEach(([r,g,t0])=>{r(eo(P(t,t0,t0+0.6)));g.setAttribute('opacity',P(t,t0+0.4,t0+0.8));});const ke=eo(P(t,te,te+0.8));env.setAttribute('opacity',ke);env.setAttribute('transform',`translate(${lerp(400,0,ke)},${lerp(-300,0,ke)}) rotate(${lerp(-20,0,ke)} 1670 730)`);
    const last=marks.filter(m=>t>=m[2]).pop();const fx=last?last[3]+W/2:960,fy=last?last[4]+H/2:480;const z=eio(P(t,b.t0,b.t0+1.5));cam6(c,lerp(960,lerp(960,fx,0.35),z),lerp(500,lerp(500,fy,0.35),z),lerp(1,1.12,z));vis(h1,t,b.t0+0.3);});};

// ---------- 13. relevo submarino e zona de sombra ----------
ANIMS.relevo=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-300,y:-300,width:2520,height:1700,fill:grad6(c,[[0,'#1f3a44'],[1,'#08121a']])},c);for(let i=0;i<50;i++)svgEl('circle',{cx:hash(i*3)*1920,cy:hash(i*7)*1080,r:1+hash(i)*2,fill:'#9fc3c9',opacity:.2},c);
  const pts=[[-300,760],[200,740],[420,700],[560,560],[640,520],[700,640],[760,880],[820,900],[880,640],[980,600],[1180,560],[1300,330],[1360,310],[1420,520],[1600,700],[1900,720],[2220,740]];
  const fd='M-300 1300 L'+pts.map(p=>p.join(' ')).join(' L')+' L2220 1300Z';svgEl('path',{d:fd,fill:'#6b5a40',stroke:'#3d3324','stroke-width':4},c);svgEl('path',{d:fd,fill:hatch6(c,'#4f422e',16,30,.5)},c);
  const wreck=G(c,{opacity:.85});for(let i=0;i<5;i++)svgEl('rect',{x:776+i*8,y:868-hash(i)*14,width:16,height:8,fill:'#d8d0bc',transform:`rotate(${(hash(i*3)-.5)*70} ${784+i*8} 872)`},wreck);
  const A0=[200,420];const au=auv9(c,0.9);const beam=svgEl('path',{d:'',fill:'#7fd1b0',opacity:.22},c);const sh=svgEl('path',{d:'',fill:'#000',opacity:.0},c);
  const lb=G(world,{opacity:0});svgEl('rect',{x:620,y:960,width:420,height:64,fill:PAPER9,stroke:ink,'stroke-width':3},lb);tx6(lb,o.sombraTxt||'ZONA DE SOMBRA DO SONAR',830,1001,22,RED);
  const lb2=G(world,{opacity:0});svgEl('rect',{x:1150,y:140,width:420,height:64,fill:PAPER9,stroke:ink,'stroke-width':3},lb2);tx6(lb2,'ENCOSTAS ÍNGREMES',1360,181,22,ink);
  const ts=o.sombra?T(o.sombra):b.t0+(b.t1-b.t0)*0.5,te=o.encosta?T(o.encosta):b.t0+1;SFX.push({t:b.t0+0.4,type:'geiger',d:3,r:2});SFX.push({t:ts,type:'hit'});SFX.push({t:te,type:'scribble',d:1});
  const h1=hud(o.rotulo||'O LIMITE DO SONAR (ESQUEMA)',70,60);const ring=ring6(c,800,880,90,50);
  ITEMS.push(t=>{if(!film(t))return;const k=P(t,b.t0+0.3,b.t1-0.5);const ax=lerp(A0[0],1500,k),ay=A0[1]+Math.sin(t*1.5)*6;au.setAttribute('transform',`translate(${ax},${ay})`);
    const L=[ax-40,ay+14],Rr=[ax+420,ay+14];beam.setAttribute('d',`M${ax} ${ay+14} L${ax-120} ${ay+420} L${ax+260} ${ay+420}Z`);
    const ks=P(t,ts,ts+0.6);sh.setAttribute('d','M700 640 L760 880 L820 900 L880 640Z');sh.setAttribute('opacity',ks*0.6);ring(eo(ks));lb.setAttribute('opacity',ks);lb2.setAttribute('opacity',P(t,te,te+0.4));
    const z=eio(P(t,ts-0.5,ts+1));cam6(c,lerp(960,800,z),lerp(560,760,z),lerp(1,1.5,z));vis(h1,t,b.t0+0.3);});};

// ---------- 14. a janela do tempo bom ----------
ANIMS.janela=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#2d2a25'},c);const CX=760,CY=540,R=330;
  const M=['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ'];const calm=[1,1,1,1,0,0,0,0,0,0,1,1];
  const segs=M.map((m,i)=>{const a0=(i/12)*360-90,a1=((i+1)/12)*360-90;const p=(a,r)=>[CX+Math.cos(a*R9)*r,CY+Math.sin(a*R9)*r];const [x0,y0]=p(a0,R),[x1,y1]=p(a1,R),[x2,y2]=p(a1,R*0.55),[x3,y3]=p(a0,R*0.55);
    const g=G(c,{opacity:0});svgEl('path',{d:`M${x0} ${y0} A ${R} ${R} 0 0 1 ${x1} ${y1} L${x2} ${y2} A ${R*0.55} ${R*0.55} 0 0 0 ${x3} ${y3}Z`,fill:calm[i]?'#3f7a62':'#4a4f55',stroke:'#1d1a16','stroke-width':4},g);
    const [tx,ty]=p((a0+a1)/2,R*0.78);tx6(g,m,tx,ty+8,22,'#efe6cc');const [ix,iy]=p((a0+a1)/2,R*1.12);if(!calm[i])tx6(g,'≋',ix,iy+10,30,'#8fa3ab');else svgEl('circle',{cx:ix,cy:iy,r:10,fill:GOLD},g);return g;});
  svgEl('circle',{cx:CX,cy:CY,r:R*0.5,fill:'#efe6cc',stroke:ink,'stroke-width':4},c);const ct=tx6(c,'60',CX,CY+20,96,RED,'middle','Libre Baskerville');tx6(c,'DIAS DE BUSCA',CX,CY+62,18,ink);
  const hand=svgEl('line',{x1:CX,y1:CY,x2:CX,y2:CY-R*1.05,stroke:RED,'stroke-width':6,'stroke-linecap':'round'},c);
  const leg=G(world,{opacity:0});svgEl('rect',{x:1240,y:300,width:600,height:300,fill:PAPER9,stroke:ink,'stroke-width':3},leg);svgEl('rect',{x:1280,y:350,width:40,height:30,fill:'#3f7a62'},leg);tx6(leg,'NOV–ABR · MAR MAIS CALMO',1340,374,20,ink,'start');svgEl('rect',{x:1280,y:410,width:40,height:30,fill:'#4a4f55'},leg);tx6(leg,'MAI–OUT · INVERNO, ONDAS',1340,434,20,ink,'start');
  svgEl('line',{x1:1280,y1:480,x2:1800,y2:480,stroke:ink,'stroke-width':2},leg);const fim=tx6(leg,o.fimTxt||'CONTRATO ATÉ 30 JUN 2027',1560,540,24,RED);
  const tj=o.janela?T(o.janela):b.t0+1,tf=o.fim?T(o.fim):b.t1+9;SFX.push({t:tj,type:'whoosh'});if(o.fim)SFX.push({t:tf,type:'stamp'});
  const h1=hud(o.rotulo||'A JANELA DO MAR CALMO',70,60);
  ITEMS.push(t=>{if(!film(t))return;segs.forEach((g,i)=>g.setAttribute('opacity',P(t,b.t0+0.2+i*0.06,b.t0+0.5+i*0.06)));leg.setAttribute('opacity',P(t,tj,tj+0.5));fim.style.opacity=o.fim?P(t,tf,tf+0.3):1;
    const ang=lerp(-90+10/12*360,-90+4/12*360+360,eio(P(t,tj,tj+4)));hand.setAttribute('x2',CX+Math.cos(ang*R9)*R*1.05);hand.setAttribute('y2',CY+Math.sin(ang*R9)*R*1.05);ct.textContent=String(Math.round(60*(1-0*P(t,tj,tj+4))));
    const z=eio(P(t,b.t0,b.t1));cam6(c,lerp(960,1000,z),540,lerp(1,1.05,z));vis(h1,t,b.t0+0.3);});};
