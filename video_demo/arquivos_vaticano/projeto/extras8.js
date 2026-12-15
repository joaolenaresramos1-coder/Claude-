// ===== Animações 2D detalhadas: Arquivos do Vaticano =====
const PARCH='#e6d3a3',PARCH2='#cdb57e',WAX='#9e1f16',LEAD='#8c8f8f',CONC='#8a8780';
function lines8(par,x,y,w,n,gap=26,col='#6b5432',seed=1){for(let i=0;i<n;i++){let xx=x;const ww=w*(0.75+hash(seed+i)*0.25);while(xx<x+ww){const lw=20+hash(seed+i*7+xx)*60;svgEl('line',{x1:xx,y1:y+i*gap,x2:Math.min(x+ww,xx+lw),y2:y+i*gap,stroke:col,'stroke-width':4,'stroke-linecap':'round',opacity:.75},par);xx+=lw+12;}}}
function box8(par,x,y,w,h,seed){const g=G(par);const c=['#7a5a3a','#8c6a44','#5f4a33','#9b7b52','#6e5238'][Math.floor(hash(seed)*5)];svgEl('rect',{x,y,width:w,height:h,fill:c,stroke:'#2a1f14','stroke-width':1.5},g);svgEl('rect',{x:x+w*0.2,y:y+h*0.2,width:w*0.6,height:h*0.22,fill:'#e9dcb8',opacity:.9},g);return g;}
function seal8(par,x,y,r,col=WAX){const g=G(par,{transform:`translate(${x},${y})`});svgEl('path',{d:blob7(0,0,r,r,x+y,.08,20),fill:col,stroke:'#4a0d08','stroke-width':2},g);svgEl('circle',{r:r*0.62,fill:'none',stroke:'#c9443a','stroke-width':2,opacity:.8},g);svgEl('path',{d:`M${-r*0.3} ${-r*0.1} l${r*0.3} ${-r*0.25} l${r*0.3} ${r*0.25} l0 ${r*0.35} l${-r*0.6} 0Z`,fill:'#c9443a',opacity:.6},g);return g;}

// ---------- 1. o depósito subterrâneo ----------
ANIMS.bunker=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-300,y:-300,width:2520,height:620,fill:grad6(c,[[0,'#9bb4b8'],[1,'#e3dcc4']])},c);
  const GY=320;svgEl('rect',{x:-300,y:GY-300,width:520,height:300,fill:'#d9c9a4',stroke:ink,'stroke-width':3},c);svgEl('rect',{x:1700,y:GY-300,width:520,height:300,fill:'#d9c9a4',stroke:ink,'stroke-width':3},c);
  for(let i=0;i<5;i++){svgEl('rect',{x:-260+i*90,y:GY-250,width:46,height:80,rx:22,fill:'#5d6b6e'},c);svgEl('rect',{x:1740+i*90,y:GY-250,width:46,height:80,rx:22,fill:'#5d6b6e'},c);}
  const pg=G(c,{transform:`translate(140,${GY-60})`});svgEl('path',{d:'M-90 60 L90 60 L70 -20 L-70 -20Z',fill:'#a39d8f',stroke:ink,'stroke-width':3},pg);svgEl('ellipse',{cx:0,cy:-90,rx:48,ry:76,fill:'#4f5a3a',stroke:ink,'stroke-width':3},pg);for(let r=0;r<8;r++)for(let q=-3;q<=3;q++)svgEl('path',{d:`M${q*12-6} ${-150+r*16} q6 8 12 0`,stroke:'#7b8a55','stroke-width':2,fill:'none',opacity:Math.abs(q)<4-Math.abs(r-4)*0.5?1:0},pg);tx6(c,'PÁTIO DA PINHA',140,GY+40,18,ink);
  svgEl('rect',{x:220,y:GY-30,width:1480,height:30,fill:'#c9bd9b'},c);for(let i=0;i<30;i++)svgEl('path',{d:`M${240+i*50} ${GY-6} q 10 -14 20 0`,stroke:'#7b8a55','stroke-width':3,fill:'none'},c);
  svgEl('rect',{x:-300,y:GY,width:2520,height:900,fill:'#a2875a'},c);for(let i=0;i<300;i++)svgEl('circle',{cx:-300+hash(i*3)*2520,cy:GY+20+hash(i*5)*860,r:1.5+hash(i)*3,fill:i%2?'#8a7048':'#c4a774',opacity:.7},c);
  const X0=300,X1=1620,F=[[GY+70,GY+330],[GY+370,GY+630]];svgEl('rect',{x:X0-30,y:F[0][0]-30,width:X1-X0+60,height:F[1][1]-F[0][0]+60,fill:CONC,stroke:ink,'stroke-width':4},c);svgEl('rect',{x:X0-30,y:F[0][0]-30,width:X1-X0+60,height:F[1][1]-F[0][0]+60,fill:hatch6(c,'#6e6b64',18,45,.4)},c);
  const shelves=[];F.forEach(([a,bq],fi)=>{svgEl('rect',{x:X0,y:a,width:X1-X0,height:bq-a,fill:'#2d2a25'},c);const lamp=rgrad6(c,'#ffe2a0');for(let x=X0+80;x<X1;x+=200)svgEl('ellipse',{cx:x,cy:a+20,rx:120,ry:60,fill:lamp,opacity:.35},c);
    for(let x=X0+20,k=0;x<X1-30;x+=34,k++){const g=G(c,{opacity:0});svgEl('rect',{x,y:a+40,width:24,height:bq-a-60,fill:'#6f7478',stroke:'#1d1d1d','stroke-width':1.5},g);for(let s=0;s<6;s++){svgEl('line',{x1:x,y1:a+40+s*(bq-a-60)/6,x2:x+24,y2:a+40+s*(bq-a-60)/6,stroke:'#1d1d1d','stroke-width':1.5},g);for(let q=0;q<3;q++)svgEl('rect',{x:x+2+q*7,y:a+44+s*(bq-a-60)/6,width:6,height:(bq-a-60)/6-8,fill:['#a37f50','#7a5a3a','#c9b088'][Math.floor(hash(x+s*3+q)*3)]},g);}shelves.push([fi*100+k,g,x]);}
    tx6(c,(fi?'2º':'1º')+' ANDAR SUBTERRÂNEO',X0+20,a+28,18,'#efe6cc','start');});
  const walker=G(c);svgEl('circle',{cx:0,cy:-48,r:9,fill:'#efe6cc'},walker);svgEl('rect',{x:-7,y:-38,width:14,height:28,fill:'#efe6cc'},walker);const lgA=svgEl('line',{x1:-3,y1:-10,x2:-6,y2:6,stroke:'#efe6cc','stroke-width':5},walker),lgB=svgEl('line',{x1:3,y1:-10,x2:6,y2:6,stroke:'#efe6cc','stroke-width':5},walker);
  const cnt=tx6(world,'0 KM',960,150,84,'#efe6cc','middle','Libre Baskerville',{stroke:ink,'stroke-width':2});const cl=tx6(world,'DE PRATELEIRAS',960,194,24,'#efe6cc');cnt.style.opacity=0;cl.style.opacity=0;
  const tk=o.km?T(o.km):b.t0+2;const h1=hud(o.rotulo||'ARQUIVO DO VATICANO · CORTE',70,60);SFX.push({t:b.t0+0.4,type:'rumble',d:2});SFX.push({t:tk,type:'scribble',d:2});
  ITEMS.push(t=>{if(!film(t))return;const ks=P(t,b.t0+1,tk+1.8);shelves.forEach(([n,g,x],i)=>g.setAttribute('opacity',(x-X0)/(X1-X0)<ks*1.02?1:0));
    const kc=eo(P(t,tk,tk+2));cnt.textContent=Math.round(kc*(o.valor||85))+' KM';cnt.style.opacity=P(t,tk-0.3,tk);cl.style.opacity=P(t,tk-0.3,tk);
    const wx=X0+60+((t*70)%(X1-X0-120));walker.setAttribute('transform',`translate(${wx},${F[1][1]-14})`);const sw=Math.sin(t*9)*5;lgA.setAttribute('x2',-6+sw);lgB.setAttribute('x2',6-sw);
    const z=eio(P(t,b.t0+0.3,b.t0+2.6));cam6(c,960,lerp(260,560,z),lerp(1.25,1,z));vis(h1,t,b.t0+0.3);});};

// ---------- 2. corredor de estantes ----------
ANIMS.estantes=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#1d1a16'},c);const VX=960,VY=520;
  svgEl('path',{d:`M-100 1180 L${VX-40} ${VY+30} L${VX+40} ${VY+30} L2020 1180Z`,fill:'#3d3830'},c);svgEl('path',{d:`M-100 -100 L${VX-40} ${VY-30} L${VX+40} ${VY-30} L2020 -100Z`,fill:'#2a2722'},c);
  for(let i=0;i<9;i++){const x=-100+i*265;svgEl('line',{x1:x,y1:1180,x2:VX+(x-VX)*0.04,y2:VY+30,stroke:'#4c463c','stroke-width':2},c);}
  const N=16;const slices=[...Array(N)].map((_,i)=>{const g=G(c);[-1,1].forEach(sd=>{const x0=sd<0?-1200:1000,w=200;svgEl('rect',{x:x0,y:-700,width:w,height:1400,fill:'#5d5a52',stroke:'#111','stroke-width':6},g);
      for(let s=0;s<8;s++){const y=-680+s*172;svgEl('rect',{x:x0+8,y:y+150,width:w-16,height:14,fill:'#3a3833'},g);let xx=x0+12;let q=0;while(xx<x0+w-30){const bw=24+hash(i*37+s*11+q+sd)*26;box8(g,xx,y+20,bw-4,128,i*91+s*7+q*3+sd);xx+=bw;q++;}
        if(hash(i*5+s+sd)>0.7)svgEl('rect',{x:x0+30,y:y+60,width:70,height:30,fill:'#efe6cc'},g);}});
    const lamp=G(g);svgEl('ellipse',{cx:0,cy:-640,rx:300,ry:110,fill:rgrad6(g,'#ffe2a0'),opacity:.45},lamp);svgEl('rect',{x:-60,y:-690,width:120,height:20,fill:'#d8d1bb'},lamp);return g;});
  const fog=svgEl('ellipse',{cx:VX,cy:VY,rx:240,ry:150,fill:rgrad6(c,'#000'),opacity:.9},c);
  const leg=o.legenda?G(world):null;if(leg){const lw=o.legenda.length*17+90;svgEl('rect',{x:960-lw/2,y:930,width:lw,height:70,fill:'#efe6cc',stroke:ink,'stroke-width':3},leg);tx6(leg,o.legenda,960,976,26,ink);}
  const h1=hud(o.rotulo||'AS ESTANTES',70,60);const vel=o.vel||0.06;SFX.push({t:b.t0+0.2,type:'rumble',d:Math.min(5,b.t1-b.t0)});
  ITEMS.push(t=>{if(!film(t))return;const arr=slices.map((g,i)=>{const u=((i/N)+(t-b.t0)*vel)%1;return [u,g];}).sort((a,b2)=>a[0]-b2[0]);
    arr.forEach(([u,g])=>{const k=0.04+0.96*Math.pow(u,3);g.setAttribute('transform',`translate(${VX},${VY}) scale(${k})`);g.setAttribute('opacity',u>0.97?Math.max(0,(1-u)/0.03):Math.min(1,u*3));c.appendChild(g);});
    c.appendChild(fog);vis(h1,t,b.t0+0.3);});};

// ---------- 3. o pergaminho dos selos ----------
ANIMS.selos=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#3f4a46'},c);svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:hatch6(c,'#35403c',26,90,.5)},c);
  const PX=380,PY=60,PW=1160,PH=430;svgEl('rect',{x:PX+10,y:PY+12,width:PW,height:PH,fill:'#000',opacity:.3},c);svgEl('path',{d:`M${PX} ${PY} L${PX+PW} ${PY} L${PX+PW-6} ${PY+PH} L${PX+4} ${PY+PH}Z`,fill:PARCH,stroke:'#8c7448','stroke-width':3},c);
  svgEl('rect',{x:PX,y:PY+PH-50,width:PW,height:50,fill:PARCH2,stroke:'#8c7448','stroke-width':2},c);
  const L=G(c,{opacity:0});tx6(L,'Sanctissimo in Christo Patri ac Domino Nostro Clementi',PX+PW/2,PY+60,24,'#5a3a1d','middle','Libre Baskerville',{'font-style':'italic','letter-spacing':1});lines8(L,PX+50,PY+110,PW-100,9,30,'#6b5432',3);
  const N=o.n||81;const seals=[];const rows=3;const per=Math.ceil(N/rows);for(let i=0;i<N;i++){const r=Math.floor(i/per),q=i%per;const x=PX+30+q*(PW-60)/(per-1),len=80+r*95+hash(i)*20;
    const g=G(c,{opacity:0});const rib=svgEl('path',{d:`M${x} ${PY+PH-10} L${x} ${PY+PH+len}`,stroke:['#c9a400','#3f6b2a','#e9e3cf','#a3221a'][i%4],'stroke-width':4},g);const sg=G(g);seal8(sg,x,PY+PH+len+20,22+hash(i*3)*6,hash(i*7)>0.85?'#2f4f2a':WAX);seals.push([g,x,len]);}
  const cnt=tx6(world,'0',1700,900,90,'#efe6cc','middle','Libre Baskerville',{stroke:ink,'stroke-width':2});const cl=tx6(world,'SELOS DE CERA',1700,950,22,'#efe6cc');
  const ts=o.selos?T(o.selos):b.t0+1;const st=o.recusa?stamp7(world,960,300,o.recusaTxt||'O PAPA NÃO ACEITOU',-8,48)(T(o.recusa)):null;if(o.recusa)SFX.push({t:T(o.recusa),type:'stamp'});SFX.push({t:ts,type:'type',n:30,cps:14});
  const h1=hud(o.rotulo||'1530 · O PEDIDO AO PAPA',70,60);
  ITEMS.push(t=>{if(!film(t))return;L.setAttribute('opacity',P(t,b.t0+0.3,b.t0+1));const k=P(t,ts,ts+2.4);const n=Math.floor(k*N);
    seals.forEach(([g,x,len],i)=>{g.setAttribute('opacity',i<n?1:0);const a=Math.sin(t*1.6+i*0.7)*2.5;g.setAttribute('transform',`rotate(${a} ${x} ${PY+PH})`);});cnt.textContent=k>=1?(o.final||'+80'):String(n);
    if(st)st(t);const z=eio(P(t,b.t0,b.t1));cam6(c,lerp(960,960,z),lerp(470,560,z),lerp(1.12,1,z));vis(h1,t,b.t0+0.3);});};

// ---------- 4. a bula e o selo de chumbo ----------
ANIMS.bula=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#5b3b2a'},c);for(let i=0;i<30;i++)svgEl('path',{d:`M-100 ${i*40} C 600 ${i*40+hash(i)*20}, 1300 ${i*40-10}, 2020 ${i*40+5}`,stroke:'#4a2f20','stroke-width':3,fill:'none'},c);
  const PX=420,PY=80,PW=1080,PH=720;svgEl('rect',{x:PX+12,y:PY+14,width:PW,height:PH,fill:'#000',opacity:.35},c);svgEl('rect',{x:PX,y:PY,width:PW,height:PH,fill:PARCH,stroke:'#8c7448','stroke-width':3},c);
  const head=G(c,{opacity:0});tx6(head,o.titulo||'DECET ROMANUM PONTIFICEM',PX+PW/2,PY+90,40,'#5a1d10','middle','Libre Baskerville');
  const body=G(c);lines8(body,PX+60,PY+160,PW-120,14,34,'#6b5432',9);const mask=svgEl('rect',{x:PX+40,y:PY+140,width:PW-80,height:PH-200,fill:PARCH},c);
  svgEl('rect',{x:PX+40,y:PY+PH-60,width:PW-80,height:46,fill:PARCH2},c);
  const sealG=G(c);svgEl('path',{d:`M${PX+PW/2-30} ${PY+PH-30} C ${PX+PW/2-40} ${PY+PH+60}, ${PX+PW/2+40} ${PY+PH+60}, ${PX+PW/2+30} ${PY+PH-30}`,stroke:'#c9a400','stroke-width':6,fill:'none'},sealG);
  const bull=G(sealG,{transform:`translate(${PX+PW/2},${PY+PH+130})`});svgEl('circle',{r:78,fill:LEAD,stroke:'#4f5252','stroke-width':4},bull);svgEl('circle',{r:66,fill:'none',stroke:'#5f6262','stroke-width':3,'stroke-dasharray':'3 5'},bull);tx6(bull,o.selo||'LEO',0,-6,30,'#3d4040','middle','Libre Baskerville');tx6(bull,o.selo2||'PP X',0,30,26,'#3d4040','middle','Libre Baskerville');
  const ty=o.ano?G(world,{opacity:0}):null;if(ty){svgEl('rect',{x:1560,y:120,width:260,height:100,fill:'#efe6cc',stroke:ink,'stroke-width':3},ty);tx6(ty,o.ano,1690,190,52,RED,'middle','Libre Baskerville');}
  const tw=o.escrita?T(o.escrita):b.t0+0.6;const st=o.carimbo?stamp7(world,960,470,o.carimboTxt||'EXCOMUNGADO',-10,60)(T(o.carimbo)):null;if(o.carimbo)SFX.push({t:T(o.carimbo),type:'stamp'});SFX.push({t:tw,type:'scribble',d:2.2});
  const h1=hud(o.rotulo||'A BULA',70,60);
  ITEMS.push(t=>{if(!film(t))return;head.setAttribute('opacity',P(t,b.t0+0.3,b.t0+0.9));const k=P(t,tw,tw+2.6);mask.setAttribute('y',PY+140+k*(PH-200));mask.setAttribute('height',(PH-200)*(1-k));
    if(ty)ty.setAttribute('opacity',P(t,b.t0+0.6,b.t0+1));bull.setAttribute('transform',`translate(${PX+PW/2+Math.sin(t*1.3)*6},${PY+PH+130}) rotate(${Math.sin(t*1.3)*4})`);if(st)st(t);
    const z=eio(P(t,b.t0,b.t1));cam6(c,960,lerp(540,600,z),lerp(1,1.06,z));vis(h1,t,b.t0+0.3);});};

// ---------- 5. o catálogo e o documento perdido ----------
ANIMS.catalogo=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#2d2a25'},c);
  const C=16,R=9,W=108,H=96,X0=96,Y0=120;const cells=[];for(let r=0;r<R;r++)for(let q=0;q<C;q++){const x=X0+q*W,y=Y0+r*H;const g=G(c);svgEl('rect',{x,y,width:W-8,height:H-8,fill:'#7a5a3a',stroke:'#2a1f14','stroke-width':2},g);svgEl('rect',{x:x+22,y:y+14,width:W-52,height:26,fill:'#e9dcb8'},g);
    tx6(g,String(1100+Math.floor(hash(r*C+q)*800)),x+W/2-4,y+33,14,ink);svgEl('circle',{cx:x+W/2-4,cy:y+66,r:7,fill:'#c9a400',stroke:ink,'stroke-width':1.5},g);cells.push([x,y,g]);}
  const tgt=cells[o.alvo||(5*C+11)];const glow=svgEl('rect',{x:tgt[0]-10,y:tgt[1]-10,width:W+12,height:H+12,fill:'none',stroke:GOLD,'stroke-width':6,opacity:0},c);
  const scan=G(c);svgEl('circle',{r:80,fill:'#ffe2a0',opacity:.18},scan);svgEl('circle',{r:80,fill:'none',stroke:'#ffe2a0','stroke-width':3},scan);
  const doc=G(c,{opacity:0});svgEl('rect',{x:-200,y:-130,width:400,height:260,fill:PARCH,stroke:'#8c7448','stroke-width':3},doc);tx6(doc,o.docTxt||'CHINON · 1308',0,-70,30,'#5a1d10','middle','Libre Baskerville');lines8(doc,-160,-20,320,4,30,'#6b5432',5);seal8(doc,140,110,26);
  const tag=G(world,{opacity:0});svgEl('rect',{x:600,y:950,width:720,height:70,fill:'#efe6cc',stroke:ink,'stroke-width':3},tag);tx6(tag,o.tagTxt||'CATALOGADO NO LUGAR ERRADO',960,996,28,RED);
  const ta=o.achado?T(o.achado):b.t0+(b.t1-b.t0)*0.4;const h1=hud(o.rotulo||'2001 · NO MEIO DO ACERVO',70,60);SFX.push({t:ta,type:'stamp'});SFX.push({t:b.t0+0.5,type:'scribble',d:Math.max(1,ta-b.t0-0.5)});
  ITEMS.push(t=>{if(!film(t))return;const k=P(t,b.t0+0.3,ta);const path=[[300,300],[1500,260],[1200,800],[400,700],[tgt[0]+W/2,tgt[1]+H/2]];const seg=Math.min(path.length-2,Math.floor(k*(path.length-1)));const f=eio(k*(path.length-1)-seg);
    const sx=lerp(path[seg][0],path[seg+1][0],f),sy=lerp(path[seg][1],path[seg+1][1],f);scan.setAttribute('transform',`translate(${sx},${sy})`);scan.setAttribute('opacity',1-P(t,ta+0.6,ta+1));
    glow.setAttribute('opacity',P(t,ta-0.2,ta)*(0.6+0.4*Math.sin(t*6)));const kd=eo(P(t,ta+0.5,ta+1.3));doc.setAttribute('opacity',kd);doc.setAttribute('transform',`translate(${lerp(tgt[0]+W/2,960,kd)},${lerp(tgt[1]+H/2,520,kd)}) scale(${lerp(0.2,1.6,kd)}) rotate(${lerp(0,-3,kd)})`);
    tag.setAttribute('opacity',P(t,ta+1.3,ta+1.7));const z=eio(P(t,b.t0,ta));cam6(c,lerp(960,tgt[0]+W/2,z*0.3),lerp(560,tgt[1]+H/2,z*0.3),lerp(1,1.15,z));vis(h1,t,b.t0+0.3);});};

// ---------- 6. cartas do mundo inteiro ----------
ANIMS.cartas=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  const pj=(lo,la)=>[(lo+180)/360*1800+60,(80-la)/140*1000+40];svgEl('rect',{x:-200,y:-200,width:2320,height:1480,fill:'#6d8f8a'},c);
  for(let lo=-180;lo<=180;lo+=30){const [x]=pj(lo,0);svgEl('line',{x1:x,y1:-200,x2:x,y2:1280,stroke:'#86a39e','stroke-width':1.5},c);}for(let la=-60;la<=80;la+=20){const [,y]=pj(0,la);svgEl('line',{x1:-200,y1:y,x2:2120,y2:y,stroke:'#86a39e','stroke-width':1.5},c);}
  const CONT=[[[-168,66],[-140,70],[-95,72],[-75,62],[-60,50],[-80,30],[-97,18],[-85,10],[-105,22],[-118,33],[-125,48],[-140,60]],[[-80,10],[-60,8],[-35,-6],[-40,-22],[-58,-38],[-70,-55],[-75,-40],[-70,-18],[-82,-4]],[[-10,36],[0,43],[-5,48],[5,53],[10,58],[20,70],[40,68],[45,50],[30,45],[25,36],[15,38],[10,44],[3,42]],[[-17,15],[-5,36],[10,37],[32,31],[43,12],[51,11],[40,-15],[30,-34],[18,-35],[12,-15],[9,4],[-8,5]],[[45,50],[40,68],[70,73],[110,77],[140,72],[170,66],[160,58],[140,52],[130,42],[122,30],[110,20],[105,10],[95,15],[80,8],[72,20],[58,25],[48,28],[35,32],[30,45]],[[114,-22],[130,-12],[143,-11],[153,-27],[145,-38],[132,-32],[115,-34]]];
  CONT.forEach(p=>svgEl('path',{d:'M'+p.map(q=>pj(...q).join(' ')).join(' L')+'Z',fill:'#cbb98f',stroke:ink,'stroke-width':2.5,'stroke-linejoin':'round'},c));
  const RM=pj(12.45,41.9);svgEl('circle',{cx:RM[0],cy:RM[1],r:12,fill:RED,stroke:'#efe6cc','stroke-width':3},c);tx6(c,'ROMA',RM[0]+10,RM[1]-22,22,RED);
  const items=(o.cartas||[]).map(([lab,lo,la,ph,cor],i)=>{const A=pj(lo,la);const t0=T(ph);const mx=(A[0]+RM[0])/2,my=Math.min(A[1],RM[1])-160;const d=`M${A[0]} ${A[1]} Q ${mx} ${my} ${RM[0]} ${RM[1]}`;
    const pth=svgEl('path',{d,stroke:cor||GOLD,'stroke-width':4,'stroke-dasharray':'12 8',fill:'none'},c);const Lp=pth.getTotalLength();svgEl('circle',{cx:A[0],cy:A[1],r:9,fill:ink},c);
    const env=G(c);svgEl('rect',{x:-26,y:-18,width:52,height:36,fill:cor||PARCH,stroke:ink,'stroke-width':2.5},env);svgEl('path',{d:'M-26 -18 L0 4 L26 -18',stroke:ink,'stroke-width':2,fill:'none'},env);
    const lb=G(c,{opacity:0});svgEl('rect',{x:A[0]-150,y:A[1]+20,width:300,height:44,fill:'#efe6cc',stroke:ink,'stroke-width':2},lb);tx6(lb,lab,A[0],A[1]+50,20,ink);SFX.push({t:t0,type:'whoosh'});
    return t=>{const k=eio(P(t,t0+0.2,t0+2.4));pth.setAttribute('stroke-dasharray',`${k*Lp} ${Lp}`);pth.style.opacity=k>0?1:0;const p=pth.getPointAtLength(k*Lp);env.setAttribute('transform',`translate(${p.x},${p.y-10}) rotate(${Math.sin(t*4+i)*8})`);env.style.opacity=k>0&&k<1?1:0;lb.setAttribute('opacity',P(t,t0,t0+0.4));};});
  const h1=hud(o.rotulo||'CARTAS AO PAPA',70,60);
  ITEMS.push(t=>{if(!film(t))return;items.forEach(f=>f(t));const z=eio(P(t,b.t0,b.t1));cam6(c,lerp(1000,1100,z),lerp(460,440,z),lerp(1,1.08,z));vis(h1,t,b.t0+0.3);});};

// ---------- 7. a regra do tempo: pontificados ----------
ANIMS.pontificados=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#2d2a25'},c);svgEl('rect',{x:-100,y:760,width:2120,height:40,fill:'#5d5a52'},c);
  const PP=[['LEÃO XIII',1878,1903],['PIO X',1903,1914],['BENTO XV',1914,1922],['PIO XI',1922,1939],['PIO XII',1939,1958],['JOÃO XXIII',1958,1963],['PAULO VI',1963,1978],['JOÃO PAULO II',1978,2005],['BENTO XVI',2005,2013],['FRANCISCO',2013,2025],['LEÃO XIV',2025,2026.9]];
  const x=y=>110+(y-1878)/(2027-1878)*1660;const wwii=G(c,{opacity:0});svgEl('rect',{x:x(1939),y:250,width:x(1945)-x(1939),height:510,fill:RED,opacity:.25},wwii);tx6(wwii,'2ª GUERRA',(x(1939)+x(1945))/2,236,22,'#ff9b8a');
  const boxes=PP.map(([n,a,bq],i)=>{const g=G(c);const w=x(bq)-x(a)-6;const op=bq<=1939;svgEl('rect',{x:x(a)+3,y:420,width:w,height:340,fill:op?'#8c6a44':'#4a463e',stroke:'#1a1610','stroke-width':3},g);svgEl('rect',{x:x(a)+3+w*0.15,y:450,width:w*0.7,height:40,fill:'#e9dcb8'},g);
    tx6(g,n,x(a)+3+w/2,820+(i%2)*34,18,'#efe6cc');tx6(g,String(a),x(a)+3,880+(i%2?34:0)+30,14,'#bdb7a8','start');
    const lk=G(g,{transform:`translate(${x(a)+3+w/2},600)`});const sh=svgEl('path',{d:'M-14 -10 L-14 -28 A14 14 0 0 1 14 -28 L14 -10',stroke:op?'#7fd1b0':GOLD,'stroke-width':6,fill:'none'},lk);svgEl('rect',{x:-22,y:-12,width:44,height:36,rx:4,fill:op?'#7fd1b0':GOLD,stroke:ink,'stroke-width':2},lk);if(w<40)lk.setAttribute('opacity',0);return [n,g,sh,lk];});
  tx6(c,'ABERTOS',x(1900),360,28,'#7fd1b0');const fec=tx6(c,'FECHADOS',x(1995),360,28,GOLD);
  const ta=o.abre?T(o.abre):b.t1+5,tg=o.guerra?T(o.guerra):b.t0+1.5;const pio=boxes[4];const st=stamp7(world,x(1948),330,o.abreTxt||'ABERTO · 2 MAR 2020',-8,30)(ta+0.3);SFX.push({t:tg,type:'whoosh'});if(o.abre){SFX.push({t:ta,type:'hit'});SFX.push({t:ta+0.3,type:'stamp'});}
  const h1=hud(o.rotulo||'OS ARQUIVOS SÃO ABERTOS POR PONTIFICADO',70,60);
  ITEMS.push(t=>{if(!film(t))return;boxes.forEach(([n,g],i)=>g.setAttribute('opacity',P(t,b.t0+0.2+i*0.12,b.t0+0.5+i*0.12)));wwii.setAttribute('opacity',P(t,tg,tg+0.6));
    const ko=P(t,ta,ta+0.6);pio[2].setAttribute('transform',`translate(0,${-ko*14}) rotate(${-ko*30} -14 -10)`);pio[2].setAttribute('stroke',ko>0?'#7fd1b0':GOLD);st(t);
    const z=eio(P(t,tg,tg+1.5));cam6(c,lerp(960,x(1950),z*0.6),lerp(560,560,z),lerp(1,1.35,z*0.8));vis(h1,t,b.t0+0.3);});};

// ---------- 8. o canal secreto de 1939 ----------
ANIMS.canal=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#3a3f3c'},c);svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:hatch6(c,'#333836',30,0,.5)},c);
  const N=[[360,520,o.a||'PIO XII','VATICANO'],[960,620,o.b||'PHILIPP VON HESSEN','PRÍNCIPE · INTERMEDIÁRIO'],[1560,520,o.c||'HITLER','BERLIM']];
  const nodes=N.map(([x,y,n,s],i)=>{const g=G(c,{opacity:0});svgEl('rect',{x:x-150,y:y-200,width:300,height:330,fill:'#efe6cc',stroke:ink,'stroke-width':4,transform:`rotate(${(i-1)*3} ${x} ${y})`},g);svgEl('rect',{x:x-120,y:y-170,width:240,height:220,fill:'#5d5a52'},g);
    svgEl('circle',{cx:x,cy:y-90,r:46,fill:'#1d1a16'},g);svgEl('path',{d:`M${x-90} ${y+50} C ${x-80} ${y-30}, ${x+80} ${y-30}, ${x+90} ${y+50}Z`,fill:'#1d1a16'},g);tx6(g,n,x,y+90,i==1?19:24,ink);tx6(g,s,x,y+118,16,RED);svgEl('circle',{cx:x,cy:y-205,r:10,fill:RED,stroke:ink,'stroke-width':2},g);return g;});
  const l1=svgEl('path',{d:`M360 315 Q 660 260 960 415`,stroke:RED,'stroke-width':5,'stroke-dasharray':'14 10',fill:'none'},c),l2=svgEl('path',{d:`M960 415 Q 1260 260 1560 315`,stroke:RED,'stroke-width':5,'stroke-dasharray':'14 10',fill:'none'},c);const L1=l1.getTotalLength();
  const env=G(c);svgEl('rect',{x:-24,y:-16,width:48,height:32,fill:PARCH,stroke:ink,'stroke-width':2},env);svgEl('path',{d:'M-24 -16 L0 4 L24 -16',stroke:ink,'stroke-width':2,fill:'none'},env);
  const ttl=G(world,{opacity:0});tx6(ttl,o.titulo||'1939 · CONVERSAS SECRETAS',960,980,36,'#efe6cc','middle','Libre Baskerville');
  const tl=o.linha?T(o.linha):b.t0+1.5;const st=o.carimbo?stamp7(world,960,180,o.carimboTxt||'SECRETO',-6,48)(T(o.carimbo)):null;SFX.push({t:tl,type:'scribble',d:2});if(o.carimbo)SFX.push({t:T(o.carimbo),type:'stamp'});
  const h1=hud(o.rotulo||'O QUE OS ARQUIVOS MOSTRARAM',70,60);
  ITEMS.push(t=>{if(!film(t))return;nodes.forEach((g,i)=>g.setAttribute('opacity',P(t,b.t0+0.3+i*0.4,b.t0+0.7+i*0.4)));const k1=eio(P(t,tl,tl+1.2)),k2=eio(P(t,tl+1.2,tl+2.4));
    l1.setAttribute('stroke-dasharray',`${k1*L1} ${L1}`);l2.setAttribute('stroke-dasharray',`${k2*L1} ${L1}`);l1.style.opacity=k1>0?1:0;l2.style.opacity=k2>0?1:0;
    const ph=((t-tl-2.4)*0.35)%2;let p;if(t<tl+2.4){p=null;}else{p=ph<1?l1.getPointAtLength(ph*L1):l2.getPointAtLength((ph-1)*L1);}env.style.opacity=p?1:0;if(p)env.setAttribute('transform',`translate(${p.x},${p.y})`);
    ttl.setAttribute('opacity',P(t,tl+2.4,tl+2.8));if(st)st(t);const z=eio(P(t,b.t0,b.t1));cam6(c,960,lerp(520,540,z),lerp(1,1.08,z));vis(h1,t,b.t0+0.3);});};

// ---------- 9. a carta de 1942 ----------
ANIMS.carta42=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#5b3b2a'},c);for(let i=0;i<30;i++)svgEl('path',{d:`M-100 ${i*40} C 600 ${i*40+hash(i+3)*20}, 1300 ${i*40-10}, 2020 ${i*40+5}`,stroke:'#4a2f20','stroke-width':3,fill:'none'},c);
  const PX=520,PY=70,PW=880,PH=960;svgEl('rect',{x:PX+14,y:PY+14,width:PW,height:PH,fill:'#000',opacity:.35},c);svgEl('rect',{x:PX,y:PY,width:PW,height:PH,fill:'#f1ead6',stroke:'#a39d8f','stroke-width':2,transform:`rotate(-1.5 960 540)`},c);
  const doc=G(c,{transform:'rotate(-1.5 960 540)'});tx6(doc,o.data||'14 DE DEZEMBRO DE 1942',PX+PW-60,PY+80,24,'#2a2a2a','end','Courier Prime');tx6(doc,o.para||'AO SECRETÁRIO DO PAPA',PX+60,PY+150,24,'#2a2a2a','start','Courier Prime');
  const rows=[];for(let i=0;i<20;i++){const y=PY+220+i*34;const w=(PW-140)*(0.7+hash(i*3)*0.3);const r=svgEl('rect',{x:PX+60,y:y-14,width:w,height:12,fill:'#3a3a3a',opacity:.55},doc);rows.push([r,y,w]);}
  const hl=[7,8,9].map(i=>svgEl('rect',{x:PX+54,y:rows[i][1]-22,width:0,height:28,fill:GOLD,opacity:.45},doc));const und=[7,8,9].map(i=>svgEl('line',{x1:PX+60,y1:rows[i][1]+4,x2:PX+60,y2:rows[i][1]+4,stroke:RED,'stroke-width':4},doc));
  const note=G(world,{opacity:0});svgEl('rect',{x:1440,y:360,width:420,height:170,fill:'#efe6cc',stroke:ink,'stroke-width':3,transform:'rotate(3 1650 445)'},note);tx6(note,o.nota1||'MASSACRES DE JUDEUS',1650,430,22,RED);tx6(note,o.nota2||'NA POLÔNIA OCUPADA',1650,470,22,ink);
  const tw=o.destaque?T(o.destaque):b.t0+2;const st=o.carimbo?stamp7(world,960,880,o.carimboTxt||'O VATICANO SABIA',-6,48)(T(o.carimbo)):null;SFX.push({t:b.t0+0.4,type:'type',n:40,cps:18});SFX.push({t:tw,type:'scribble',d:1.5});if(o.carimbo)SFX.push({t:T(o.carimbo),type:'stamp'});
  const h1=hud(o.rotulo||'DEZEMBRO DE 1942 · A CARTA',70,60);
  ITEMS.push(t=>{if(!film(t))return;rows.forEach(([r,y,w],i)=>r.setAttribute('width',w*clamp((t-b.t0-0.4)*2-i*0.12)));const k=P(t,tw,tw+1.5);hl.forEach((h,i)=>{const kk=clamp(k*3-i);h.setAttribute('width',(rows[7+i][2]+12)*kk);});und.forEach((u,i)=>{const kk=clamp(k*3-i);u.setAttribute('x2',PX+60+rows[7+i][2]*kk);});
    note.setAttribute('opacity',P(t,tw+1.2,tw+1.6));if(st)st(t);const z=eio(P(t,tw-0.5,tw+1.2));cam6(c,lerp(960,980,z),lerp(540,rows[8][1],z),lerp(1,1.45,z)*(1-0.0)+0);vis(h1,t,b.t0+0.3);});};

// ---------- 10. os pedidos de socorro ----------
ANIMS.pedidos=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#6d8f8a'},c);svgEl('rect',{x:-100,y:760,width:2120,height:420,fill:'#5b3b2a'},c);svgEl('rect',{x:-100,y:740,width:2120,height:30,fill:'#4a2f20'},c);
  const M=70;const ls=[...Array(M)].map((_,i)=>{const g=G(c,{opacity:0});const w=150,h=100;svgEl('rect',{x:-w/2,y:-h/2,width:w,height:h,fill:i%3?'#f1ead6':'#e6d3a3',stroke:'#8c7448','stroke-width':2},g);for(let q=0;q<4;q++)svgEl('line',{x1:-55,y1:-28+q*16,x2:-55+60+hash(i+q)*50,y2:-28+q*16,stroke:'#6b5432','stroke-width':3},g);
    const ok=hash(i*13)>0.62;const s=G(g,{opacity:0});svgEl('rect',{x:10,y:8,width:60,height:30,fill:'none',stroke:ok?'#2f6f3a':RED,'stroke-width':3},s);tx6(s,ok?'AJUDA':'—',40,30,14,ok?'#2f6f3a':RED);
    const px=300+(i%10)*140+(hash(i)-.5)*60,py=700-Math.floor(i/10)*50-hash(i*3)*20,r=(hash(i*5)-.5)*30;return [g,s,px,py,r,ok];});
  const cnt=tx6(world,'0',960,200,100,'#efe6cc','middle','Libre Baskerville',{stroke:ink,'stroke-width':2});const cl=tx6(world,o.legenda||'PEDIDOS DE AJUDA AO PAPA',960,250,26,'#efe6cc');
  const tt=o.total?T(o.total):b.t0+1,ta=o.ajuda?T(o.ajuda):tt+3,tn=o.nao?T(o.nao):ta+1.5;SFX.push({t:tt,type:'type',n:40,cps:20});SFX.push({t:ta,type:'stamp'});SFX.push({t:tn,type:'stamp'});
  const h1=hud(o.rotulo||'A SÉRIE "JUDEUS" · ONLINE EM 2022',70,60);
  ITEMS.push(t=>{if(!film(t))return;const k=P(t,tt,tt+2.5);const n=Math.floor(k*M);ls.forEach(([g,s,px,py,r,ok],i)=>{const kk=eo(P(t,tt+i*2.5/M,tt+i*2.5/M+0.4));g.setAttribute('opacity',kk>0?1:0);g.setAttribute('transform',`translate(${px},${lerp(-120,py,kk)}) rotate(${r})`);
      s.setAttribute('opacity',ok?P(t,ta,ta+0.3):P(t,tn,tn+0.3));});cnt.textContent=Math.round(eo(k)*(o.valor||2700)).toLocaleString('pt-BR');
    const z=eio(P(t,b.t0,b.t1));cam6(c,960,lerp(520,580,z),lerp(1,1.1,z));vis(h1,t,b.t0+0.3);});};

// ---------- 11. o cronovisor (lenda) ----------
ANIMS.cronovisor=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#2d2a25'},c);
  const m=G(c);svgEl('rect',{x:560,y:220,width:800,height:600,rx:30,fill:'#7a5a3a',stroke:'#2a1f14','stroke-width':6},m);svgEl('rect',{x:600,y:260,width:560,height:420,rx:40,fill:'#111'},m);
  const scr=G(m);const clipId=uid6('sc');const d=svgEl('defs',{},c);const cp=svgEl('clipPath',{id:clipId},d);svgEl('rect',{x:610,y:270,width:540,height:400,rx:34},cp);scr.setAttribute('clip-path',`url(#${clipId})`);
  const noise=[...Array(120)].map(()=>svgEl('rect',{x:0,y:0,width:12,height:6,fill:'#ddd'},scr));const ghost=G(scr,{opacity:0});svgEl('circle',{cx:880,cy:420,r:60,fill:'#999'},ghost);svgEl('path',{d:'M780 640 C 790 520, 970 520, 980 640Z',fill:'#999'},ghost);
  for(let i=0;i<3;i++){svgEl('circle',{cx:1250,cy:330+i*110,r:34,fill:'#c9b088',stroke:'#2a1f14','stroke-width':4},m);svgEl('line',{x1:1250,y1:330+i*110,x2:1250,y2:300+i*110,stroke:'#2a1f14','stroke-width':5},m);}
  svgEl('rect',{x:600,y:720,width:560,height:60,fill:'#c9b088',stroke:'#2a1f14','stroke-width':3},m);const dial=tx6(m,'ANO: ----',880,762,28,ink);
  const lb=G(world);tx6(lb,o.legenda||'O "CRONOVISOR" · ILUSTRAÇÃO DA LENDA',960,940,26,'#efe6cc');
  const st=stamp7(world,960,500,o.carimboTxt||'SEM PROVAS',-10,72)(o.carimbo?T(o.carimbo):b.t1+5);if(o.carimbo)SFX.push({t:T(o.carimbo),type:'stamp'});
  const h1=hud(o.rotulo||'AS LENDAS',70,60);
  ITEMS.push(t=>{if(!film(t))return;const f=Math.floor(t*20);noise.forEach((r,i)=>{r.setAttribute('x',610+hash(f*7+i)*540);r.setAttribute('y',270+hash(f*3+i*5)*400);r.setAttribute('opacity',hash(f+i*11)*0.8);});
    ghost.setAttribute('opacity',0.25*Math.max(0,Math.sin(t*1.7))*hash(f));dial.textContent='ANO: '+(30+Math.floor(hash(f)*1990));st(t);const z=eio(P(t,b.t0,b.t1));cam6(c,960,520,lerp(1,1.1,z));vis(h1,t,b.t0+0.3);});};
