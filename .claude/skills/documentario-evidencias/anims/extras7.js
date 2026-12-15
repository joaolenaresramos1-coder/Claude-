// ===== Animações 2D detalhadas: Arca de Noé / Durupınar =====
const SOIL='#b89a66',SOIL2='#8f7347',ROCK='#7d776b',SNOW='#f1efe6',DARK='#14110d';
function blob7(cx,cy,rx,ry,seed,amp=.12,n=36){let d='';for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;const k=1+(hash(seed+i%n*3.1)-.5)*2*amp;d+=(i?'L':'M')+(cx+Math.cos(a)*rx*k).toFixed(1)+' '+(cy+Math.sin(a)*ry*k).toFixed(1)+' ';}return d+'Z';}
const BOAT7=(L,W)=>`M${-L/2} 0 C ${-L*0.36} ${-W*0.56}, ${-L*0.05} ${-W*0.6}, ${L*0.22} ${-W*0.5} C ${L*0.4} ${-W*0.42}, ${L*0.48} ${-W*0.2}, ${L/2} 0 C ${L*0.48} ${W*0.2}, ${L*0.4} ${W*0.42}, ${L*0.22} ${W*0.5} C ${-L*0.05} ${W*0.6}, ${-L*0.36} ${W*0.56}, ${-L/2} 0Z`;
function stamp7(par,x,y,txt,rot=-8,sz=40,col=RED){const g=G(par,{opacity:0});const w=txt.length*sz*0.66+50;
  svgEl('rect',{x:-w/2,y:-sz*0.95,width:w,height:sz*1.7,rx:8,fill:'none',stroke:col,'stroke-width':6},g);svgEl('rect',{x:-w/2+9,y:-sz*0.95+9,width:w-18,height:sz*1.7-18,rx:5,fill:'none',stroke:col,'stroke-width':2},g);
  tx6(g,txt,0,sz*0.33,sz,col,'middle','Courier Prime');return t0=>t=>{const k=P(t,t0,t0+0.25);g.setAttribute('opacity',k>0?0.92:0);g.setAttribute('transform',`translate(${x},${y}) rotate(${rot}) scale(${lerp(1.7,1,eo(k))})`);};}
function terrain7(par,x,y,w,h,seed,col1='#c2a777',col2='#a88d5c'){svgEl('rect',{x,y,width:w,height:h,fill:col1},par);
  for(let i=0;i<26;i++){const cx=x+hash(seed+i)*w,cy=y+hash(seed+i*7)*h,r=60+hash(seed+i*3)*220;for(let q=0;q<4;q++)svgEl('path',{d:blob7(cx,cy,r*(1-q*0.22),r*0.6*(1-q*0.22),seed+i*11+q,.16),fill:q%2?col1:col2,opacity:.35,stroke:'#7a6440','stroke-width':1.2},par);}
  for(let i=0;i<260;i++)svgEl('circle',{cx:x+hash(seed+i*5)*w,cy:y+hash(seed+i*9)*h,r:1+hash(i+seed)*2.5,fill:i%3?'#8c744c':'#d8c294',opacity:.6},par);}
function boat7(par,cx,cy,L,W,rot=0){const g=G(par,{transform:`translate(${cx},${cy}) rotate(${rot})`});
  svgEl('path',{d:BOAT7(L*1.18,W*1.5),fill:'#9c8457',opacity:.55},g);svgEl('path',{d:BOAT7(L,W),fill:'#a68a5a',stroke:'#5f4a2c','stroke-width':4},g);
  svgEl('path',{d:BOAT7(L*0.86,W*0.66),fill:'#8f7448',opacity:.85},g);svgEl('path',{d:BOAT7(L*0.7,W*0.4),fill:'#7d6440',opacity:.8},g);
  for(let i=0;i<9;i++){const x=-L*0.36+i*L*0.09;svgEl('path',{d:`M${x} ${-W*0.18} q 8 ${W*0.18} 0 ${W*0.36}`,stroke:'#cdb486','stroke-width':3,fill:'none',opacity:.55},g);}
  svgEl('path',{d:`M${-L*0.42} 0 L${L*0.44} 0`,stroke:'#cdb486','stroke-width':3,'stroke-dasharray':'14 10',opacity:.5},g);return g;}

// ---------- 1. mapa: Ararat → Durupınar ----------
ANIMS.mapa_ararat=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  const pj=(lo,la)=>[(lo-43.6)*1500+60,(39.95-la)*1600+20];
  terrain7(c,-300,-300,2520,1680,17,'#cdb889','#b39d6c');
  const riv=[[43.6,40.02],[43.9,39.98],[44.2,39.93],[44.45,39.86],[44.62,39.8],[44.8,39.72]].map(p=>pj(...p));svgEl('path',{d:'M'+riv.map(p=>p.join(' ')).join(' L'),stroke:'#5f8fa3','stroke-width':8,fill:'none',opacity:.85},c);
  const ir=[[44.82,39.78],[44.62,39.69],[44.5,39.56],[44.42,39.44],[44.38,39.3],[44.45,39.15]].map(p=>pj(...p));svgEl('path',{d:'M'+ir.map(p=>p.join(' ')).join(' L'),stroke:ink,'stroke-width':4,'stroke-dasharray':'18 8 4 8',fill:'none'},c);
  tx6(c,'IRÃ',1500,900,40,ink2);tx6(c,'ARMÊNIA',820,40,34,ink2);tx6(c,'RIO ARAS',1500,286,20,'#3f6b7a',undefined,undefined,{transform:'rotate(18 1500 286)'});tx6(c,'TURQUIA',360,980,48,ink2);
  const volc=(x,y,r,s)=>{for(let q=0;q<7;q++)svgEl('path',{d:blob7(x,y,r*(1-q*0.13),r*0.8*(1-q*0.13),s+q*5,.1),fill:q<5?(q%2?'#a08560':'#8e7452'):SNOW,stroke:'#5a432b','stroke-width':1.5,opacity:q<5?.85:1},c);
    for(let i=0;i<14;i++){const a=i/14*Math.PI*2;svgEl('path',{d:`M${x+Math.cos(a)*r*0.2} ${y+Math.sin(a)*r*0.16} L${x+Math.cos(a)*r*0.95} ${y+Math.sin(a)*r*0.76}`,stroke:'#5a432b','stroke-width':1.5,opacity:.35},c);}};
  const A=pj(44.30,39.70),A2=pj(44.40,39.65),D=pj(44.08,39.55),R=pj(44.235,39.44);
  volc(...A,250,3);volc(...A2,120,9);tx6(c,'MONTE ARARAT · 5.137 M',A[0],A[1]-215,26,ink);tx6(c,'PEQUENO ARARAT',A2[0]+40,A2[1]+130,18,ink2);
  const road=[[43.6,39.58],[43.85,39.56],[44.08,39.55],[44.3,39.42],[44.45,39.36]].map(p=>pj(...p));svgEl('path',{d:'M'+road.map(p=>p.join(' ')).join(' L'),stroke:'#efe6cc','stroke-width':7,fill:'none'},c);svgEl('path',{d:'M'+road.map(p=>p.join(' ')).join(' L'),stroke:ink2,'stroke-width':2,'stroke-dasharray':'12 10',fill:'none'},c);
  for(let i=0;i<22;i++)svgEl('rect',{x:D[0]-50+hash(i)*100,y:D[1]-30+hash(i+4)*60,width:10+hash(i*2)*10,height:8+hash(i*3)*8,fill:'#e6d4b0',stroke:ink,'stroke-width':1},c);
  svgEl('circle',{cx:D[0],cy:D[1],r:10,fill:ink},c);tx6(c,'DOĞUBAYAZIT',D[0]-20,D[1]+64,22,ink);
  const bt=boat7(c,R[0],R[1],60,24,-20);const lbR=tx6(c,'DURUPINAR',R[0]+50,R[1]+70,26,RED,'start');
  const line=svgEl('path',{d:`M${A[0]} ${A[1]} L${R[0]} ${R[1]}`,stroke:RED,'stroke-width':5,'stroke-dasharray':'16 10',fill:'none'},c);const Ll=Math.hypot(R[0]-A[0],R[1]-A[1]);
  const km=tx6(c,'0 KM',(A[0]+R[0])/2+40,(A[1]+R[1])/2,32,RED,'start','Courier Prime',{stroke:'#efe6cc','stroke-width':1});const ring=ring6(c,R[0],R[1],80,56);
  const ins=G(world,{transform:'translate(1480,640)'});svgEl('rect',{x:0,y:0,width:380,height:220,fill:'#e9d9b0',stroke:ink,'stroke-width':3},ins);
  const TK=[[26,42],[28,41.6],[29,41.2],[31,41.2],[33,42],[35,42],[36.5,41.3],[38,40.9],[40,41],[41.5,41.5],[42.8,41.5],[43.5,41.1],[43.7,40.7],[43.6,40.2],[44.4,40],[44.8,39.7],[44.4,39.4],[44.2,38.9],[44.5,38.3],[44.3,37.8],[44.8,37.2],[42.4,37.1],[40,36.9],[38.5,36.7],[36.6,36.3],[36,35.9],[36.1,36.9],[34,36.3],[32.5,36.1],[30.6,36.6],[29.7,36.1],[28.5,36.7],[27.4,37],[26.4,38.3],[26.7,39.5],[26.1,40],[26.6,40.9]];
  svgEl('path',{d:'M'+TK.map(([lo,la])=>`${20+(lo-26)*18.5} ${20+(42.2-la)*28}`).join(' L')+'Z',fill:'#cbb98f',stroke:ink,'stroke-width':2},ins);svgEl('rect',{x:20+(43.6-26)*18.5,y:20+(42.2-39.95)*28,width:22,height:20,fill:'none',stroke:RED,'stroke-width':3},ins);tx6(ins,'TURQUIA',150,120,20,ink2);
  const h1=hud(o.rotulo||'LESTE DA TURQUIA · PROVÍNCIA DE AĞRI',70,60);
  const td=o.dist?T(o.dist):b.t0+1.5,tr=o.durupinar?T(o.durupinar):td+2.2;SFX.push({t:td,type:'scribble',d:1.6});SFX.push({t:tr,type:'stamp'});
  ITEMS.push(t=>{if(!film(t))return;const k=eio(P(t,td,td+1.8));line.setAttribute('stroke-dasharray',`${k*Ll} ${Ll}`);line.style.opacity=k>0?1:0;km.textContent=Math.round(k*29)+' KM';km.style.opacity=k>0?1:0;
    ring(eo(P(t,tr,tr+0.7)));lbR.style.opacity=P(t,tr-0.6,tr);ins.style.opacity=1-P(t,tr,tr+0.6);
    const z=eio(P(t,tr+0.4,Math.min(b.t1-0.5,tr+3.4)));const s0=0.92+0.04*P(t,b.t0,td);cam6(c,lerp(lerp(940,880,P(t,b.t0,td)),R[0],z),lerp(560,R[1],z),lerp(s0,1.9,z));vis(h1,t,b.t0+0.3);});};

// ---------- 2. a formação vista de cima ----------
ANIMS.formacao=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  terrain7(c,-400,-300,2720,1680,41);
  const clouds=[...Array(4)].map((_,i)=>svgEl('path',{d:blob7(0,0,260+i*40,150,i*13,.22),fill:'#2a2116',opacity:.13},world));
  const L=1300,W=330;const bt=boat7(c,960,540,L,W,-4);
  const vc=G(c);svgEl('rect',{x:1500,y:830,width:120,height:70,fill:'#e6d4b0',stroke:ink,'stroke-width':3},vc);svgEl('path',{d:'M1490 832 L1560 790 L1630 832Z',fill:'#a86a42',stroke:ink,'stroke-width':2},vc);tx6(vc,'CENTRO DE VISITANTES',1560,940,18,ink);
  svgEl('path',{d:'M1560 900 C 1500 980, 1200 1000, 900 1120',stroke:'#efe6cc','stroke-width':12,fill:'none'},c);
  const ppl=[...Array(6)].map((_,i)=>{const g=G(c);svgEl('circle',{cx:0,cy:-10,r:5,fill:ink},g);svgEl('rect',{x:-4,y:-5,width:8,height:14,fill:ink},g);return g;});
  const mG=G(c,{opacity:0});const x0=960-L/2*Math.cos(-4*Math.PI/180),y0=540-L/2*Math.sin(-4*Math.PI/180),x1=960+L/2*Math.cos(-4*Math.PI/180),y1=540+L/2*Math.sin(-4*Math.PI/180);
  const mline=svgEl('line',{x1:x0,y1:y0-230,x2:x0,y2:y0-230,stroke:GOLD,'stroke-width':6},mG);svgEl('line',{x1:x0,y1:y0-260,x2:x0,y2:y0-30,stroke:GOLD,'stroke-width':3,'stroke-dasharray':'8 6'},mG);const tick2=svgEl('line',{x1:x1,y1:y1-260,x2:x1,y2:y1-30,stroke:GOLD,'stroke-width':3,'stroke-dasharray':'8 6',opacity:0},mG);
  const mt=tx6(mG,'0 M',960,y0-250,54,GOLD,'middle','Libre Baskerville',{stroke:ink,'stroke-width':2});
  const ark=G(c,{opacity:0});const AL=L*135/157,AW=AL/6;svgEl('rect',{x:960-AL/2,y:540-AW/2,width:AL,height:AW,fill:'none',stroke:'#efe6cc','stroke-width':5,'stroke-dasharray':'20 10',transform:'rotate(-4 960 540)'},ark);
  for(let i=1;i<10;i++)svgEl('line',{x1:960-AL/2+i*AL/10,y1:540-AW/2,x2:960-AL/2+i*AL/10,y2:540+AW/2,stroke:'#efe6cc','stroke-width':2,opacity:.6,transform:'rotate(-4 960 540)'},ark);
  svgEl('rect',{x:960-330,y:540+AW/2+150,width:660,height:56,fill:'#efe6cc',stroke:ink,'stroke-width':3},ark);tx6(ark,'A ARCA DO GÊNESIS · 300 × 50 CÔVADOS',960,540+AW/2+188,26,ink);
  const fence=svgEl('path',{d:blob7(960,560,820,330,77,.05,60),fill:'none',stroke:RED,'stroke-width':4,'stroke-dasharray':'4 14','stroke-linecap':'round',opacity:0},c);
  const sc=G(world,{transform:'translate(90,990)'});svgEl('rect',{x:0,y:0,width:250,height:14,fill:'#efe6cc',stroke:ink,'stroke-width':2},sc);svgEl('rect',{x:0,y:0,width:125,height:14,fill:ink},sc);tx6(sc,'0',0,-10,18);tx6(sc,'30 M',250,-10,18);
  const cp=G(world,{transform:'translate(1790,180)'});svgEl('circle',{r:54,fill:'#efe6cc',stroke:ink,'stroke-width':3},cp);svgEl('path',{d:'M0 -46 L11 0 L0 46 L-11 0Z',fill:ink},cp);svgEl('path',{d:'M0 -46 L11 0 L-11 0Z',fill:RED},cp);tx6(cp,'N',0,-62,22);
  const h1=hud(o.rotulo||'A FORMAÇÃO DE DURUPINAR · VISTA AÉREA',70,60);
  const tm=o.medida?T(o.medida):b.t0+1,ta=o.arca?T(o.arca):null,tf=o.cerca?T(o.cerca):null;const st=o.carimbo?stamp7(world,1400,250,o.carimboTxt||'NÃO RECONHECIDA COMO ARCA',-7,34)(T(o.carimbo)):null;
  SFX.push({t:tm,type:'scribble',d:1.8});if(ta)SFX.push({t:ta,type:'whoosh'});if(o.carimbo)SFX.push({t:T(o.carimbo),type:'stamp'});
  ITEMS.push(t=>{if(!film(t))return;const k=eio(P(t,tm,tm+1.8));mG.setAttribute('opacity',P(t,tm-0.3,tm));mline.setAttribute('x2',lerp(x0,x1,k));mline.setAttribute('y2',lerp(y0-230,y1-230,k));mt.textContent=Math.round(k*157)+' M';tick2.setAttribute('opacity',k>=1?1:0);
    if(ta){ark.setAttribute('opacity',P(t,ta,ta+0.6));}if(tf)fence.setAttribute('opacity',P(t,tf,tf+0.6));if(st)st(t);
    clouds.forEach((cl,i)=>cl.setAttribute('transform',`translate(${((t*40+i*700)%2800)-500},${200+i*230})`));
    ppl.forEach((p,i)=>{const ph=((t*0.05)+i/6)%1;p.setAttribute('transform',`translate(${lerp(1540,1100,ph)},${lerp(910,1060,ph)+Math.sin(ph*9)*6})`);});
    const z=eio(P(t,b.t0,b.t1));cam6(c,lerp(960,980,z),lerp(560,520,z),lerp(1.02,1.12,z));vis(h1,t,b.t0+0.3);});};

// ---------- 3. o radar de penetração no solo ----------
ANIMS.radar=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:400,fill:grad6(c,[[0,'#8fb0b6'],[1,'#d8cfae']])},c);
  for(let i=0;i<5;i++)svgEl('path',{d:`M${-100+i*500} 300 L${150+i*500} ${170+hash(i)*60} L${420+i*500} 300Z`,fill:'#9a8a68',opacity:.55},c);
  const GY=300;svgEl('rect',{x:-100,y:GY,width:2120,height:20,fill:'#8f7347'},c);
  const PX=160,PY=380,PW=1600,PH=620;svgEl('rect',{x:PX-10,y:PY-10,width:PW+20,height:PH+20,fill:'#0f1416',stroke:'#2b2116','stroke-width':4},c);
  const cols=[];const NC=160;for(let i=0;i<NC;i++){const g=G(c,{opacity:0});const x=PX+i*PW/NC;
    for(let r=0;r<40;r++){const y=PY+r*PH/40;const v=0.25+0.5*Math.abs(Math.sin(r*0.9+i*0.05+hash(i*3+r)*0.8));svgEl('rect',{x,y,width:PW/NC+0.6,height:PH/40+0.6,fill:`rgb(${Math.round(80+v*120)},${Math.round(90+v*120)},${Math.round(95+v*115)})`,opacity:.55},g);}
    cols.push(g);}
  const hyps=[[0.18,0.22],[0.42,0.15],[0.7,0.3],[0.9,0.12]].map(([fx,fy])=>{const cx=PX+fx*PW,cy=PY+fy*PH;return [fx,svgEl('path',{d:`M${cx-140} ${cy+120} Q ${cx} ${cy-100} ${cx+140} ${cy+120}`,stroke:'#e8f0f0','stroke-width':4,fill:'none',opacity:0},c)];});
  const dz=o.prof||[3,7],mx=o.max||8;const yd=m=>PY+m/mx*PH;const ang=G(c,{opacity:0});
  const segs=[[0.32,dz[0]+0.6,0.62,dz[0]+0.6],[0.32,dz[0]+0.6,0.32,dz[1]-0.4],[0.62,dz[0]+0.6,0.62,dz[1]-0.4],[0.32,dz[1]-0.4,0.62,dz[1]-0.4],[0.47,dz[0]+0.6,0.47,dz[1]-0.4],[0.32,(dz[0]+dz[1])/2,0.62,(dz[0]+dz[1])/2]];
  const segE=segs.map(([a,m1,bq,m2])=>svgEl('line',{x1:PX+a*PW,y1:yd(m1),x2:PX+bq*PW,y2:yd(m2),stroke:'#f2f6f6','stroke-width':7,'stroke-linecap':'square'},ang));
  const corners=[[0.32,dz[0]+0.6],[0.62,dz[0]+0.6],[0.32,dz[1]-0.4],[0.62,dz[1]-0.4]].map(([a,m])=>{const g=G(c,{opacity:0});const x=PX+a*PW,y=yd(m);svgEl('path',{d:`M${x-30} ${y} L${x-30} ${y-30} L${x} ${y-30}`,stroke:RED,'stroke-width':5,fill:'none',transform:`rotate(${a>0.5?90:0} ${x} ${y}) ${m>5?`rotate(${a>0.5?90:-90} ${x} ${y})`:''}`},g);svgEl('rect',{x:x-14,y:y-14,width:28,height:28,fill:'none',stroke:RED,'stroke-width':4},g);return g;});
  const band=G(c,{opacity:0});svgEl('rect',{x:PX,y:yd(dz[0]),width:PW,height:yd(dz[1])-yd(dz[0]),fill:GOLD,opacity:.1},band);svgEl('path',{d:`M${PX+PW+30} ${yd(dz[0])} l20 0 l0 ${yd(dz[1])-yd(dz[0])} l-20 0`,stroke:GOLD,'stroke-width':4,fill:'none'},band);tx6(band,`${dz[0]}–${dz[1]} M`,PX+PW+60,(yd(dz[0])+yd(dz[1]))/2+10,26,GOLD,'start');
  for(let m=0;m<=mx;m++){svgEl('line',{x1:PX-24,y1:yd(m),x2:PX-8,y2:yd(m),stroke:'#efe6cc','stroke-width':3},c);if(m%2==0||m==mx)tx6(c,m+' M',PX-32,yd(m)+8,18,'#efe6cc','end');}
  tx6(c,'PROFUNDIDADE',PX-90,PY+PH/2,18,'#efe6cc','middle','Courier Prime',{transform:`rotate(-90 ${PX-90} ${PY+PH/2})`});
  const cart=G(c);svgEl('rect',{x:-50,y:-40,width:100,height:34,rx:6,fill:'#c9a400',stroke:ink,'stroke-width':3},cart);svgEl('circle',{cx:-34,cy:-4,r:12,fill:ink},cart);svgEl('circle',{cx:34,cy:-4,r:12,fill:ink},cart);svgEl('rect',{x:-30,y:-62,width:40,height:22,fill:'#333',stroke:ink,'stroke-width':2},cart);svgEl('rect',{x:-24,y:-58,width:28,height:14,fill:'#7fd1b0'},cart);svgEl('line',{x1:40,y1:-40,x2:110,y2:-130,stroke:ink,'stroke-width':6},cart);
  const man=G(cart);svgEl('circle',{cx:150,cy:-210,r:16,fill:DARK},man);svgEl('path',{d:'M138 -192 L162 -192 L170 -110 L130 -110Z',fill:DARK},man);const lgA=svgEl('line',{x1:142,y1:-110,x2:132,y2:-40,stroke:DARK,'stroke-width':11},man),lgB=svgEl('line',{x1:160,y1:-110,x2:170,y2:-40,stroke:DARK,'stroke-width':11},man);svgEl('line',{x1:140,y1:-180,x2:112,y2:-132,stroke:DARK,'stroke-width':9},man);
  const waves=[...Array(4)].map(()=>svgEl('path',{d:'M0 0',stroke:'#7fd1b0','stroke-width':3,fill:'none'},c));const scan=svgEl('line',{x1:0,y1:PY,x2:0,y2:PY+PH,stroke:'#7fd1b0','stroke-width':3,opacity:.8},c);
  const lbl=tx6(c,o.legenda||'RADAR DE PENETRAÇÃO NO SOLO · PERFIL',PX+PW/2,PY+PH+52,22,'#efe6cc');
  const h1=hud(o.rotulo||'O RADAR · VARREDURA',70,60);const tA=o.angulos?T(o.angulos):b.t0+(b.t1-b.t0)*0.6,tB=o.faixa?T(o.faixa):null;const dur=Math.max(3,(tA-b.t0)-0.3);
  SFX.push({t:b.t0+0.4,type:'geiger',d:Math.min(dur,7),r:5});SFX.push({t:tA,type:'stamp'});if(tB)SFX.push({t:tB,type:'scribble',d:1});
  ITEMS.push(t=>{if(!film(t))return;const k=clamp((t-b.t0-0.3)/dur);const cx=PX+k*PW;cart.setAttribute('transform',`translate(${cx},${GY})`);const sw=Math.sin(t*7);lgA.setAttribute('x2',132+sw*14);lgB.setAttribute('x2',170-sw*14);
    cols.forEach((g,i)=>g.setAttribute('opacity',PX+i*PW/NC<cx?1:0));hyps.forEach(([fx,e])=>e.setAttribute('opacity',PX+fx*PW+140<cx?0.8:0));
    scan.setAttribute('x1',cx);scan.setAttribute('x2',cx);scan.setAttribute('opacity',k<1?0.8:0);
    waves.forEach((w,i)=>{const ph=((t*1.6)+i/4)%1;const r=20+ph*90;w.setAttribute('d',`M${cx-r} ${GY+r*0.5} Q ${cx} ${GY+r*1.3} ${cx+r} ${GY+r*0.5}`);w.setAttribute('opacity',k<1?1-ph:0);});
    const ka=P(t,tA,tA+0.8);ang.setAttribute('opacity',Math.max(P(t,b.t0+dur*0.55,b.t0+dur*0.75)*0.55,ka));segE.forEach(e=>e.setAttribute('stroke',ka>0?'#ffe3a0':'#f2f6f6'));corners.forEach((g,i)=>g.setAttribute('opacity',P(t,tA+0.2+i*0.25,tA+0.45+i*0.25)));
    if(tB)band.setAttribute('opacity',P(t,tB,tB+0.6));const z=eio(P(t,tA,tA+1.6));cam6(c,lerp(960,PX+0.47*PW,z),lerp(540,yd((dz[0]+dz[1])/2)-40,z),lerp(1,1.3,z));vis(h1,t,b.t0+0.3);});};

// ---------- 4. o solo: dentro × fora ----------
ANIMS.solo=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#cdb98f'},c);for(let i=0;i<30;i++)svgEl('line',{x1:-100,y1:i*40,x2:2020,y2:i*40+hash(i)*10,stroke:'#b9a47a','stroke-width':2,opacity:.6},c);
  const mp=G(c,{transform:'translate(70,170)'});svgEl('rect',{x:0,y:0,width:560,height:420,fill:'#e9d9b0',stroke:ink,'stroke-width':3},mp);svgEl('rect',{x:20,y:20,width:520,height:380,fill:'#c2a777'},mp);boat7(mp,280,210,380,110,-6);tx6(mp,(o.n||22)+' PONTOS DE COLETA',280,460,24,ink);
  const pts=[...Array(o.n||22)].map((_,i)=>{const inside=i%2==0;const a=hash(i*3)*Math.PI*2,r=inside?hash(i*5)*0.75:1.2+hash(i*5)*0.35;const x=280+Math.cos(a)*150*r,y=210+Math.sin(a)*42*r+(inside?0:(Math.sin(a)>0?30:-30));
    const g=G(mp,{opacity:0});svgEl('circle',{cx:x,cy:y,r:9,fill:inside?RED:'#3f5f7a',stroke:'#efe6cc','stroke-width':2},g);return g;});
  const lg=G(mp,{transform:'translate(30,500)'});svgEl('circle',{cx:10,cy:0,r:9,fill:RED},lg);tx6(lg,'DENTRO',30,7,18,ink,'start');svgEl('circle',{cx:170,cy:0,r:9,fill:'#3f5f7a'},lg);tx6(lg,'FORA',190,7,18,ink,'start');
  const core=(x,lab,col,dark)=>{const g=G(c,{transform:`translate(${x},640)`});svgEl('rect',{x:-40,y:0,width:80,height:330,rx:12,fill:'#d9d2c2',stroke:ink,'stroke-width':3,opacity:.5},g);
    for(let i=0;i<6;i++)svgEl('rect',{x:-34,y:8+i*52,width:68,height:50,fill:i%2?col:dark,opacity:.95},g);for(let i=0;i<40;i++)svgEl('circle',{cx:-30+hash(x+i)*60,cy:12+hash(x+i*3)*300,r:1.5+hash(i)*2,fill:'#efe6cc',opacity:.5},g);tx6(g,lab,0,372,20,ink);return g;};
  core(200,'DENTRO','#4f3a22','#3a2a18');core(440,'FORA','#b0905e','#9c7d4f');
  const CX=760,CY=900,CW=1060,CH2=620;svgEl('rect',{x:CX-20,y:CY-CH2-60,width:CW+40,height:CH2+130,fill:'#e9d9b0',stroke:ink,'stroke-width':3},c);svgEl('line',{x1:CX,y1:CY,x2:CX+CW,y2:CY,stroke:ink,'stroke-width':3},c);
  const items=o.barras||[];const gw=CW/Math.max(1,items.length);const bars=items.map(([lab,vin,vout,ph,txt],i)=>{const x=CX+i*gw+gw*0.18;const bw=gw*0.28;const mx=Math.max(vin,vout)*1.15;const t0=ph?T(ph):b.t0+1+i;
    const bi=svgEl('rect',{x,y:CY,width:bw,height:0,fill:RED},c),bo=svgEl('rect',{x:x+bw+12,y:CY,width:bw,height:0,fill:'#3f5f7a'},c);
    const vt=tx6(c,txt||'',x+bw+6,CY-CH2+10,30,RED,'middle','Libre Baskerville');vt.style.opacity=0;tx6(c,lab,x+bw+6,CY+40,19,ink);SFX.push({t:t0,type:'scribble',d:0.8});
    return t=>{const k=eo(P(t,t0,t0+1));const hi=(vin/mx)*(CH2-80)*k,ho=(vout/mx)*(CH2-80)*k;bi.setAttribute('y',CY-hi);bi.setAttribute('height',hi);bo.setAttribute('y',CY-ho);bo.setAttribute('height',ho);vt.style.opacity=P(t,t0+0.9,t0+1.2);vt.setAttribute('y',CY-hi-24);};});
  tx6(c,o.titulo||'AMOSTRAS DE SOLO · DENTRO × FORA',CX+CW/2,CY-CH2-18,24,ink);
  const tp=o.pontos?T(o.pontos):b.t0+0.6;const h1=hud(o.rotulo||'ANÁLISE DE SOLO',70,60);
  ITEMS.push(t=>{if(!film(t))return;pts.forEach((g,i)=>g.setAttribute('opacity',P(t,tp+i*0.06,tp+i*0.06+0.2)));bars.forEach(f=>f(t));const z=eio(P(t,b.t0,b.t1));cam6(c,lerp(940,980,z),540,lerp(1,1.06,z));vis(h1,t,b.t0+0.3);});};

// ---------- 5. corte subterrâneo: níveis, corredor, câmara ----------
ANIMS.corte=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:440,fill:grad6(c,[[0,'#90aeb4'],[1,'#d7cdaa']])},c);
  const surf='M-100 330 L300 320 C 500 300, 560 230, 700 220 L1260 214 C 1380 222, 1440 290, 1600 318 L2020 330 L2020 1180 L-100 1180Z';svgEl('path',{d:surf,fill:SOIL},c);
  for(let i=0;i<6;i++)svgEl('path',{d:`M-100 ${420+i*120} C 400 ${400+i*120+hash(i)*30}, 1300 ${430+i*120}, 2020 ${410+i*120}`,stroke:SOIL2,'stroke-width':4,fill:'none',opacity:.6},c);
  for(let i=0;i<300;i++)svgEl('circle',{cx:-100+hash(i*7)*2120,cy:360+hash(i*13)*800,r:1.5+hash(i)*3,fill:i%3?'#a2844f':'#d4bc8a',opacity:.7},c);
  const M=60,top=250,X0=520,X1=1400;const yM=m=>top+m*M;
  for(let m=0;m<=12;m+=2){svgEl('line',{x1:100,y1:yM(m),x2:124,y2:yM(m),stroke:ink,'stroke-width':3},c);tx6(c,m+' M',92,yM(m)+8,18,ink,'end');}
  const anoms=[];const box=(x,y,w,h,t0,label)=>{const g=G(c,{opacity:0});svgEl('rect',{x,y,width:w,height:h,fill:'#2c2219',opacity:.25},g);const r=svgEl('rect',{x,y,width:w,height:h,fill:'none',stroke:'#efe6cc','stroke-width':4,'stroke-dasharray':'14 8'},g);if(label)tx6(g,label,x+w/2,y+h/2+8,18,'#efe6cc');anoms.push([g,t0]);return g;};
  const tl=o.niveis?T(o.niveis):b.t0+1.2,tc=o.corredor?T(o.corredor):tl+2,tk=o.camara?T(o.camara):tc+1.2,tm=o.medida?T(o.medida):b.t0+0.8,ta=o.arca?T(o.arca):null;
  const lv=[yM(5),yM(5.67),yM(6.33)];for(let i=0;i<5;i++)box(X0+i*(X1-X0)/5+10,yM(1.8),(X1-X0)/5-20,yM(4.4)-yM(1.8),tm+0.3+i*0.3,'ANOMALIA '+(i+1));
  const lvG=G(c,{opacity:0});lv.forEach((y,i)=>{svgEl('rect',{x:X0,y,width:X1-X0,height:M*0.62,fill:'none',stroke:GOLD,'stroke-width':4},lvG);tx6(lvG,'NÍVEL '+(3-i),X1+30,y+M*0.42,22,GOLD,'start');});
  const cor=G(c,{opacity:0});svgEl('rect',{x:X0,y:yM(5.67)+6,width:X1-X0,height:M*0.62-12,fill:RED,opacity:.35},cor);tx6(cor,'CORREDOR?',X0+170,yM(5.67)-12,22,RED);
  const cam=G(c,{opacity:0});svgEl('rect',{x:(X0+X1)/2-90,y:yM(5),width:180,height:yM(6.95)-yM(5),fill:'none',stroke:RED,'stroke-width':6},cam);tx6(cam,'CÂMARA CENTRAL?',(X0+X1)/2,yM(7.5),22,RED);
  const mm=G(c,{opacity:0});const mL=svgEl('line',{x1:X0,y1:yM(1.2),x2:X0,y2:yM(1.2),stroke:GOLD,'stroke-width':5},mm);svgEl('line',{x1:X0,y1:yM(0.9),x2:X0,y2:yM(1.5),stroke:GOLD,'stroke-width':4},mm);const mT=tx6(mm,'0 M',(X0+X1)/2,yM(0.9)-10,40,GOLD,'middle','Libre Baskerville',{stroke:ink,'stroke-width':1.5});
  const ark=G(c,{opacity:0});svgEl('path',{d:`M${X0-60} ${yM(4.8)} L${X1+60} ${yM(4.8)} L${X1} ${yM(7.1)} L${X0} ${yM(7.1)}Z`,fill:'none',stroke:'#efe6cc','stroke-width':3,'stroke-dasharray':'6 8'},ark);tx6(ark,'"TRÊS ANDARES" · GÊNESIS 6:16',(X0+X1)/2,yM(8.2),22,'#efe6cc');
  const sw=svgEl('rect',{x:0,y:yM(0.5),width:8,height:yM(9)-yM(0.5),fill:'#7fd1b0',opacity:.5},c);
  const q=stamp7(world,1560,170,o.carimboTxt||'PRELIMINAR',-6,34)(o.carimbo?T(o.carimbo):b.t1+5);
  const h1=hud(o.rotulo||'RELATÓRIO PRELIMINAR · CORTE',70,60);SFX.push({t:tm,type:'scribble',d:1.4});SFX.push({t:tl,type:'whoosh'});SFX.push({t:tc,type:'stamp'});if(!o.semCamara)SFX.push({t:tk,type:'stamp'});if(o.carimbo)SFX.push({t:T(o.carimbo),type:'stamp'});
  ITEMS.push(t=>{if(!film(t))return;anoms.forEach(([g,t0])=>g.setAttribute('opacity',P(t,t0,t0+0.4)*(1-0.6*P(t,tl,tl+0.6))));
    const k=eio(P(t,tm,tm+1.4));mm.setAttribute('opacity',o.semMedida?0:P(t,tm-0.2,tm)*(1-P(t,tl,tl+0.5)));mL.setAttribute('x2',lerp(X0,X1,k));mT.textContent=Math.round(k*(o.metros||46))+' M';
    lvG.setAttribute('opacity',P(t,tl,tl+0.6));cor.setAttribute('opacity',P(t,tc,tc+0.4)*(0.75+0.25*Math.sin(t*5)));cam.setAttribute('opacity',o.semCamara?0:P(t,tk,tk+0.4));if(ta)ark.setAttribute('opacity',P(t,ta,ta+0.8));q(t);
    sw.setAttribute('x',X0-100+((t*260)%(X1-X0+200)));const z=eio(P(t,tl-0.3,tl+1.2));cam6(c,lerp(960,(X0+X1)/2+80,z),lerp(540,yM(5.8),z),lerp(1,1.25,z));vis(h1,t,b.t0+0.3);});};

// ---------- 6. a perfuração e a broca quebrada ----------
ANIMS.perfuracao=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:500,fill:grad6(c,[[0,'#8fb0b6'],[1,'#ddd3b2']])},c);for(let i=0;i<4;i++)svgEl('path',{d:`M${-100+i*560} 400 L${180+i*560} ${250+hash(i+2)*60} L${480+i*560} 400Z`,fill:'#9a8a68',opacity:.5},c);
  const GY=400,M=62;const yM=m=>GY+m*M;const layers=[[0,1.5,'#b89a66'],[1.5,4,'#a58757'],[4,5,'#5d5a52'],[5,7.5,'#9a7f53'],[7.5,11,'#8a6f47']];
  layers.forEach(([a,bq,col],i)=>{svgEl('rect',{x:-100,y:yM(a),width:2120,height:yM(bq)-yM(a),fill:col},c);if(i==2){svgEl('rect',{x:-100,y:yM(a),width:2120,height:yM(bq)-yM(a),fill:hatch6(c,'#2f2c26',16,35,.6)},c);}
    for(let q=0;q<80;q++)svgEl('circle',{cx:-100+hash(i*100+q)*2120,cy:yM(a)+hash(i*50+q*3)*(yM(bq)-yM(a)),r:1.5+hash(q)*3,fill:i==2?'#8a867a':'#d2b985',opacity:.6},c);});
  const hl=G(c,{opacity:0});svgEl('rect',{x:-100,y:yM(4),width:2120,height:M,fill:'none',stroke:RED,'stroke-width':5,'stroke-dasharray':'18 10'},hl);tx6(hl,'CAMADA MUITO DURA · 4–5 M',760,yM(4.5)+10,26,'#efe6cc','end','Courier Prime',{stroke:ink,'stroke-width':1});
  for(let m=0;m<=10;m++){svgEl('line',{x1:1200,y1:yM(m),x2:1226,y2:yM(m),stroke:'#efe6cc','stroke-width':3},c);tx6(c,m+' M',1240,yM(m)+8,18,'#efe6cc','start');}
  const BX=820;const rig=G(c);svgEl('path',{d:`M${BX-120} ${GY} L${BX} ${GY-330} L${BX+120} ${GY}`,stroke:'#c9a400','stroke-width':14,fill:'none'},rig);for(let i=1;i<6;i++){const y=GY-i*55,w=120*(1-i*55/330);svgEl('line',{x1:BX-w,y1:y,x2:BX+w,y2:y,stroke:'#a38400','stroke-width':5},rig);}
  svgEl('rect',{x:BX-170,y:GY-70,width:110,height:60,fill:'#5c6b58',stroke:ink,'stroke-width':3},rig);svgEl('rect',{x:BX-160,y:GY-60,width:40,height:24,fill:'#2a2a2a'},rig);const ex=svgEl('circle',{cx:BX-150,cy:GY-90,r:10,fill:'#555',opacity:.4},rig);
  const pipe=svgEl('rect',{x:BX-9,y:GY-300,width:18,height:300,fill:'#9ca3a6',stroke:ink,'stroke-width':2},c);const head=G(c);svgEl('rect',{x:-26,y:-30,width:52,height:34,fill:'#c9a400',stroke:ink,'stroke-width':3},head);
  const bit=G(c);svgEl('path',{d:'M-14 0 L14 0 L8 28 L0 40 L-8 28Z',fill:'#6f7a7e',stroke:ink,'stroke-width':2},bit);const spin=[...Array(4)].map((_,i)=>svgEl('line',{x1:-12,y1:6+i*8,x2:12,y2:10+i*8,stroke:'#2a2a2a','stroke-width':2},bit));
  const sparks=[...Array(16)].map(()=>svgEl('line',{stroke:GOLD,'stroke-width':3,'stroke-linecap':'round'},c));const bits=[...Array(5)].map((_,i)=>svgEl('path',{d:`M0 0 l${8+hash(i)*10} ${4+hash(i+1)*6} l-6 10Z`,fill:'#6f7a7e',stroke:ink,'stroke-width':1.5,opacity:0},c));
  const gauge=G(world,{transform:'translate(1660,230)'});svgEl('circle',{r:110,fill:'#e9d9b0',stroke:ink,'stroke-width':4},gauge);svgEl('path',{d:'M-80 60 A100 100 0 1 1 80 60',stroke:'#7a6040','stroke-width':4,fill:'none'},gauge);svgEl('path',{d:'M50 -82 A96 96 0 0 1 80 60',stroke:RED,'stroke-width':10,fill:'none'},gauge);tx6(gauge,'TORQUE',0,60,20,ink);const nd=svgEl('line',{x1:0,y1:0,x2:0,y2:-86,stroke:ink,'stroke-width':6,'stroke-linecap':'round'},gauge);svgEl('circle',{r:10,fill:ink},gauge);
  const dep=tx6(world,'0,0 M',300,200,72,'#efe6cc','middle','Libre Baskerville',{stroke:ink,'stroke-width':2});tx6(world,'PROFUNDIDADE',300,240,20,'#efe6cc');
  const td=o.duro?T(o.duro):b.t0+2.5,tq=o.quebra?T(o.quebra):td+2.5;const stp=stamp7(world,560,960,o.carimboTxt||'BROCA QUEBRADA · 23 SET 2026',-5,34)(tq+0.4);
  const h1=hud(o.rotulo||'SETEMBRO DE 2026 · PERFURAÇÃO',70,60);SFX.push({t:b.t0+0.5,type:'rumble',d:Math.max(1,tq-b.t0-0.5)});SFX.push({t:td,type:'hit'});SFX.push({t:tq,type:'boom'});SFX.push({t:tq+0.4,type:'stamp'});
  ITEMS.push(t=>{if(!film(t))return;const k1=eio(P(t,b.t0+0.5,td));let m=lerp(0,4,k1);const hard=t>=td&&t<tq;if(t>=td)m=4+0.35*P(t,td,tq);const broke=t>=tq;
    const yb=yM(m);pipe.setAttribute('height',Math.max(0,yb-(GY-300)));head.setAttribute('transform',`translate(${BX},${GY-300})`);
    const jit=hard?(hash(Math.floor(t*30))-.5)*8:0;bit.setAttribute('transform',`translate(${BX+jit},${broke?yb+P(t,tq,tq+0.5)*6:yb}) rotate(${broke?P(t,tq,tq+0.6)*40:0})`);bit.setAttribute('opacity',broke?1-P(t,tq+0.6,tq+1.4):1);
    spin.forEach((s,i)=>s.setAttribute('transform',`translate(0,${((t*60+i*8)%32)-i*8})`));
    sparks.forEach((s,i)=>{const f=Math.floor(t*25)+i*5;const a=-Math.PI/2+(hash(f)-.5)*2.8,r=20+hash(f+2)*90;s.setAttribute('x1',BX);s.setAttribute('y1',yb+30);s.setAttribute('x2',BX+Math.cos(a)*r);s.setAttribute('y2',yb+30+Math.sin(a)*r*0.6);s.setAttribute('opacity',hard&&hash(f+7)>.3?1:0);});
    bits.forEach((p,i)=>{const kk=P(t,tq,tq+1.2);p.setAttribute('opacity',kk>0&&kk<1?1:0);p.setAttribute('transform',`translate(${BX+(i-2)*kk*70},${yb+20-Math.sin(kk*Math.PI)*90+kk*kk*60}) rotate(${kk*360*(i%2?1:-1)})`);});
    const tq2=hard?0.75+0.2*hash(Math.floor(t*12)):(broke?-0.9+0.1*Math.sin(t*3):lerp(-0.6,0.2,k1));nd.setAttribute('transform',`rotate(${tq2*120})`);
    dep.textContent=m.toFixed(1).replace('.',',')+' M';hl.setAttribute('opacity',P(t,td,td+0.5));ex.setAttribute('cy',GY-90-((t*40)%60));ex.setAttribute('opacity',broke?0:0.4);stp(t);
    world.style.transform=(hard||P(t,tq,tq+0.5)%1>0)?`translate(${(hash(Math.floor(t*25))-.5)*(broke?14:5)}px,0)`:'';
    const z=eio(P(t,b.t0+0.6,td));cam6(c,lerp(960,BX+120,z),lerp(540,yM(3.6),z),lerp(1,1.3,z));vis(h1,t,b.t0+0.3);});};

// ---------- 7. os fragmentos ----------
ANIMS.fragmentos=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#6d8f8a'},c);svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:hatch6(c,'#5c7b76',22,90,.35)},c);
  const tray=G(c);svgEl('rect',{x:300,y:170,width:1320,height:760,rx:10,fill:'#e9d9b0',stroke:ink,'stroke-width':4},tray);for(let i=0;i<=26;i++){svgEl('line',{x1:330+i*48,y1:200,x2:330+i*48,y2:i%5?220:240,stroke:ink,'stroke-width':2},tray);if(i%5==0)tx6(tray,(i)+'',330+i*48,262,16,ink);}tx6(tray,'CM',1590,262,16,ink);
  const bag=G(c);svgEl('rect',{x:420,y:320,width:760,height:540,rx:14,fill:'#f3f1ea',opacity:.35,stroke:'#cfd8d6','stroke-width':4},bag);svgEl('rect',{x:420,y:320,width:760,height:40,fill:'#cfd8d6',opacity:.7},bag);svgEl('rect',{x:440,y:380,width:220,height:90,fill:'#efe6cc',stroke:ink,'stroke-width':2},bag);
  tx6(bag,'AMOSTRA Nº 9',550,412,18,ink);tx6(bag,o.prof||'PROF. ≈ 9 M',550,446,18,RED);
  const frs=[];const spots=[[720,560,90],[930,520,70],[1040,690,110],[800,740,60],[620,700,55]];spots.forEach(([x,y,r],i)=>{const g=G(c,{opacity:0});svgEl('path',{d:blob7(x+6,y+8,r,r*0.62,i*19,.3,14),fill:'#000',opacity:.25},g);svgEl('path',{d:blob7(x,y,r,r*0.62,i*19,.3,14),fill:'#231a12',stroke:'#0d0906','stroke-width':3},g);
    for(let q=0;q<7;q++)svgEl('path',{d:`M${x-r*0.7+q*r*0.22} ${y-r*0.4} l${(hash(i+q)-.5)*14} ${r*0.8}`,stroke:'#4a3826','stroke-width':2,opacity:.9},g);for(let q=0;q<10;q++)svgEl('rect',{x:x-r*0.6+hash(i*7+q)*r*1.1,y:y-r*0.3+hash(i*3+q)*r*0.6,width:6,height:4,fill:'#5c4630',opacity:.8},g);frs.push(g);});
  const lens=G(c,{opacity:0});const clipId=uid6('cl');const d=svgEl('defs',{},c);const cp=svgEl('clipPath',{id:clipId},d);svgEl('circle',{cx:0,cy:0,r:150},cp);
  const zoomG=G(lens,{'clip-path':`url(#${clipId})`});svgEl('circle',{r:150,fill:'#1d150e'},zoomG);for(let q=0;q<26;q++)svgEl('path',{d:`M${-150+q*12} -150 C ${-140+q*12} -40, ${-160+q*12} 40, ${-150+q*12+hash(q)*10} 150`,stroke:q%3?'#3a2b1c':'#58422b','stroke-width':4,fill:'none'},zoomG);for(let q=0;q<50;q++)svgEl('circle',{cx:(hash(q)-.5)*280,cy:(hash(q+40)-.5)*280,r:2+hash(q*2)*4,fill:'#0c0805'},zoomG);
  svgEl('circle',{r:150,fill:'none',stroke:'#2b2b2b','stroke-width':18},lens);svgEl('circle',{r:150,fill:'none',stroke:'#9ca3a6','stroke-width':6},lens);svgEl('line',{x1:106,y1:106,x2:230,y2:230,stroke:'#2b2b2b','stroke-width':30,'stroke-linecap':'round'},lens);svgEl('path',{d:'M-90 -100 A140 140 0 0 1 40 -140',stroke:'#fff',opacity:.35,'stroke-width':10,fill:'none'},lens);
  const qs=(o.perguntas||[]).map(([txt,ph],i)=>{const g=G(world,{opacity:0});tx6(g,txt,1700,400+i*90,36,'#efe6cc','end','Courier Prime',{stroke:ink,'stroke-width':1.5});return [g,T(ph)];});qs.forEach(([g,t0])=>SFX.push({t:t0,type:'stamp'}));
  const tl=o.lupa?T(o.lupa):b.t0+1.5;const stp=o.carimbo?stamp7(world,960,960,o.carimboTxt||'ORIGEM NÃO DETERMINADA',-4,40)(T(o.carimbo)):null;if(o.carimbo)SFX.push({t:T(o.carimbo),type:'stamp'});
  const h1=hud(o.rotulo||'NOVEMBRO DE 2026 · AS FOTOS',70,60);SFX.push({t:b.t0+0.6,type:'whoosh'});
  ITEMS.push(t=>{if(!film(t))return;frs.forEach((g,i)=>g.setAttribute('opacity',P(t,b.t0+0.5+i*0.25,b.t0+0.8+i*0.25)));const kl=P(t,tl,tl+0.5);lens.setAttribute('opacity',kl);
    const ph=(t-tl)*0.35;lens.setAttribute('transform',`translate(${840+Math.cos(ph)*200},${620+Math.sin(ph*1.3)*110})`);qs.forEach(([g,t0])=>g.setAttribute('opacity',P(t,t0,t0+0.3)));if(stp)stp(t);
    const z=eio(P(t,b.t0,b.t1));cam6(c,lerp(960,880,z),lerp(540,580,z),lerp(1,1.15,z));vis(h1,t,b.t0+0.3);});};

// ---------- 8. drone e modelo 3D ----------
ANIMS.drone=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  const top=G(c);terrain7(top,-300,-300,2520,1680,63);boat7(top,960,540,1100,280,-4);
  const grid=G(top);const NX=14,NY=8;const cells=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=260+i*100,y=150+j*100;const ri=j%2?NX-1-i:i;const r=svgEl('rect',{x,y,width:100,height:100,fill:'#7fd1b0',opacity:0,stroke:'#2f6f5a','stroke-width':1.5},grid);cells.push([j*NX+ri,r,x+50,y+50]);}
  cells.sort((a,b2)=>a[0]-b2[0]);
  const dr=G(c);[[-40,-40],[40,-40],[-40,40],[40,40]].forEach(([x,y])=>{svgEl('line',{x1:0,y1:0,x2:x,y2:y,stroke:DARK,'stroke-width':8},dr);svgEl('circle',{cx:x,cy:y,r:26,fill:'#cfd8d6',opacity:.45,stroke:DARK,'stroke-width':2},dr);});svgEl('rect',{x:-22,y:-16,width:44,height:32,rx:6,fill:'#e9e6dc',stroke:DARK,'stroke-width':3},dr);svgEl('circle',{cx:0,cy:0,r:7,fill:RED},dr);
  const shadow=svgEl('ellipse',{rx:50,ry:34,fill:'#000',opacity:.2},c);
  const mesh=G(world,{opacity:0});svgEl('rect',{x:0,y:0,width:1920,height:1080,fill:'#0f1416'},mesh);const mlines=[];const NN=34;
  const hgt=(u,v)=>{const x=(u-.5)*2,y=(v-.5)*2;const bx=x/0.85,by=y/0.38;const r=Math.sqrt(bx*bx+by*by);return 70*Math.max(0,1-r*r)*(r>0.75?1.4:1)+12*Math.sin(u*9)*Math.cos(v*7);};
  for(let j=0;j<=NN;j++){mlines.push([svgEl('path',{d:'',stroke:'#7fd1b0','stroke-width':1.6,fill:'none',opacity:.85},mesh),'u',j/NN]);mlines.push([svgEl('path',{d:'',stroke:'#7fd1b0','stroke-width':1.6,fill:'none',opacity:.85},mesh),'v',j/NN]);}
  const tag=tx6(mesh,o.malhaTxt||'MODELO 3D · PRELIMINAR',960,1000,26,'#7fd1b0');
  const tm=o.malha?T(o.malha):b.t0+(b.t1-b.t0)*0.55;const h1=hud(o.rotulo||'MAPEAMENTO · DRONES E GPS',70,60);SFX.push({t:b.t0+0.4,type:'rumble',d:Math.min(4,tm-b.t0)});SFX.push({t:tm,type:'whoosh'});
  ITEMS.push(t=>{if(!film(t))return;const k=clamp((t-b.t0-0.3)/Math.max(1,tm-b.t0-0.6));const n=Math.floor(k*cells.length);cells.forEach(([_,r],i)=>r.setAttribute('opacity',i<n?0.22:0));
    const cur=cells[Math.min(cells.length-1,n)];dr.setAttribute('transform',`translate(${cur[2]},${cur[3]-40+Math.sin(t*6)*4}) rotate(${Math.sin(t*2)*6})`);shadow.setAttribute('cx',cur[2]+60);shadow.setAttribute('cy',cur[3]+70);
    const km=P(t,tm,tm+0.8);mesh.setAttribute('opacity',km);if(km>0){const rot=(t-tm)*0.25+0.3;const pr=(u,v)=>{const x=(u-.5)*1300,y=(v-.5)*700,z=hgt(u,v)*P(t,tm,tm+2);const xr=x*Math.cos(rot)-y*Math.sin(rot),yr=x*Math.sin(rot)+y*Math.cos(rot);return [960+xr,560+yr*0.45-z*2.2];};
      mlines.forEach(([e,ax,w])=>{let d='';for(let s=0;s<=NN;s++){const [X,Y]=ax=='u'?pr(w,s/NN):pr(s/NN,w);d+=(s?'L':'M')+X.toFixed(1)+' '+Y.toFixed(1)+' ';}e.setAttribute('d',d);});}
    cam6(c,960,540,lerp(1,1.08,P(t,b.t0,tm)));vis(h1,t,b.t0+0.3);});};

// ---------- 9. a explicação geológica ----------
ANIMS.geologia=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:grad6(c,[[0,'#8fb0b6'],[1,'#d9d0b0']])},c);
  const cols=['#a8875a','#c9a86a','#8f7347','#b89a66','#7d6440','#d4bc8a','#9a7f53'];const surfY=x=>{const u=(x-960)/700;return 300+(u*u<1?0:0);};
  const strata=cols.map((col,i)=>{const yo=380+i*95;const d=`M-100 ${yo-260} C 300 ${yo-200}, 600 ${yo+180}, 960 ${yo+200} C 1320 ${yo+180}, 1620 ${yo-200}, 2020 ${yo-260} L2020 ${yo-165} C 1620 ${yo-105}, 1320 ${yo+275}, 960 ${yo+295} C 600 ${yo+275}, 300 ${yo-105}, -100 ${yo-165}Z`;return svgEl('path',{d,fill:col,stroke:'#5a432b','stroke-width':2},c);});
  const er=svgEl('rect',{x:-100,y:-100,width:2120,height:0,fill:'#a9c2c4'},c);const erEdge=svgEl('path',{d:'',fill:'#a9c2c4'},c);
  const boatP=G(c,{opacity:0});svgEl('path',{d:'M560 520 C 700 470, 1220 470, 1360 520',stroke:RED,'stroke-width':6,fill:'none','stroke-dasharray':'14 8'},boatP);tx6(boatP,'O "CASCO"',960,450,30,RED);
  const arrows=[...Array(6)].map((_,i)=>{const g=G(c,{opacity:0});svgEl('path',{d:'M0 0 L0 60 M-14 44 L0 62 L14 44',stroke:'#3f6b7a','stroke-width':6,fill:'none'},g);return g;});
  const mud=[...Array(12)].map((_,i)=>svgEl('circle',{r:12+hash(i)*10,fill:'#6f5432',opacity:0},c));
  const l1=G(c,{opacity:0});tx6(l1,'DOBRA DE ROCHA (SINCLINAL)',960,1020,30,ink);const l2=G(c,{opacity:0});tx6(l2,'EROSÃO',300,200,30,'#3f6b7a');const l3=G(c,{opacity:0});tx6(l3,'ESCORREGAMENTOS DE LAMA',1400,300,26,'#6f5432');
  const td=o.dobra?T(o.dobra):b.t0+0.8,te=o.erosao?T(o.erosao):td+1.5,tl=o.lama?T(o.lama):te+1.5;const h1=hud(o.rotulo||'A EXPLICAÇÃO DOS GEÓLOGOS',70,60);SFX.push({t:te,type:'rumble',d:2.5});SFX.push({t:tl,type:'land'});
  ITEMS.push(t=>{if(!film(t))return;const ke=eio(P(t,te,te+2.5));const lvl=lerp(-100,500,ke);let d=`M-100 -100 L2020 -100 L2020 ${lvl}`;for(let x=2020;x>=-100;x-=40){const u=(x-960)/460;d+=` L${x} ${Math.max(lvl+(u*u<1?-(1-u*u)*Math.min(80,ke*120):0), -100)}`;}erEdge.setAttribute('d',d+'Z');
    arrows.forEach((g,i)=>{const ph=((t*0.8)+i/6)%1;g.setAttribute('opacity',ke>0&&ke<1?1-ph:0);g.setAttribute('transform',`translate(${200+i*300},${lvl-140+ph*100})`);});
    boatP.setAttribute('opacity',P(t,te+2.4,te+3));l1.setAttribute('opacity',P(t,td,td+0.4));l2.setAttribute('opacity',P(t,te,te+0.4));l3.setAttribute('opacity',P(t,tl,tl+0.4));
    mud.forEach((m,i)=>{const ph=((t-tl)*0.4+i/12)%1;const on=t>tl;const side=i%2?1:-1;m.setAttribute('cx',960+side*(700-ph*420));m.setAttribute('cy',lerp(380,560,ph)+hash(i)*20);m.setAttribute('opacity',on?0.85*(1-ph*0.6):0);});
    const z=eio(P(t,b.t0,b.t1));cam6(c,960,lerp(540,520,z),lerp(1,1.1,z));vis(h1,t,b.t0+0.3);});};

// ---------- 10. laboratório e o inverno ----------
ANIMS.laboratorio=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#d9d2c2'},c);svgEl('rect',{x:-100,y:760,width:2120,height:420,fill:'#7d776b'},c);svgEl('rect',{x:-100,y:740,width:2120,height:30,fill:'#5d5a52'},c);
  const win=G(c);svgEl('rect',{x:1280,y:120,width:520,height:420,fill:'#9fb8bd',stroke:ink,'stroke-width':8},win);const snowG=G(win);const hill=svgEl('path',{d:'M1284 460 C 1400 420, 1500 400, 1560 410 C 1650 420, 1720 440, 1796 470 L1796 536 L1284 536Z',fill:'#b89a66'},win);
  const snowCap=svgEl('path',{d:'M1284 460 C 1400 420, 1500 400, 1560 410 C 1650 420, 1720 440, 1796 470 L1796 486 C 1720 456, 1650 436, 1560 426 C 1500 416, 1400 436, 1284 476Z',fill:SNOW,opacity:0},win);svgEl('line',{x1:1540,y1:120,x2:1540,y2:540,stroke:ink,'stroke-width':6},win);svgEl('line',{x1:1280,y1:330,x2:1800,y2:330,stroke:ink,'stroke-width':6},win);
  const flakes=[...Array(60)].map(()=>svgEl('circle',{r:3,fill:'#fff',opacity:0},snowG));
  const rack=G(c);svgEl('rect',{x:140,y:620,width:560,height:30,fill:'#5c6b58',stroke:ink,'stroke-width':3},rack);const vials=[...Array(7)].map((_,i)=>{const g=G(rack);const x=180+i*74;svgEl('rect',{x,y:430,width:44,height:200,rx:20,fill:'#eef3f3',opacity:.6,stroke:ink,'stroke-width':3},g);const lq=svgEl('rect',{x:x+5,y:560,width:34,height:66,rx:14,fill:i%2?'#3a2a18':'#5a432b'},g);svgEl('rect',{x:x-4,y:420,width:52,height:20,fill:RED},g);tx6(g,'A'+(i+1),x+22,700,16,ink);return lq;});
  const mach=G(c);svgEl('rect',{x:780,y:330,width:420,height:420,rx:12,fill:'#cfd8d6',stroke:ink,'stroke-width':4},mach);svgEl('rect',{x:810,y:360,width:360,height:200,fill:'#0f1416'},mach);tx6(mach,'ANÁLISE',990,400,24,'#7fd1b0');const bar=svgEl('rect',{x:840,y:480,width:0,height:26,fill:'#7fd1b0'},mach);svgEl('rect',{x:840,y:480,width:300,height:26,fill:'none',stroke:'#7fd1b0','stroke-width':2},mach);const pct=tx6(mach,'0%',990,450,30,'#7fd1b0');
  const lights=[...Array(5)].map((_,i)=>svgEl('circle',{cx:840+i*50,cy:620,r:10,fill:'#3a3a3a'},mach));tx6(mach,'MADEIRA? · IDADE? · ORIGEM?',990,700,18,ink);
  const cal=G(world,{opacity:0});svgEl('rect',{x:-150,y:-120,width:300,height:250,fill:'#efe6cc',stroke:ink,'stroke-width':4},cal);svgEl('rect',{x:-150,y:-120,width:300,height:70,fill:RED},cal);const yr=tx6(cal,'2026',0,-68,44,'#efe6cc','middle','Libre Baskerville');tx6(cal,'RELATÓRIO',0,40,30,ink);tx6(cal,'COMPLETO',0,80,30,ink);
  const ty=o.ano?T(o.ano):b.t0+(b.t1-b.t0)*0.5,tn=o.neve?T(o.neve):b.t0+0.6;const h1=hud(o.rotulo||'AS ANÁLISES DE LABORATÓRIO',70,60);SFX.push({t:ty,type:'stamp'});
  ITEMS.push(t=>{if(!film(t))return;const k=P(t,b.t0+0.4,b.t1);const p=Math.min(0.92,k*1.3);bar.setAttribute('width',300*p);pct.textContent=Math.round(p*100)+'%';
    lights.forEach((l,i)=>l.setAttribute('fill',Math.floor(t*3+i)%5==0?'#7fd1b0':'#3a3a3a'));vials.forEach((v,i)=>v.setAttribute('y',560+Math.sin(t*2+i)*3));
    const kn=P(t,tn,tn+0.6);flakes.forEach((f,i)=>{const ph=((t*0.18)+hash(i))%1;f.setAttribute('cx',1290+hash(i*3)*500+Math.sin(t+i)*10);f.setAttribute('cy',125+ph*410);f.setAttribute('opacity',kn*0.9);});snowCap.setAttribute('opacity',P(t,tn,tn+3));
    cal.setAttribute('opacity',P(t,ty-0.4,ty));cal.setAttribute('transform',`translate(1540,820) rotate(${-4+2*Math.sin(t)})`);yr.textContent=t>=ty?'2027':'2026';
    const z=eio(P(t,b.t0,b.t1));cam6(c,lerp(940,1000,z),lerp(520,560,z),lerp(1,1.08,z));vis(h1,t,b.t0+0.3);});};
