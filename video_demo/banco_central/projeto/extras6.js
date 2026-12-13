// ===== Animações 2D detalhadas: Furto ao Banco Central =====
const tx6=(par,t,x,y,sz=28,fill,anchor,font,extra)=>{const e=svgEl('text',Object.assign({x,y,'font-family':font||'Courier Prime','font-weight':700,'font-size':sz,fill:fill||ink,'letter-spacing':3,'text-anchor':anchor||'middle'},extra||{}),par);e.textContent=t;return e;};
const RED='#a3221a',PAPER='#b9a47a',TEAL='#6d8f8a',GOLD='#ffcf5a';
let U6=0;const uid6=n=>n+'_'+(U6++);
const brl=v=>'R$ '+Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const G=(par,a)=>svgEl('g',a||{},par);
function grad6(par,stops,v=true){const id=uid6('g');const d=svgEl('defs',{},par);const g=svgEl('linearGradient',{id,x1:0,y1:0,x2:v?0:1,y2:v?1:0},d);stops.forEach(([o,c,op])=>svgEl('stop',{offset:o,'stop-color':c,'stop-opacity':op==null?1:op},g));return `url(#${id})`;}
function rgrad6(par,c){const id=uid6('r');const d=svgEl('defs',{},par);const g=svgEl('radialGradient',{id},d);svgEl('stop',{offset:0,'stop-color':c,'stop-opacity':.9},g);svgEl('stop',{offset:1,'stop-color':c,'stop-opacity':0},g);return `url(#${id})`;}
function hatch6(par,c,w=14,ang=45,op=.5){const id=uid6('h');const d=svgEl('defs',{},par);const p=svgEl('pattern',{id,width:w,height:w,patternUnits:'userSpaceOnUse',patternTransform:`rotate(${ang})`},d);svgEl('rect',{width:w/3,height:w,fill:c,opacity:op},p);return `url(#${id})`;}
const cam6=(g,fx,fy,s)=>g.setAttribute('transform',`translate(${960-fx*s},${540-fy*s}) scale(${s})`);
function ring6(par,cx,cy,rx,ry){const e=svgEl('ellipse',{cx,cy,rx,ry,fill:'none',stroke:RED,'stroke-width':7,'stroke-linecap':'round',transform:`rotate(-6 ${cx} ${cy})`},par);const L=2*Math.PI*Math.sqrt((rx*rx+ry*ry)/2)*1.05;e.style.strokeDasharray=`0 ${L}`;return k=>{e.style.strokeDasharray=`${k*L} ${L}`;};}
function bundle6(par,x,y,s=1){const g=G(par,{transform:`translate(${x},${y}) scale(${s})`});
  svgEl('path',{d:'M0 0 L60 -30 L120 0 L60 30Z',fill:'#e0a25e',stroke:'#5a3a1d','stroke-width':2},g);
  svgEl('path',{d:'M0 0 L60 30 L60 52 L0 22Z',fill:'#b97a3e',stroke:'#5a3a1d','stroke-width':2},g);
  svgEl('path',{d:'M120 0 L60 30 L60 52 L120 22Z',fill:'#9a6230',stroke:'#5a3a1d','stroke-width':2},g);
  svgEl('path',{d:'M36 -18 L48 -24 L108 6 L96 12Z',fill:'#efe6cc',opacity:.95},g);
  svgEl('text',{x:66,y:-2,'font-family':'Libre Baskerville','font-weight':700,'font-size':18,fill:'#6b3d14',transform:'rotate(26 66 -2)'},g).textContent='50';
  for(let i=0;i<4;i++)svgEl('path',{d:`M2 ${24-i*5} L58 ${52-i*5}`,stroke:'#f3e3c0','stroke-width':1,opacity:.6},g);return g;}

// ---------- 1. mapa do centro ----------
ANIMS.mapa_centro=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-400,y:-300,width:2720,height:1680,fill:'#cbb98f'},c);
  const HS=[-120,250,560,900,1240],VS=[-60,330,700,1080,1460,1840];
  HS.forEach((y,i)=>VS.forEach((x,j)=>{for(let q=0;q<7;q++){const bx=x+40+hash(i*31+j*7+q)*300,by=y+90+hash(i*17+j*5+q*3)*200,bw=40+hash(q+i+j)*70,bh=30+hash(q*2+i)*60;
    svgEl('rect',{x:bx+6,y:by+6,width:bw,height:bh,fill:'#a8956a',opacity:.6},c);svgEl('rect',{x:bx,y:by,width:bw,height:bh,fill:'#ddd0aa',stroke:ink2,'stroke-width':1.5},c);}
    for(let q=0;q<3;q++)svgEl('circle',{cx:x+60+hash(i*9+j*13+q)*290,cy:y+100+hash(i*3+j*11+q*7)*190,r:12+hash(q+j)*10,fill:'#7f9461',stroke:'#4f5f38','stroke-width':2},c);}));
  HS.forEach(y=>{svgEl('rect',{x:-400,y:y+40,width:2720,height:34,fill:'#efe6cc',stroke:ink2,'stroke-width':1.5},c);});
  VS.forEach(x=>{svgEl('rect',{x,y:-300,width:34,height:1680,fill:'#efe6cc',stroke:ink2,'stroke-width':1.5},c);});
  const AV=600;svgEl('rect',{x:-400,y:AV,width:2720,height:84,fill:'#d9cfb5',stroke:ink,'stroke-width':3},c);svgEl('path',{d:`M-400 ${AV+42} L2320 ${AV+42}`,stroke:'#fff8e0','stroke-width':4,'stroke-dasharray':'30 22'},c);
  tx6(c,'AVENIDA DOM MANUEL',1500,AV-14,26,ink);tx6(c,'RUA 25 DE MARÇO',180,284,22,ink2);
  const cars=[...Array(7)].map((_,i)=>{const g=G(c);svgEl('rect',{x:0,y:i%2?AV+50:AV+10,width:44,height:22,rx:6,fill:['#a3221a','#3f5f7a','#e8e0cc','#5c6b58'][i%4],stroke:ink,'stroke-width':2},g);return g;});
  const H={x:470,y:430};const hs=G(c);svgEl('rect',{x:H.x-80,y:H.y-50,width:170,height:120,fill:'#8c7a5a',opacity:.5},hs);svgEl('rect',{x:H.x-90,y:H.y-60,width:170,height:120,fill:'#e6d4b0',stroke:ink,'stroke-width':3},hs);
  svgEl('path',{d:`M${H.x-90} ${H.y-60} L${H.x-5} ${H.y} L${H.x+80} ${H.y-60}Z`,fill:'#a86a42',stroke:ink,'stroke-width':2},hs);svgEl('path',{d:`M${H.x-90} ${H.y+60} L${H.x-5} ${H.y} L${H.x+80} ${H.y+60}Z`,fill:'#8c5232',stroke:ink,'stroke-width':2},hs);
  const sign=G(c);svgEl('rect',{x:H.x-120,y:H.y-150,width:230,height:56,fill:'#3f6b2a',stroke:ink,'stroke-width':3},sign);tx6(sign,'GRAMA SINTÉTICA',H.x-5,H.y-114,20,'#efe6cc');for(let i=0;i<14;i++)svgEl('path',{d:`M${H.x-112+i*16} ${H.y-94} l4 -12 l4 12`,stroke:'#7fae4f','stroke-width':3,fill:'none'},sign);
  tx6(c,'CASA Nº 1071',H.x-5,H.y+92,20);
  const B0={x:1180,y:820};svgEl('rect',{x:B0.x-130,y:B0.y-90,width:300,height:220,fill:'#6e6a60',opacity:.55},c);svgEl('rect',{x:B0.x-150,y:B0.y-110,width:300,height:220,fill:'#9c978a',stroke:ink,'stroke-width':4},c);
  for(let i=0;i<5;i++)svgEl('line',{x1:B0.x-150,y1:B0.y-110+i*44,x2:B0.x+150,y2:B0.y-110+i*44,stroke:'#7d786c','stroke-width':2},c);svgEl('rect',{x:B0.x-110,y:B0.y-80,width:220,height:160,fill:'none',stroke:'#efe6cc','stroke-width':3},c);
  tx6(c,'BANCO CENTRAL',B0.x,B0.y+150,28);const V={x:B0.x-60,y:B0.y+40};svgEl('rect',{x:V.x-40,y:V.y-30,width:80,height:60,fill:'#4a4740',stroke:GOLD,'stroke-width':3,'stroke-dasharray':'8 5'},c);const vl=tx6(c,'COFRE',V.x,V.y-42,20,RED);
  const path=`M${H.x} ${H.y} C ${H.x+120} ${H.y+120}, ${H.x+300} ${AV-20}, 820 ${AV+80} C 940 ${AV+130}, ${V.x-80} ${V.y-30}, ${V.x} ${V.y}`;
  const glowP=svgEl('path',{d:path,fill:'none',stroke:RED,'stroke-width':26,opacity:.18,'stroke-linecap':'round'},c);
  const tun=svgEl('path',{d:path,fill:'none',stroke:RED,'stroke-width':9,'stroke-linecap':'round'},c);const Lp=tun.getTotalLength();
  const tip=G(c);svgEl('circle',{r:18,fill:RED,opacity:.35},tip);svgEl('circle',{r:9,fill:RED,stroke:'#fff3d6','stroke-width':3},tip);const dl=tx6(tip,'0 M',0,-30,26,RED);
  const ring=ring6(c,V.x,V.y,90,68);
  const cp=G(world,{transform:'translate(1760,190)'});svgEl('circle',{r:58,fill:'#efe6cc',stroke:ink,'stroke-width':3},cp);svgEl('path',{d:'M0 -50 L12 0 L0 50 L-12 0Z',fill:ink},cp);svgEl('path',{d:'M0 -50 L12 0 L-12 0Z',fill:RED},cp);tx6(cp,'N',0,-66,24);
  const sb=G(world,{transform:'translate(90,990)'});svgEl('rect',{x:0,y:0,width:240,height:14,fill:'#efe6cc',stroke:ink,'stroke-width':2},sb);svgEl('rect',{x:0,y:0,width:120,height:14,fill:ink},sb);tx6(sb,'0',0,-10,18);tx6(sb,'40 M',240,-10,18);
  const h1=hud(o.rotulo||'CENTRO DE FORTALEZA · 2005',70,60);const ta=o.tunel?T(o.tunel):b.t0+1.2;const td=o.durT||3.2;SFX.push({t:ta,type:'scribble',d:td});SFX.push({t:ta+td+0.2,type:'stamp'});
  const mt=o.metros||80;
  ITEMS.push(t=>{if(!film(t))return;const k=eio(P(t,ta,ta+td));tun.setAttribute('stroke-dasharray',`${k*Lp} ${Lp}`);glowP.setAttribute('stroke-dasharray',`${k*Lp} ${Lp}`);
    const p=tun.getPointAtLength(Math.max(1,k*Lp));tip.setAttribute('transform',`translate(${p.x},${p.y})`);tip.style.opacity=t>ta-0.2?1:0;dl.textContent=Math.round(k*mt)+' M';
    ring(eo(P(t,ta+td+0.1,ta+td+0.8)));vl.style.opacity=P(t,ta+td,ta+td+0.4);sign.style.opacity=P(t,b.t0+0.4,b.t0+0.9);
    cars.forEach((g,i)=>g.setAttribute('transform',`translate(${(i%2?-1:1)*((t*140+i*390)%2700)+(i%2?2300:-400)},0)`));
    const z=eio(P(t,ta-0.6,ta+td));const fx=lerp(H.x+60,p.x,z),fy=lerp(H.y+60,p.y,z);const done=eio(P(t,ta+td+0.6,ta+td+2.2));
    cam6(c,lerp(fx,820,done),lerp(fy,620,done),lerp(1.35,1.0,done));vis(h1,t,b.t0+0.3);});};

// ---------- 2. túnel em corte ----------
ANIMS.tunel=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-200,y:-200,width:2400,height:520,fill:grad6(c,[[0,'#8fb0b6'],[1,'#d7d0b4']])},c);
  const hs=G(c);svgEl('rect',{x:40,y:170,width:260,height:140,fill:'#e6d4b0',stroke:ink,'stroke-width':3},hs);svgEl('path',{d:'M20 172 L170 90 L320 172Z',fill:'#a86a42',stroke:ink,'stroke-width':3},hs);svgEl('rect',{x:80,y:220,width:50,height:90,fill:'#5a432b'},hs);
  svgEl('rect',{x:150,y:200,width:130,height:34,fill:'#3f6b2a',stroke:ink,'stroke-width':2},hs);tx6(hs,'GRAMA',215,224,16,'#efe6cc');
  svgEl('rect',{x:1560,y:-120,width:320,height:432,fill:'#9c978a',stroke:ink,'stroke-width':4},c);for(let r=0;r<9;r++)for(let q=0;q<5;q++)svgEl('rect',{x:1580+q*60,y:-100+r*44,width:44,height:30,fill:'#5d6b6e',opacity:.85},c);tx6(c,'BANCO CENTRAL',1720,285,22,'#efe6cc');
  svgEl('rect',{x:-200,y:300,width:2400,height:22,fill:'#3d3a35'},c);for(let i=0;i<30;i++)svgEl('rect',{x:-200+i*90,y:309,width:46,height:4,fill:'#e6dcc0'},c);
  const cars=[...Array(4)].map((_,i)=>{const g=G(c);svgEl('rect',{x:0,y:262,width:120,height:36,rx:9,fill:['#a3221a','#3f5f7a','#e8e0cc','#5c6b58'][i],stroke:ink,'stroke-width':3},g);svgEl('rect',{x:24,y:248,width:64,height:22,rx:6,fill:'#cfd8d6',stroke:ink,'stroke-width':2},g);svgEl('circle',{cx:28,cy:300,r:11,fill:ink},g);svgEl('circle',{cx:92,cy:300,r:11,fill:ink},g);return g;});
  tx6(c,'AV. DOM MANUEL',960,350,18,'#efe6cc');
  svgEl('rect',{x:-200,y:322,width:2400,height:110,fill:'#9b7a4c'},c);svgEl('rect',{x:-200,y:322,width:2400,height:110,fill:hatch6(c,'#6f5432',12,30,.35)},c);
  svgEl('rect',{x:-200,y:432,width:2400,height:560,fill:'#c9a86a'},c);for(let i=0;i<420;i++)svgEl('circle',{cx:-200+hash(i*3)*2400,cy:440+hash(i*5)*540,r:1.5+hash(i)*3,fill:i%3?'#a88b55':'#dcc28c',opacity:.75},c);
  for(let i=0;i<5;i++)svgEl('path',{d:`M-200 ${520+i*90} C 300 ${505+i*90+hash(i)*20}, 900 ${540+i*90}, 2200 ${515+i*90}`,stroke:'#b8965a','stroke-width':3,fill:'none',opacity:.6},c);
  svgEl('rect',{x:-200,y:450,width:2400,height:74,fill:'#7d776b',stroke:ink,'stroke-width':3},c);svgEl('rect',{x:-200,y:500,width:2400,height:18,fill:'#55707a'},c);
  const flow=[...Array(40)].map(()=>svgEl('rect',{x:0,y:505,width:24,height:3,fill:'#9fb8bd',opacity:.7},c));tx6(c,'GALERIA DE ESGOTO',760,484,18,'#efe6cc');
  const wave=svgEl('path',{d:'M0 0',fill:'#5f8fa3',opacity:.9},c);tx6(c,'LENÇOL FREÁTICO',1700,1040,22,'#e8f0f0');
  svgEl('rect',{x:140,y:322,width:70,height:400,fill:'#2c2219',stroke:'#1a130c','stroke-width':3},c);for(let i=0;i<8;i++)svgEl('rect',{x:140,y:330+i*48,width:70,height:8,fill:'#8c5b3a'},c);svgEl('line',{x1:200,y1:322,x2:200,y2:700,stroke:'#d9c9a0','stroke-width':2},c);
  svgEl('rect',{x:1560,y:322,width:320,height:200,fill:'#5e5a52',stroke:ink,'stroke-width':4},c);for(let r=0;r<3;r++)for(let q=0;q<5;q++)svgEl('rect',{x:1585+q*58,y:345+r*44,width:48,height:30,fill:'#c98a4b',stroke:'#5a3a1d','stroke-width':2},c);
  svgEl('rect',{x:1560,y:522,width:320,height:70,fill:'#a39d8f',stroke:ink,'stroke-width':3},c);for(let i=0;i<10;i++)svgEl('circle',{cx:1580+i*32,cy:557,r:5,fill:'#5d4a35'},c);tx6(c,'CAIXA-FORTE',1720,316,18,'#efe6cc');
  const Y0=640,Y1=720,X0=210,X1=1660;const tunG=G(c);
  const tun=svgEl('rect',{x:X0,y:Y0,width:0,height:Y1-Y0,fill:'#2c2219'},tunG);const sheen=svgEl('rect',{x:X0,y:Y0+6,width:0,height:6,fill:'#e8f0f0',opacity:.18},tunG);
  const cable=svgEl('line',{x1:X0,y1:Y0+14,x2:X0,y2:Y0+14,stroke:'#151010','stroke-width':2},tunG);
  const frames=[],bulbs=[];for(let x=X0+40;x<X1;x+=64){const g=G(tunG,{opacity:0});svgEl('rect',{x,y:Y0,width:9,height:Y1-Y0,fill:'#8c5b3a'},g);svgEl('rect',{x:x-12,y:Y0,width:33,height:8,fill:'#a86f45'},g);frames.push([x,g]);}
  const bulbF=rgrad6(c,'#ffd36b');for(let x=X0+70;x<X1;x+=128){const g=G(tunG,{opacity:0});const gl=svgEl('circle',{cx:x,cy:Y0+24,r:34,fill:bulbF},g);svgEl('circle',{cx:x,cy:Y0+22,r:6,fill:'#fff1b8'},g);bulbs.push([x,g,gl]);}
  const riser=svgEl('rect',{x:1640,y:Y0,width:70,height:0,fill:'#2c2219'},c);
  const dig=G(c);svgEl('path',{d:'M-70 0 C -60 -24, -10 -26, 10 -14 L 30 -18 L 34 -6 L 10 6 C -20 18, -60 16, -70 0Z',fill:'#16110c'},dig);svgEl('circle',{cx:30,cy:-26,r:13,fill:'#16110c'},dig);svgEl('rect',{x:22,y:-44,width:20,height:9,fill:'#c9a400'},dig);
  const beam=svgEl('path',{d:'M42 -38 L140 -70 L140 10Z',fill:GOLD,opacity:.22},dig);svgEl('path',{d:'M34 -6 L60 -24 M34 -6 L62 4',stroke:'#16110c','stroke-width':6},dig);
  const dirt=[...Array(10)].map(()=>svgEl('circle',{r:3,fill:'#c9a86a'},c));
  const trays=[...Array(4)].map(()=>{const g=G(c);svgEl('path',{d:'M-22 -14 L22 -14 L16 0 L-16 0Z',fill:'#6e7d86',stroke:ink,'stroke-width':2},g);svgEl('ellipse',{cx:0,cy:-16,rx:20,ry:6,fill:'#b8965a'},g);return g;});
  const rope=svgEl('line',{x1:X0,y1:Y1-4,x2:X0,y2:Y1-4,stroke:'#d9c9a0','stroke-width':2},c);
  const dep=G(c,{opacity:0});svgEl('line',{x1:1500,y1:322,x2:1500,y2:Y0,stroke:ink,'stroke-width':3},dep);for(let m=0;m<=4;m++){const y=322+m*(Y0-322)/4;svgEl('line',{x1:1488,y1:y,x2:1512,y2:y,stroke:ink,'stroke-width':3},dep);tx6(dep,m+' M',1470,y+8,18,ink,'end');}
  const wid=G(c,{opacity:0});svgEl('path',{d:`M1320 ${Y0} L1320 ${Y1} M1310 ${Y0+10} L1320 ${Y0} L1330 ${Y0+10} M1310 ${Y1-10} L1320 ${Y1} L1330 ${Y1-10}`,stroke:'#efe6cc','stroke-width':3,fill:'none'},wid);tx6(wid,'≈ 70 CM',1340,Y1+40,24,ink,'start');
  const cnt=tx6(world,'0 M',960,150,70,'#efe6cc','middle','Libre Baskerville',{stroke:ink,'stroke-width':2});tx6(world,'DE TÚNEL',960,192,22,'#efe6cc');
  const h1=hud(o.rotulo||'O TÚNEL · CORTE LATERAL',70,60);const dur=o.dur||Math.max(4,b.t1-b.t0-1.8);SFX.push({t:b.t0+0.5,type:'rumble',d:Math.min(7,dur)});
  ITEMS.push(t=>{if(!film(t))return;const k=eio(P(t,b.t0+0.5,b.t0+0.5+dur));const kh=Math.min(1,k/0.93),kr=P(k,0.93,1);const tipX=X0+kh*(X1-X0);
    tun.setAttribute('width',tipX-X0);sheen.setAttribute('width',tipX-X0);cable.setAttribute('x2',Math.max(X0,tipX-20));riser.setAttribute('height',kr*(Y0-592));riser.setAttribute('y',Y0-kr*(Y0-592));
    frames.forEach(([x,g])=>g.setAttribute('opacity',x<tipX-30?1:0));bulbs.forEach(([x,g,gl],i)=>{g.setAttribute('opacity',x<tipX-50?1:0);gl.setAttribute('opacity',0.75+0.25*hash(Math.floor(t*12)+i*7));});
    const dx=kr>0?1675:tipX-10,dy=kr>0?Y0-kr*(Y0-600)+20:Y1-22;dig.setAttribute('transform',`translate(${dx},${dy+Math.sin(t*10)*2}) rotate(${kr>0?-90:0})`);beam.setAttribute('opacity',0.18+0.08*Math.sin(t*7));
    dirt.forEach((d,i)=>{const ph=(t*1.8+i/10)%1;d.setAttribute('cx',dx-20-ph*90);d.setAttribute('cy',dy-10-Math.sin(ph*Math.PI)*30);d.setAttribute('opacity',k<1?1-ph:0);});
    trays.forEach((g,i)=>{const ph=((t-b.t0)*0.35+i/4)%1;const x=lerp(tipX-60,X0+40,ph);g.setAttribute('transform',`translate(${x},${Y1-4})`);g.setAttribute('opacity',x<tipX-50&&tipX>X0+120?1:0);});
    rope.setAttribute('x2',Math.max(X0,tipX-60));
    cars.forEach((g,i)=>g.setAttribute('transform',`translate(${((t*230+i*600)%2600)-300},0)`));
    flow.forEach((f,i)=>f.setAttribute('x',((i*61+t*120)%2400)-200));
    let wd='M-200 1080 L-200 985';for(let x=-200;x<=2200;x+=40)wd+=` L${x} ${985+Math.sin(x/70+t*2)*6}`;wave.setAttribute('d',wd+' L2200 1080Z');
    cnt.textContent=Math.round(k*(o.metros||80))+' M';dep.setAttribute('opacity',P(t,b.t0+1.2,b.t0+1.8));wid.setAttribute('opacity',P(t,b.t0+2,b.t0+2.6)*(tipX>1380?1:0));
    const z=eio(P(t,b.t0+0.8,b.t0+2))*(1-eio(P(t,b.t1-2.2,b.t1-0.8)));cam6(c,lerp(960,clamp(tipX,700,1300),z),lerp(540,620,z),lerp(1,1.45,z));vis(h1,t,b.t0+0.3);});};

// ---------- 3. o corte do piso do cofre ----------
ANIMS.cofre=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-200,y:-200,width:2320,height:740,fill:grad6(c,[[0,'#3c3a34'],[1,'#57534a']])},c);
  for(let i=0;i<3;i++){const x=180+i*560;svgEl('rect',{x,y:110,width:480,height:410,fill:'#4a463e',stroke:'#2a2620','stroke-width':4},c);
    for(let s=0;s<4;s++){svgEl('rect',{x:x+10,y:200+s*80,width:460,height:10,fill:'#6d675b'},c);}
    svgEl('rect',{x,y:110,width:480,height:24,fill:'#2f2c26'},c);tx6(c,'GAIOLA '+(i+1),x+240,128,16,'#c9c3b4');}
  const bricks=[];for(let i=0;i<3;i++)for(let s=0;s<4;s++)for(let q=0;q<9;q++){const x=180+i*560+18+q*50,y=162+s*80;const g=G(c);svgEl('rect',{x,y,width:44,height:36,fill:'#c98a4b',stroke:'#5a3a1d','stroke-width':2},g);svgEl('rect',{x:x+16,y,width:10,height:36,fill:'#efe6cc'},g);bricks.push(g);}
  for(let i=0;i<3;i++){const x=180+i*560;for(let v=0;v<=12;v++)svgEl('line',{x1:x+v*40,y1:110,x2:x+v*40,y2:520,stroke:'#8a8476','stroke-width':3,opacity:.75},c);}
  svgEl('rect',{x:-200,y:520,width:2320,height:210,fill:'#a39d8f'},c);for(let i=0;i<500;i++)svgEl('circle',{cx:-200+hash(i*7)*2320,cy:528+hash(i*11)*196,r:1.5+hash(i)*3.5,fill:i%2?'#8a8476':'#bdb7a8'},c);
  [575,675].forEach(y=>{svgEl('line',{x1:-200,y1:y,x2:2120,y2:y,stroke:'#5d4a35','stroke-width':5},c);for(let x=-180;x<2120;x+=46)svgEl('circle',{cx:x,cy:y,r:7,fill:'#6b5439',stroke:'#3d2c1c','stroke-width':2},c);});
  const lb1=G(c,{opacity:0});svgEl('path',{d:'M1480 625 L1640 560 L1880 560',stroke:'#efe6cc','stroke-width':3,fill:'none'},lb1);tx6(lb1,'CONCRETO ARMADO',1880,545,22,'#efe6cc','end');tx6(lb1,o.esp||'MAIS DE 1 METRO',1880,590,22,GOLD,'end');
  const lb2=G(c,{opacity:0});svgEl('path',{d:'M700 675 L560 790 L240 790',stroke:'#efe6cc','stroke-width':3,fill:'none'},lb2);tx6(lb2,'VERGALHÕES DE AÇO',240,780,22,'#efe6cc','start');
  svgEl('rect',{x:-200,y:730,width:2320,height:500,fill:'#c9a86a'},c);for(let i=0;i<200;i++)svgEl('circle',{cx:-200+hash(i*5)*2320,cy:740+hash(i*9)*340,r:2+hash(i)*2,fill:'#a88b55'},c);
  svgEl('rect',{x:880,y:730,width:160,height:400,fill:'#2c2219'},c);for(let i=0;i<6;i++)svgEl('rect',{x:880,y:750+i*60,width:160,height:9,fill:'#8c5b3a'},c);
  svgEl('circle',{cx:960,cy:840,r:60,fill:rgrad6(c,'#ffd36b')},c);
  const man=G(c);svgEl('circle',{cx:930,cy:860,r:20,fill:'#16110c'},man);svgEl('path',{d:'M905 880 C 905 950, 960 960, 960 1000 L 900 1000 Z',fill:'#16110c'},man);svgEl('path',{d:'M940 880 L975 800',stroke:'#16110c','stroke-width':12},man);
  const saw=G(c);svgEl('circle',{r:34,fill:'#c9c3b4',stroke:ink,'stroke-width':3},saw);for(let i=0;i<16;i++)svgEl('path',{d:`M${34*Math.cos(i*Math.PI/8)} ${34*Math.sin(i*Math.PI/8)} L${40*Math.cos(i*Math.PI/8+.1)} ${40*Math.sin(i*Math.PI/8+.1)}`,stroke:ink,'stroke-width':4},saw);svgEl('circle',{r:6,fill:ink},saw);
  const cut=svgEl('rect',{x:910,y:730,width:100,height:0,fill:'#1a1712'},c);
  const sparks=[...Array(18)].map(()=>svgEl('line',{x1:0,y1:0,x2:0,y2:0,stroke:GOLD,'stroke-width':3,'stroke-linecap':'round'},c));
  const dust=[...Array(12)].map(()=>svgEl('circle',{cx:0,cy:0,r:1,fill:'#d9d2c2',opacity:0},c));
  const chunk=svgEl('path',{d:'M-46 -40 L44 -44 L50 36 L-40 42Z',fill:'#a39d8f',stroke:ink,'stroke-width':3,opacity:0},c);
  const light=svgEl('path',{d:'M910 520 L1010 520 L1120 120 L800 120Z',fill:GOLD,opacity:0},c);
  const basin=G(c,{opacity:0});svgEl('line',{x1:0,y1:-400,x2:0,y2:-30,stroke:'#d9c9a0','stroke-width':3},basin);svgEl('path',{d:'M-40 -30 L40 -30 L30 0 L-30 0Z',fill:'#6e7d86',stroke:ink,'stroke-width':3},basin);svgEl('rect',{x:-30,y:-48,width:60,height:20,fill:'#c98a4b'},basin);
  const h1=hud(o.rotulo||'SEXTA, 5 DE AGOSTO · NOITE',70,60);const tc=o.corte?T(o.corte):b.t0+0.8;const dur=o.dur||Math.max(3,b.t1-tc-2.5);
  SFX.push({t:tc,type:'rumble',d:dur});SFX.push({t:tc+dur,type:'hit'});
  ITEMS.push(t=>{if(!film(t))return;const k=P(t,tc,tc+dur);const yC=730-k*210;cut.setAttribute('y',yC);cut.setAttribute('height',730-yC);
    const on=k>0&&k<1;saw.setAttribute('transform',`translate(960,${Math.max(yC,540)+10}) rotate(${t*900})`);saw.setAttribute('opacity',k<1?1:0);man.setAttribute('opacity',k<1?1:0);
    sparks.forEach((s,i)=>{const f=Math.floor(t*25)+i*7;const a=Math.PI/2+(hash(f)-.5)*2.6,r=30+hash(f+3)*120;s.setAttribute('x1',960);s.setAttribute('y1',yC+10);s.setAttribute('x2',960+Math.cos(a)*r);s.setAttribute('y2',yC+10+Math.sin(a)*r*0.7);s.setAttribute('opacity',on&&hash(f+9)>.25?1:0);});
    dust.forEach((d,i)=>{const ph=((t*0.9)+i/12)%1;d.setAttribute('cx',960+(hash(i)-.5)*220*ph);d.setAttribute('cy',yC+40+ph*80);d.setAttribute('r',10+ph*50);d.setAttribute('opacity',on?0.35*(1-ph):0);});
    const fk=P(t,tc+dur,tc+dur+0.7);chunk.setAttribute('opacity',fk>0&&fk<1?1:0);chunk.setAttribute('transform',`translate(960,${560+fk*fk*480}) rotate(${fk*70})`);
    const lk=P(t,tc+dur+0.4,tc+dur+1.2);light.setAttribute('opacity',0.22*lk);
    const bk=P(t,tc+dur+1.2,b.t1);basin.setAttribute('opacity',bk>0?1:0);basin.setAttribute('transform',`translate(960,${520-Math.abs(Math.sin(bk*Math.PI*3))*260+260})`);
    bricks.forEach((e,i)=>e.setAttribute('opacity',hash(i*7.3)<bk*0.95?0.08:1));lb1.setAttribute('opacity',P(t,b.t0+0.6,b.t0+1.1));lb2.setAttribute('opacity',P(t,b.t0+1.2,b.t0+1.7));
    const z=eio(P(t,b.t0,tc+dur));cam6(c,960,lerp(560,620,z),lerp(1,1.18,z));
    world.style.transform=on?`translate(${(hash(Math.floor(t*25))-.5)*6}px,0)`:'';vis(h1,t,b.t0+0.3);});};

// ---------- 4. as câmeras que não gravavam ----------
ANIMS.cctv=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#121514'},c);
  const P4=[[40,40],[980,40],[40,560],[980,560]];const W=900,Hh=480;const stamps=[],recs=[],noise=[];
  const scenes=[
   (s)=>{svgEl('rect',{width:960,height:540,fill:'#3a403c'},s);svgEl('path',{d:'M0 0 L380 200 L580 200 L960 0Z',fill:'#4a514c'},s);svgEl('path',{d:'M0 540 L380 330 L580 330 L960 540Z',fill:'#2f3531'},s);svgEl('rect',{x:380,y:200,width:200,height:130,fill:'#262b28'},s);svgEl('rect',{x:440,y:230,width:80,height:100,fill:'#55605a'},s);for(let i=0;i<4;i++)svgEl('rect',{x:300+i*28-i*i*4,y:110+i*24,width:360-i*56+i*i*8,height:6,fill:'#dfe8e0',opacity:.6},s);},
   (s)=>{svgEl('rect',{width:960,height:540,fill:'#3a403c'},s);svgEl('rect',{x:0,y:430,width:960,height:110,fill:'#2f3531'},s);svgEl('circle',{cx:480,cy:260,r:190,fill:'#7d857f',stroke:'#2a2f2c','stroke-width':12},s);svgEl('circle',{cx:480,cy:260,r:140,fill:'#959d96',stroke:'#4a514c','stroke-width':6},s);
     for(let i=0;i<12;i++)svgEl('circle',{cx:480+165*Math.cos(i*Math.PI/6),cy:260+165*Math.sin(i*Math.PI/6),r:10,fill:'#4a514c'},s);for(let i=0;i<3;i++)svgEl('line',{x1:480,y1:260,x2:480+70*Math.cos(i*2.1),y2:260+70*Math.sin(i*2.1),stroke:'#2a2f2c','stroke-width':12},s);svgEl('circle',{cx:480,cy:260,r:22,fill:'#2a2f2c'},s);},
   (s)=>{svgEl('rect',{width:960,height:540,fill:'#3a403c'},s);svgEl('path',{d:'M0 540 L300 260 L660 260 L960 540Z',fill:'#454b47'},s);for(let i=0;i<5;i++)svgEl('line',{x1:300+i*90,y1:260,x2:i*240,y2:540,stroke:'#dfe8e0','stroke-width':3,opacity:.5},s);svgEl('rect',{x:380,y:300,width:200,height:90,rx:14,fill:'#22262a'},s);svgEl('rect',{x:410,y:280,width:140,height:40,rx:10,fill:'#2c3136'},s);},
   (s)=>{svgEl('rect',{width:960,height:540,fill:'#3a403c'},s);svgEl('path',{d:'M0 540 L260 300 L700 300 L960 540Z',fill:'#454b47'},s);
     for(let g=0;g<3;g++){const x=200+g*200;for(let r=0;r<4;r++)for(let q=0;q<4;q++)svgEl('rect',{x:x+10+q*40,y:130+r*44,width:34,height:30,fill:'#8a7a5a'},s);svgEl('rect',{x,y:110,width:170,height:200,fill:'none',stroke:'#7d857f','stroke-width':4},s);for(let v=0;v<=6;v++)svgEl('line',{x1:x+v*28,y1:110,x2:x+v*28,y2:310,stroke:'#7d857f','stroke-width':2},s);}}];
  const fkG=[];
  P4.forEach(([x,y],i)=>{const g=G(c);const s=svgEl('svg',{x,y,width:W,height:Hh,viewBox:'0 0 960 540',preserveAspectRatio:'none'},g);scenes[i](s);
    if(i==3){const f=G(s,{opacity:0});svgEl('rect',{x:420,y:140,width:420,height:330,rx:12,fill:'#1a1d1b'},f);svgEl('rect',{x:470,y:170,width:150,height:120,fill:'#2b302d',stroke:'#0d0f0e','stroke-width':6},f);svgEl('rect',{x:360,y:60,width:26,height:420,fill:'#0d0f0e'},f);svgEl('rect',{x:396,y:60,width:12,height:420,fill:'#0d0f0e'},f);svgEl('rect',{x:240,y:440,width:170,height:16,fill:'#0d0f0e'},f);svgEl('circle',{cx:520,cy:480,r:58,fill:'#0b0c0c'},f);svgEl('circle',{cx:770,cy:480,r:58,fill:'#0b0c0c'},f);fkG.push(f);}
    for(let l=0;l<36;l++)svgEl('rect',{x:0,y:l*15,width:960,height:2,fill:'#000',opacity:.25},s);const nz=G(s);for(let q=0;q<26;q++)svgEl('rect',{x:0,y:0,width:3+hash(q)*8,height:2,fill:'#e8f0e8',opacity:.4},nz);noise.push(nz);
    tx6(s,'CAM 0'+(i+1)+' · '+['CORREDOR','PORTA DO COFRE','PÁTIO','CAIXA-FORTE'][i],24,44,30,'#e8f0e8','start');stamps.push(tx6(s,'',24,516,30,'#e8f0e8','start'));recs.push(tx6(s,'● NÃO GRAVANDO',936,44,30,'#ff4a3a','end'));
    svgEl('rect',{x,y,width:W,height:Hh,fill:'none',stroke:'#3a403c','stroke-width':8},g);});
  const RX=980+W*0.66,RY=560+Hh*0.58;const rg=ring6(c,RX,RY,170,120);const fl=tx6(c,'A EMPILHADEIRA',RX,RY-140,30,GOLD);
  const h1=hud(o.rotulo||'AS CÂMERAS FILMAVAM, MAS NÃO GRAVAVAM',70,1000);const s0=o.inicio||(23*3600+14*60);const ka=o.empilhadeira?T(o.empilhadeira):b.t0+2.5;SFX.push({t:ka,type:'stamp'});
  ITEMS.push(t=>{if(!film(t))return;const sec=s0+Math.floor((t-b.t0)*9);const hh=Math.floor(sec/3600)%24,mm=Math.floor(sec%3600/60),ss=sec%60;const tsx=`${o.data||'05/08/2005'}  ${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}:${String(ss).padStart(2,'0')}`;
    stamps.forEach(e=>e.textContent=tsx);recs.forEach(e=>e.setAttribute('opacity',Math.floor(t*2)%2?1:0.2));const f=Math.floor(t*25);
    noise.forEach((nz,i)=>[...nz.children].forEach((r,q)=>{r.setAttribute('x',hash(f*31+q*7+i)*960);r.setAttribute('y',hash(f*17+q*3+i)*540);}));
    fkG.forEach(e=>e.setAttribute('opacity',P(t,ka-0.6,ka)));const z=eio(P(t,ka-1.2,ka));cam6(c,lerp(960,980+W/2,z),lerp(540,560+Hh/2,z),lerp(1,2.0,z));
    rg(eo(P(t,ka+0.4,ka+1.2)));fl.setAttribute('opacity',P(t,ka+0.9,ka+1.3));world.style.filter=`brightness(${0.92+0.12*hash(f)})`;vis(h1,t,b.t0+0.3);});};

// ---------- 5. a pilha de dinheiro ----------
ANIMS.dinheiro=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-200,y:-200,width:4400,height:1480,fill:grad6(c,[[0,'#2a2620'],[1,'#3d362b']])},c);
  svgEl('path',{d:'M140 820 L520 630 L900 820 L520 1010Z',fill:'#5b4a33',stroke:'#2a1e12','stroke-width':4},c);for(let i=1;i<6;i++)svgEl('path',{d:`M${140+i*63} ${820-i*31.5} L${520+i*63} ${1010-i*31.5}`,stroke:'#3d3022','stroke-width':3},c);
  const packs=[];const NX=6,NY=6,NZ=7;for(let z=0;z<NZ;z++)for(let yy=NY-1;yy>=0;yy--)for(let xx=NX-1;xx>=0;xx--){const px=520-60+(xx-yy)*60,py=820-60+((xx+yy)*30)-150-z*22;const og=G(c);bundle6(og,px,py);packs.push(og);}
  packs.forEach(p=>p.setAttribute('opacity',0));
  const v=tx6(c,'R$ 0',1400,250,76,'#efe6cc','middle','Libre Baskerville');const n=tx6(c,'SÓ NOTAS DE R$ 50',1400,320,30,'#e8e0cc');
  const dial=G(c,{transform:'translate(1400,640)'});svgEl('circle',{r:230,fill:'#3d362b',opacity:.6},dial);svgEl('circle',{r:210,fill:'#efe6cc',stroke:ink,'stroke-width':8},dial);svgEl('circle',{r:180,fill:'none',stroke:ink2,'stroke-width':2},dial);
  for(let i=0;i<=40;i++){const a=Math.PI*(0.8+1.4*i/40);const r1=i%10?165:150;svgEl('line',{x1:Math.cos(a)*r1,y1:Math.sin(a)*r1,x2:Math.cos(a)*180,y2:Math.sin(a)*180,stroke:ink,'stroke-width':i%10?2:5},dial);if(i%10==0)tx6(dial,String(i/10),Math.cos(a)*125,Math.sin(a)*125+10,30,ink);}
  tx6(dial,'TONELADAS',0,90,26,ink2);const needle=svgEl('path',{d:'M-6 0 L0 -160 L6 0Z',fill:RED},dial);svgEl('circle',{r:16,fill:ink},dial);
  const w=tx6(c,'3,5 TONELADAS',1400,935,44,GOLD);
  const OX=1920;svgEl('rect',{x:OX-200,y:960,width:2300,height:220,fill:'#5b4a33'},c);
  const bld=G(c);svgEl('rect',{x:OX+1050,y:240,width:300,height:720,fill:'#9c978a',stroke:ink,'stroke-width':4},bld);for(let r=0;r<11;r++){svgEl('line',{x1:OX+1050,y1:240+r*65.5,x2:OX+1350,y2:240+r*65.5,stroke:'#6e6a60','stroke-width':2},bld);for(let q=0;q<4;q++)svgEl('rect',{x:OX+1068+q*70,y:256+r*65.5,width:46,height:34,fill:'#5d6b6e'},bld);}tx6(bld,'PRÉDIO DE 11 ANDARES',OX+1200,215,24,'#efe6cc');
  const stack=svgEl('rect',{x:OX+700,y:960,width:110,height:0,fill:'#c98a4b',stroke:'#5a3a1d','stroke-width':3},c);const strp=svgEl('rect',{x:OX+700,y:960,width:110,height:0,fill:hatch6(c,'#efe6cc',22,0,.35)},c);
  const man=G(c);svgEl('circle',{cx:OX+560,cy:900,r:10,fill:'#efe6cc'},man);svgEl('rect',{x:OX+552,y:912,width:16,height:48,fill:'#efe6cc'},man);tx6(man,'1,8 M',OX+560,880,20,'#efe6cc');
  const hl=G(c,{opacity:0});svgEl('path',{d:`M${OX+880} 960 L${OX+880} 240 M${OX+866} 254 L${OX+880} 240 L${OX+894} 254`,stroke:RED,'stroke-width':5,fill:'none'},hl);tx6(hl,'≈ 33 M',OX+900,600,52,RED,'start','Libre Baskerville');tx6(hl,'NOTAS EMPILHADAS',OX+755,1030,22,'#efe6cc');
  const h1=hud(o.rotulo||'O QUE SAIU DO COFRE',70,60);const tv=o.valor?T(o.valor):b.t0+0.5;SFX.push({t:tv,type:'whoosh'});const th=o.altura?T(o.altura):null;if(th)SFX.push({t:th,type:'whoosh'});
  ITEMS.push(t=>{if(!film(t))return;const k=eo(P(t,tv,tv+3.2));const N=packs.length;
    packs.forEach((p,i)=>{const a=i/N*0.92;const d=P(k,a,a+0.08);p.setAttribute('opacity',d>0?1:0);p.style.transform=d>0&&d<1?`translateY(${-(1-eo(d))*120}px)`:'';});
    v.textContent=brl(k*(o.total||164000000));needle.setAttribute('transform',`rotate(${-126+k*0.875*252+(k<1&&k>0?Math.sin(t*20)*1.5:0)})`);
    w.style.opacity=P(t,tv+2.4,tv+3);n.style.opacity=P(t,tv+0.8,tv+1.3);
    const hk=th?eio(P(t,th,th+1.2)):0;cam6(c,960+hk*1920,540,1);const sk=th?eo(P(t,th+0.8,th+2.6)):0;stack.setAttribute('y',960-sk*720);stack.setAttribute('height',sk*720);strp.setAttribute('y',960-sk*720);strp.setAttribute('height',sk*720);hl.setAttribute('opacity',th?P(t,th+2.4,th+2.9):0);
    vis(h1,t,b.t0+0.3);});};

// ---------- 6. o calendário do fim de semana ----------
ANIMS.calendario=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#6d5a40'},c);for(let i=0;i<30;i++)svgEl('path',{d:`M-100 ${i*40} L2100 ${i*40+20}`,stroke:'#5f4e37','stroke-width':6,opacity:.5},c);
  const D=o.dias||[['SEXTA','05','18H · O EXPEDIENTE ACABA'],['SÁBADO','06','O CORTE DO PISO'],['DOMINGO','07','O COFRE FICA SOZINHO'],['SEGUNDA','08','08H20 · O BURACO']];
  const icons=[(g,x,y)=>{svgEl('circle',{cx:x,cy:y,r:34,fill:'#e6dcc0',stroke:ink,'stroke-width':3},g);svgEl('circle',{cx:x+16,cy:y-10,r:30,fill:'#efe6cc'},g);},
   (g,x,y)=>{const s=G(g,{transform:`translate(${x},${y})`});svgEl('circle',{r:34,fill:'#c9c3b4',stroke:ink,'stroke-width':3},s);for(let i=0;i<12;i++)svgEl('path',{d:`M${34*Math.cos(i*.52)} ${34*Math.sin(i*.52)} L${42*Math.cos(i*.52+.15)} ${42*Math.sin(i*.52+.15)}`,stroke:ink,'stroke-width':4},s);svgEl('circle',{r:6,fill:ink},s);},
   (g,x,y)=>{svgEl('rect',{x:x-30,y:y-6,width:60,height:46,rx:6,fill:'#c9a400',stroke:ink,'stroke-width':3},g);svgEl('path',{d:`M${x-18} ${y-6} L${x-18} ${y-26} A18 18 0 0 1 ${x+18} ${y-26} L${x+18} ${y-6}`,fill:'none',stroke:ink,'stroke-width':6},g);},
   (g,x,y)=>{svgEl('circle',{cx:x,cy:y,r:36,fill:'#efe6cc',stroke:RED,'stroke-width':5},g);svgEl('path',{d:`M${x} ${y} L${x} ${y-24} M${x} ${y} L${x+16} ${y+6}`,stroke:ink,'stroke-width':5},g);svgEl('path',{d:`M${x-34} ${y-30} l-10 -10 M${x+34} ${y-30} l10 -10`,stroke:RED,'stroke-width':6},g);}];
  const cols=D.map((d,i)=>{const x=150+i*420,rot=(hash(i+4)-.5)*5;const g=G(c,{transform:`rotate(${rot} ${x+180} 520)`,opacity:.4});
    svgEl('rect',{x:x+8,y:228,width:360,height:600,fill:'#3d3022',opacity:.5},g);svgEl('rect',{x,y:220,width:360,height:600,fill:'#efe6cc',stroke:ink,'stroke-width':3},g);
    for(let l=0;l<8;l++)svgEl('line',{x1:x+20,y1:620+l*24,x2:x+340,y2:620+l*24,stroke:'#cbbf9f','stroke-width':1.5},g);
    svgEl('rect',{x,y:220,width:360,height:90,fill:i==3?RED:ink2},g);for(let r=0;r<6;r++)svgEl('circle',{cx:x+40+r*56,cy:220,r:10,fill:'none',stroke:'#2a2116','stroke-width':5},g);
    tx6(g,d[0],x+180,282,36,'#efe6cc');tx6(g,d[1],x+180,470,140,ink,'middle','Libre Baskerville');tx6(g,'AGOSTO · 2005',x+180,520,22,ink2);icons[i%4](g,x+180,580);
    const nt=tx6(g,d[2],x+180,690,22,i==3?RED:ink,'middle','Special Elite');
    const X=svgEl('path',{d:`M${x+30} 250 L${x+330} 790 M${x+330} 250 L${x+30} 790`,stroke:RED,'stroke-width':9,'stroke-linecap':'round',opacity:.85},g);const XL=1240;X.style.strokeDasharray=`0 ${XL}`;
    return {g,nt,X,XL,x};});
  const rg=ring6(c,cols[3].x+180,470,190,130);
  const h1=hud(o.rotulo||'O FIM DE SEMANA',70,60);const ph=o.marcas||[];const ts=D.map((_,i)=>ph[i]?T(ph[i]):b.t0+0.6+i*1.3);ts.forEach(x=>SFX.push({t:x,type:'stamp'}));
  ITEMS.push(t=>{if(!film(t))return;cols.forEach((cc,i)=>{cc.g.setAttribute('opacity',t>=ts[i]?1:0.35);cc.nt.style.opacity=t>=ts[i]+0.3?1:0;if(i<3){const k=P(t,ts[i]+0.6,ts[i]+1.2);cc.X.style.strokeDasharray=`${k*cc.XL} ${cc.XL}`;}});
    rg(eo(P(t,ts[3]+0.4,ts[3]+1.2)));const z=eio(P(t,ts[3],ts[3]+1.4));cam6(c,lerp(960,cols[3].x+180,z),lerp(540,520,z),lerp(1,1.35,z));vis(h1,t,b.t0+0.3);});};

// ---------- 7. o caminhão-cegonha ----------
const BR6=[[-60,5.2],[-51.6,4.2],[-50,1.8],[-48.5,-1.4],[-44.3,-2.5],[-41.8,-2.9],[-38.5,-3.7],[-35.2,-5.5],[-34.8,-7.5],[-35.7,-9.6],[-37.3,-11.5],[-38.9,-13.4],[-39.2,-17.7],[-40.3,-20.3],[-41.9,-22.4],[-44.5,-23.3],[-47.9,-25.2],[-48.6,-28.5],[-50.7,-31],[-53.4,-33.7],[-55.6,-30.9],[-57.6,-30.2],[-53.8,-27.1],[-54.6,-25.5],[-55.4,-22.3],[-57.8,-20],[-58.2,-16.3],[-60.4,-13.5],[-65.3,-10],[-69.5,-11],[-73.9,-7.4],[-72.9,-5.2],[-70,-4.2],[-69.5,-1],[-66.8,1.2],[-63.4,2.2]];
const MG6=[[-51,-19.5],[-48,-15.2],[-46,-14.8],[-44,-14.3],[-41.5,-15.8],[-40.2,-17.8],[-41.8,-20.8],[-44.8,-22.8],[-46.6,-22.4],[-47.6,-20.6],[-50.9,-20]];
const CE6=[[-41.4,-2.9],[-38.5,-3.7],[-37.3,-4.8],[-38.6,-7.2],[-39.6,-7.8],[-41,-7.3],[-40.9,-5]];
ANIMS.cegonha=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:TEAL},c);for(let i=0;i<40;i++)svgEl('path',{d:`M${hash(i)*900} ${hash(i+5)*1080} q 20 -8 40 0 t 40 0`,stroke:'#8fb0ab','stroke-width':3,fill:'none',opacity:.6},c);
  const pj=([lo,la])=>[(lo+75)*21+10,(-la+6)*21+90];const poly=a=>'M'+a.map(p=>pj(p).join(' ')).join(' L')+'Z';
  svgEl('path',{d:poly(BR6),fill:'#4f6a66',opacity:.6,transform:'translate(8,8)'},c);svgEl('path',{d:poly(BR6),fill:PAPER,stroke:ink,'stroke-width':4},c);
  svgEl('path',{d:poly(CE6),fill:'#d9c48f',stroke:ink2,'stroke-width':2.5,'stroke-dasharray':'7 4'},c);svgEl('path',{d:poly(MG6),fill:'#d9c48f',stroke:ink2,'stroke-width':2.5,'stroke-dasharray':'7 4'},c);
  const [mx,my]=pj([-45.6,-18.4]);tx6(c,'MINAS GERAIS',mx,my,20);const [cx0,cy0]=pj([-39.9,-5.8]);tx6(c,'CEARÁ',cx0,cy0,18);tx6(c,'BRASIL',...pj([-54,-10]),40,ink2);
  const F=pj([-38.5,-3.7]);svgEl('circle',{cx:F[0],cy:F[1],r:11,fill:RED,stroke:'#efe6cc','stroke-width':3},c);tx6(c,'FORTALEZA',F[0]+18,F[1]-16,22,ink,'start');
  const R=[[-38.5,-3.7],[-39,-6.5],[-40.2,-9.5],[-40.9,-12.8],[-41.6,-15.6],[-42.6,-17.4],[-43.6,-18.6]].map(pj);
  const rd='M'+R.map(p=>p.join(' ')).join(' L');svgEl('path',{d:rd,fill:'none',stroke:'#5a432b','stroke-width':10,'stroke-linecap':'round','stroke-linejoin':'round',opacity:.4},c);
  const rt=svgEl('path',{d:rd,fill:'none',stroke:RED,'stroke-width':6,'stroke-linecap':'round','stroke-linejoin':'round'},c);const Lp=rt.getTotalLength();
  const dot=svgEl('circle',{cx:F[0],cy:F[1],r:12,fill:RED,stroke:'#efe6cc','stroke-width':3},c);const E=R[R.length-1];const rg=ring6(c,E[0],E[1],46,40);
  const pn=G(c);svgEl('rect',{x:1060,y:200,width:820,height:600,rx:10,fill:'#9db3ad',stroke:ink,'stroke-width':5},pn);
  const sv=svgEl('svg',{x:1060,y:200,width:820,height:600,viewBox:'0 0 880 640'},pn);svgEl('rect',{width:880,height:380,fill:grad6(sv,[[0,'#e9c98c'],[1,'#c9d4cc']])},sv);
  const hills=G(sv);for(let i=0;i<8;i++)svgEl('path',{d:`M${i*300-100} 380 Q ${i*300+50} ${260+hash(i)*60} ${i*300+200} 380Z`,fill:'#8fa07a'},hills);
  svgEl('rect',{y:380,width:880,height:260,fill:'#4a4740'},sv);const dashes=G(sv);for(let i=0;i<13;i++)svgEl('rect',{x:i*90,y:500,width:50,height:8,fill:'#efe6cc'},dashes);
  const poles=G(sv);for(let i=0;i<7;i++){svgEl('rect',{x:i*200,y:250,width:8,height:130,fill:'#5a432b'},poles);svgEl('rect',{x:i*200-20,y:250,width:48,height:6,fill:'#5a432b'},poles);}
  const tr=G(sv,{transform:'translate(170,0)'});svgEl('rect',{x:0,y:330,width:470,height:22,fill:'#7a1d16',stroke:ink,'stroke-width':3},tr);svgEl('rect',{x:0,y:250,width:470,height:10,fill:'#5a5a5a',stroke:ink,'stroke-width':2},tr);
  for(let i=0;i<=5;i++)svgEl('rect',{x:i*92,y:250,width:6,height:82,fill:'#5a5a5a'},tr);
  const CC=['#a3221a','#e8e0cc','#3f5f7a','#5c6b58','#c9a400','#e8e0cc','#7a6040','#3f5f7a','#a3221a','#5c6b58'];
  for(let i=0;i<10;i++){const up=i<5,x=10+(i%5)*92,y=up?212:292;svgEl('path',{d:`M${x} ${y+34} L${x} ${y+18} L${x+14} ${y+16} L${x+24} ${y} L${x+58} ${y} L${x+70} ${y+16} L${x+84} ${y+20} L${x+84} ${y+34}Z`,fill:CC[i],stroke:ink,'stroke-width':2},tr);svgEl('rect',{x:x+28,y:y+4,width:28,height:12,fill:'#cfd8d6'},tr);}
  svgEl('path',{d:'M470 352 L470 250 L560 250 L600 300 L620 310 L620 380 L470 380Z',fill:'#e8e0cc',stroke:ink,'stroke-width':3},tr);svgEl('path',{d:'M485 262 L550 262 L585 302 L485 302Z',fill:'#7fa3b0',stroke:ink,'stroke-width':2},tr);
  const whX=[40,130,330,420,520,585];const wh=whX.map(x=>{const w=G(tr);svgEl('circle',{r:28,fill:'#1d1a16'},w);svgEl('circle',{r:12,fill:'#8a8476'},w);svgEl('rect',{x:-3,y:-26,width:6,height:52,fill:'#1d1a16'},w);return w;});
  const pol=G(sv,{opacity:0});svgEl('path',{d:'M0 380 L0 345 L30 340 L55 318 L140 318 L170 340 L200 346 L200 380Z',fill:'#efe6cc',stroke:ink,'stroke-width':3},pol);svgEl('rect',{x:20,y:352,width:180,height:10,fill:'#2d4f7a'},pol);tx6(pol,'POLÍCIA',100,374,14,'#2d4f7a');
  const lB=svgEl('rect',{x:80,y:306,width:20,height:12,fill:'#2a6cff'},pol),lR=svgEl('rect',{x:100,y:306,width:20,height:12,fill:'#ff2a2a'},pol);[0,1].forEach(i=>{const w=G(pol,{transform:`translate(${45+i*115},385)`});svgEl('circle',{r:20,fill:'#1d1a16'},w);});
  const flash=svgEl('rect',{width:880,height:640,fill:'#2a6cff',opacity:0},sv);
  const stop=tx6(c,'PARADO PELA POLÍCIA',1470,870,36,RED);const cars=tx6(c,o.carros||'≈ 10 CARROS · PAGOS EM DINHEIRO',1470,170,28,'#efe6cc');
  const h1=hud(o.rotulo||'AGOSTO DE 2005 · FORTALEZA → MINAS GERAIS',70,60);const tp=o.parado?T(o.parado):b.t1-2;SFX.push({t:tp,type:'stamp'});SFX.push({t:tp-0.3,type:'alarm',d:1.4});
  ITEMS.push(t=>{if(!film(t))return;const k=eio(P(t,b.t0+0.6,tp));const p=rt.getPointAtLength(k*Lp);dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y);rt.setAttribute('stroke-dasharray',`${k*Lp} ${Lp}`);
    const t1=tp-1.2,v0=900;const o2=t<t1?(t-b.t0)*v0:(t1-b.t0)*v0+v0*1.4/2*(1-Math.pow(1-P(t,t1,tp+0.2),2));const vel=1-P(t,t1,tp+0.2);
    dashes.setAttribute('transform',`translate(${-(o2%90)},0)`);poles.setAttribute('transform',`translate(${-((o2*0.8)%200)},0)`);hills.setAttribute('transform',`translate(${-((o2*0.15)%300)},0)`);
    wh.forEach((w,i)=>w.setAttribute('transform',`translate(${whX[i]},392) rotate(${-o2*1.4})`));tr.setAttribute('transform',`translate(170,${vel>0.05?Math.sin(t*30)*1.5:0})`);
    const pk=eo(P(t,tp-0.6,tp+0.4));pol.setAttribute('opacity',pk);pol.setAttribute('transform',`translate(${lerp(-220,650,pk)},0)`);const bl=Math.floor(t*6)%2;lB.setAttribute('opacity',bl);lR.setAttribute('opacity',1-bl);flash.setAttribute('fill',bl?'#2a6cff':'#ff2a2a');flash.setAttribute('opacity',t>tp?0.08:0);
    rg(eo(P(t,tp,tp+0.8)));stop.style.opacity=P(t,tp+0.2,tp+0.6);cars.style.opacity=P(t,b.t0+0.8,b.t0+1.3);vis(h1,t,b.t0+0.3);});};

// ---------- 8. o quadro da investigação ----------
ANIMS.investigacao=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-60,y:-60,width:2040,height:1200,fill:'#5a3f24'},c);svgEl('rect',{x:20,y:20,width:1880,height:1040,fill:'#a6814f'},c);for(let i=0;i<900;i++)svgEl('circle',{cx:20+hash(i*11)*1880,cy:20+hash(i*13)*1040,r:1.5+hash(i)*2.5,fill:i%2?'#8a6a40':'#b8935f',opacity:.7},c);
  const pin=(x,y)=>{const g=G(c);svgEl('circle',{cx:x+2,cy:y+3,r:10,fill:'#000',opacity:.3},g);svgEl('circle',{cx:x,cy:y,r:10,fill:RED},g);svgEl('circle',{cx:x-3,cy:y-3,r:3,fill:'#ffb0a0'},g);return g;};
  const mp=G(c,{transform:'rotate(-4 1650 200)'});svgEl('rect',{x:1520,y:90,width:300,height:220,fill:'#d9c9a0',stroke:ink2,'stroke-width':2},mp);for(let i=0;i<6;i++)svgEl('line',{x1:1520,y1:110+i*36,x2:1820,y2:120+i*30,stroke:'#efe6cc','stroke-width':6},mp);svgEl('path',{d:'M1580 260 C 1640 200, 1700 220, 1760 150',stroke:RED,'stroke-width':5,'stroke-dasharray':'10 6',fill:'none'},mp);tx6(mp,'X',1765,160,34,RED);tx6(mp,'TÚNEL · 80 M',1670,300,18,ink);
  const pn=G(c,{transform:'rotate(5 260 190)'});svgEl('rect',{x:130,y:90,width:260,height:200,fill:'#f2e27a'},pn);tx6(pn,'R$ 164 MI',260,170,34,ink,'middle','Special Elite');tx6(pn,'3,5 T · NOTAS DE 50',260,220,18,ink,'middle','Special Elite');
  const pn2=G(c,{transform:'rotate(-6 1700 900)'});svgEl('rect',{x:1580,y:820,width:260,height:180,fill:'#f2e27a'},pn2);tx6(pn2,'CEGONHA → MG',1710,900,24,ink,'middle','Special Elite');tx6(pn2,'≈ 10 CARROS',1710,945,20,ink,'middle','Special Elite');
  [[260,95],[1670,95],[1710,825]].forEach(p=>pin(...p));
  const N=o.itens||[];const pos=[[960,250],[430,520],[1490,520],[700,840],[1230,840],[200,840],[1720,520]];
  const strings=[],cards=[];
  N.forEach((it,i)=>{if(i>0){const [x0,y0]=pos[0],[x,y]=pos[i];const mx=(x0+x)/2,my=Math.max(y0,y)+40;const s=svgEl('path',{d:`M${x0} ${y0-112} Q ${mx} ${my} ${x} ${y-112}`,fill:'none',stroke:RED,'stroke-width':4},c);const Ls=s.getTotalLength();s.style.strokeDasharray=`0 ${Ls}`;strings.push([s,Ls]);}});
  N.forEach((it,i)=>{const [x,y]=pos[i];const g=G(c,{opacity:0});const rot=(hash(i+2)-.5)*7;const card=G(g,{transform:`rotate(${rot} ${x} ${y})`});
    svgEl('rect',{x:x-136,y:y-116,width:280,height:250,fill:'#000',opacity:.3},card);svgEl('rect',{x:x-140,y:y-120,width:280,height:250,fill:'#f4efe0',stroke:'#cfc6b0','stroke-width':2},card);
    svgEl('rect',{x:x-118,y:y-100,width:236,height:160,fill:i==0?'#3a2c1d':'#6f6a5c'},card);
    if(i==0){svgEl('rect',{x:x-100,y:y-30,width:200,height:30,fill:'#2c2219',stroke:'#8c5b3a','stroke-width':3},card);for(let q=0;q<6;q++)svgEl('rect',{x:x-96+q*34,y:y-30,width:5,height:30,fill:'#8c5b3a'},card);svgEl('circle',{cx:x+60,cy:y-60,r:16,fill:GOLD,opacity:.7},card);}
    else{svgEl('circle',{cx:x,cy:y-40,r:34,fill:'#2f2b24'},card);svgEl('path',{d:`M${x-62} ${y+60} C ${x-58} ${y-4}, ${x+58} ${y-4}, ${x+62} ${y+60}Z`,fill:'#2f2b24'},card);tx6(card,'?',x,y-28,36,'#8a8476');}
    tx6(card,it[0],x,y+102,21,ink,'middle','Special Elite');
    let st=null;if(it[2]){st=G(c,{opacity:0});const sg=G(st,{transform:`rotate(-14 ${x+70} ${y-40})`});svgEl('rect',{x:x-5,y:y-70,width:150,height:56,fill:'#f4efe0',opacity:.6},sg);svgEl('rect',{x:x-5,y:y-70,width:150,height:56,fill:'none',stroke:RED,'stroke-width':6},sg);tx6(sg,it[2],x+70,y-30,34,RED);}
    const pp=pin(x,y-112);pp.setAttribute('opacity',0);
    cards.push({g,st,pp,x,y,t:typeof it[1]==='string'?T(it[1]):b.t0+it[1]});});
  cards.forEach(cd=>SFX.push({t:cd.t,type:'stamp'}));
  const h1=hud(o.rotulo||'OPERAÇÃO DA POLÍCIA FEDERAL',70,60);
  ITEMS.push(t=>{if(!film(t))return;let fx=960,fy=540,s=1.0;
    cards.forEach((cd,i)=>{const a=P(t,cd.t,cd.t+0.35);cd.g.setAttribute('opacity',a);cd.g.setAttribute('transform',`translate(0,${(1-eo(a))*-30})`);cd.pp.setAttribute('opacity',P(t,cd.t+0.3,cd.t+0.4));
      if(cd.st)cd.st.setAttribute('opacity',t>cd.t+0.7?1:0);if(i>0){const [sEl,Ls]=strings[i-1];const k=P(t,cd.t+0.2,cd.t+0.8);sEl.style.strokeDasharray=`${k*Ls} ${Ls}`;}
      const f=eio(P(t,cd.t-0.4,cd.t+0.3))*(1-eio(P(t,cd.t+1.8,cd.t+2.6)));if(f>0&&i>0){fx=lerp(fx,cd.x,f);fy=lerp(fy,cd.y,f);s=lerp(s,1.5,f);}});
    cam6(c,fx,fy,s);vis(h1,t,b.t0+0.3);});};

// ---------- 9. o que foi recuperado ----------
ANIMS.recuperado=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:PAPER},c);for(let i=0;i<60;i++)svgEl('line',{x1:0,y1:i*20,x2:1920,y2:i*20,stroke:'#a8956a','stroke-width':1,opacity:.5},c);
  tx6(c,'R$ 164 MILHÕES',960,150,60,ink,'middle','Libre Baskerville');tx6(c,'CADA PACOTE = R$ 1 MILHÃO',960,198,22,ink2);
  const hat=hatch6(c,'#3f6b2a',12,45,.9);
  const icons=[];const COLS=21;for(let i=0;i<164;i++){const col=i%COLS,row=Math.floor(i/COLS);const x=250+col*68,y=250+row*74;const g=G(c,{opacity:0});
    const r=svgEl('rect',{x,y,width:56,height:40,rx:3,fill:'#c98a4b',stroke:'#5a3a1d','stroke-width':2},g);svgEl('rect',{x:x+22,y,width:12,height:40,fill:'#efe6cc'},g);const q=tx6(c,'?',x+28,y+32,30,RED);q.setAttribute('opacity',0);icons.push({g,r,q});}
  const l1=tx6(c,'RECUPERADO',250,930,34,'#3f6b2a','start');const l1b=tx6(c,'ESTIMATIVAS: DE R$ 20 MI A R$ 60 MI',250,975,22,ink2,'start');
  const l2=tx6(c,'NUNCA ENCONTRADO: A MAIOR PARTE',1670,930,34,RED,'end');
  const h1=hud(o.rotulo||'ONDE FOI PARAR O DINHEIRO',70,60);const tr=o.rec?T(o.rec):b.t0+1.5;const tn=o.nunca?T(o.nunca):tr+2.5;SFX.push({t:b.t0+0.4,type:'whoosh'});SFX.push({t:tr,type:'stamp'});SFX.push({t:tn,type:'stamp'});
  ITEMS.push(t=>{if(!film(t))return;icons.forEach((ic,i)=>{const a=P(t,b.t0+0.3+i*0.008,b.t0+0.6+i*0.008);
      const gk=P(t,tr+i*0.03,tr+i*0.03+0.2);const nk=P(t,tn+(i-60)*0.01,tn+(i-60)*0.01+0.3);
      if(i<20){ic.g.setAttribute('opacity',a);ic.r.setAttribute('fill',gk>0.5?'#5d8a3f':'#c98a4b');}else if(i<60){ic.g.setAttribute('opacity',a);ic.r.setAttribute('fill',gk>0.5?hat:'#c98a4b');}else{ic.g.setAttribute('opacity',a*(1-0.75*nk));ic.q.setAttribute('opacity',nk);}});
    l1.style.opacity=l1b.style.opacity=P(t,tr+0.6,tr+1);l2.style.opacity=P(t,tn,tn+0.4);vis(h1,t,b.t0+0.3);});};

// ---------- 10. a fachada da "empresa de grama" ----------
ANIMS.fachada=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:760,fill:grad6(c,[[0,'#9fc0c4'],[1,'#e9dcb6']])},c);svgEl('circle',{cx:1650,cy:170,r:70,fill:'#fff1b8',opacity:.9},c);
  for(let i=0;i<5;i++){const x=-60+i*430;svgEl('rect',{x,y:200+hash(i)*80,width:380,height:500,fill:i==2?'none':'#cbbd98',stroke:i==2?'none':ink2,'stroke-width':3},c);if(i!=2)for(let r=0;r<4;r++)for(let q=0;q<3;q++)svgEl('rect',{x:x+40+q*110,y:260+hash(i)*80+r*100,width:60,height:60,fill:'#8fa3a0',stroke:ink2,'stroke-width':2},c);}
  const hx=660,hy=330;svgEl('rect',{x:hx,y:hy,width:600,height:370,fill:'#e6d4b0',stroke:ink,'stroke-width':4},c);svgEl('path',{d:`M${hx-30} ${hy} L${hx+300} ${hy-120} L${hx+630} ${hy}Z`,fill:'#a86a42',stroke:ink,'stroke-width':4},c);
  for(let i=0;i<14;i++)svgEl('line',{x1:hx-20+i*46,y1:hy-4,x2:hx+300,y2:hy-116,stroke:'#8c5232','stroke-width':2,opacity:.5},c);
  svgEl('rect',{x:hx+40,y:hy+150,width:150,height:220,fill:'#5a432b',stroke:ink,'stroke-width':3},c);const door=svgEl('rect',{x:hx+40,y:hy+150,width:150,height:220,fill:'#1d1610'},c);
  [[hx+260,hy+140],[hx+420,hy+140]].forEach(([x,y])=>{svgEl('rect',{x,y,width:130,height:110,fill:'#7fa3b0',stroke:ink,'stroke-width':3},c);svgEl('line',{x1:x+65,y1:y,x2:x+65,y2:y+110,stroke:ink,'stroke-width':3},c);svgEl('path',{d:`M${x} ${y} L${x+30} ${y} L${x+20} ${y+110} L${x} ${y+110}Z`,fill:'#c9b48a'},c);});
  const sg=G(c);svgEl('rect',{x:hx+60,y:hy+30,width:480,height:84,fill:'#3f6b2a',stroke:ink,'stroke-width':4},sg);tx6(sg,'GRAMA SINTÉTICA',hx+300,hy+82,40,'#efe6cc','middle','Libre Baskerville');for(let i=0;i<30;i++)svgEl('path',{d:`M${hx+64+i*16} ${hy+114} l4 -14 l4 14`,stroke:'#7fae4f','stroke-width':3,fill:'none'},sg);
  tx6(c,'Nº 1071',hx+520,hy+340,26,ink);
  svgEl('rect',{x:-100,y:700,width:2120,height:60,fill:'#c9c3b4',stroke:ink2,'stroke-width':2},c);svgEl('rect',{x:-100,y:760,width:2120,height:420,fill:'#4a4740'},c);for(let i=0;i<14;i++)svgEl('rect',{x:-100+i*160,y:900,width:90,height:10,fill:'#efe6cc'},c);
  for(let i=0;i<5;i++){const x=hx+230+i*70;svgEl('ellipse',{cx:x,cy:690,rx:30,ry:12,fill:'#4f7f36',stroke:ink,'stroke-width':2},c);svgEl('rect',{x:x-30,y:620,width:60,height:70,fill:'#5d9440',stroke:ink,'stroke-width':2},c);svgEl('ellipse',{cx:x,cy:620,rx:30,ry:12,fill:'#7fae4f',stroke:ink,'stroke-width':2},c);}
  const tk=G(c,{transform:'translate(1350,0)'});svgEl('path',{d:'M0 760 L0 640 L260 640 L260 560 L380 560 L440 640 L470 660 L470 760Z',fill:'#3f5f7a',stroke:ink,'stroke-width':4},tk);svgEl('path',{d:'M275 575 L370 575 L415 635 L275 635Z',fill:'#9fc0c4',stroke:ink,'stroke-width':2},tk);
  const sacks=[...Array(8)].map((_,i)=>{const s=svgEl('ellipse',{cx:30+(i%4)*58,cy:625-Math.floor(i/4)*36,rx:28,ry:20,fill:'#b8965a',stroke:ink,'stroke-width':2,opacity:0},tk);return s;});
  [80,370].forEach(x=>{const w=G(tk,{transform:`translate(${x},765)`});svgEl('circle',{r:42,fill:'#1d1a16'},w);svgEl('circle',{r:18,fill:'#8a8476'},w);});
  const men=[0,1].map(i=>{const g=G(c);svgEl('circle',{cx:0,cy:-150,r:22,fill:'#2a2116'},g);svgEl('path',{d:'M-26 -124 L26 -124 L30 -40 L-30 -40Z',fill:'#2a2116'},g);svgEl('rect',{x:-26,y:-40,width:20,height:60,fill:'#2a2116'},g);svgEl('rect',{x:6,y:-40,width:20,height:60,fill:'#2a2116'},g);const sk=svgEl('ellipse',{cx:0,cy:-178,rx:34,ry:22,fill:'#b8965a',stroke:ink,'stroke-width':2},g);return {g,sk};});
  const lbl=G(c,{opacity:0});svgEl('path',{d:'M1180 470 L1380 470 L1420 600',stroke:'#efe6cc','stroke-width':3,fill:'none'},lbl);svgEl('rect',{x:1130,y:430,width:250,height:44,fill:'#2a2116'},lbl);tx6(lbl,'SACOS DE TERRA',1255,460,22,GOLD);
  const h1=hud(o.rotulo||'RUA 25 DE MARÇO · MAIO–JULHO DE 2005',70,60);
  ITEMS.push(t=>{if(!film(t))return;const tt=t-b.t0;
    men.forEach((m,i)=>{const ph=((tt*0.22)+i*0.5)%1;const go=ph<0.5;const x=go?lerp(hx+115,1420,ph*2):lerp(1420,hx+115,(ph-0.5)*2);const by=Math.abs(Math.sin(tt*9+i))*6;
      m.g.setAttribute('transform',`translate(${x},${740-by}) scale(${go?1:-1},1)`);m.sk.setAttribute('opacity',go?1:0);});
    const nS=Math.floor(tt*0.9);sacks.forEach((s,i)=>s.setAttribute('opacity',i<nS?1:0));door.setAttribute('opacity',0.6+0.4*Math.sin(tt));
    lbl.setAttribute('opacity',P(t,b.t0+2.5,b.t0+3));cam6(c,lerp(960,1060,P(t,b.t0,b.t1)),lerp(540,520,P(t,b.t0,b.t1)),lerp(1,1.08,P(t,b.t0,b.t1)));vis(h1,t,b.t0+0.3);});};

// ---------- 11. dentro do túnel (perspectiva) ----------
ANIMS.tunel_dentro=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#0e0b08'},c);
  const VX=960,VY=560,NF=16,SP=1;const fr=[...Array(NF)].map(()=>{const g=G(c);const panel={top:svgEl('path',{fill:'#5f6a6e'},g),bot:svgEl('path',{fill:'#6a5236'},g),l:svgEl('path',{fill:'#556064'},g),r:svgEl('path',{fill:'#4c565a'},g)};
    const tim=svgEl('path',{fill:'none',stroke:'#8c5b3a','stroke-linejoin':'round'},g);const bulb=svgEl('circle',{fill:'#fff1b8'},g);const glow=svgEl('circle',{fill:rgrad6(c,'#ffd36b')},g);return {g,panel,tim,bulb,glow};});
  const rope=svgEl('path',{fill:'none',stroke:'#d9c9a0','stroke-width':3},c);const cable=svgEl('path',{fill:'none',stroke:'#16110c','stroke-width':4},c);
  const lb=tx6(world,o.legenda||'≈ 70 CM DE LARGURA · 80 METROS',960,1010,30,'#efe6cc');
  const h1=hud(o.rotulo||'DENTRO DO TÚNEL',70,60);SFX.push({t:b.t0+0.2,type:'rumble',d:Math.min(6,b.t1-b.t0)});
  const W0=520,H0=560;const rect=z=>{const s=1/z;return [VX-W0*s,VY-H0*s,VX+W0*s,VY+H0*s];};
  ITEMS.push(t=>{if(!film(t))return;const tt=(t-b.t0)*(o.vel||0.9);const base=tt%SP;
    const R=[];for(let i=0;i<NF;i++){R.push(rect(0.55+(i+1-base)*SP*0.55));}
    for(let i=NF-1;i>=0;i--){const f=fr[NF-1-i];const a=R[i],bb=i>0?R[i-1]:rect(0.3);
      const [x0,y0,x1,y1]=a,[X0,Y0,X1,Y1]=bb;f.panel.top.setAttribute('d',`M${X0} ${Y0} L${X1} ${Y0} L${x1} ${y0} L${x0} ${y0}Z`);f.panel.bot.setAttribute('d',`M${X0} ${Y1} L${X1} ${Y1} L${x1} ${y1} L${x0} ${y1}Z`);
      f.panel.l.setAttribute('d',`M${X0} ${Y0} L${x0} ${y0} L${x0} ${y1} L${X0} ${Y1}Z`);f.panel.r.setAttribute('d',`M${X1} ${Y0} L${x1} ${y0} L${x1} ${y1} L${X1} ${Y1}Z`);
      const dk=Math.min(1,(i+1-base)/NF);const sh=1-dk*0.85;[f.panel.top,f.panel.bot,f.panel.l,f.panel.r].forEach(p=>p.setAttribute('opacity',sh));
      const sw=Math.max(1,(x1-x0)*0.035);f.tim.setAttribute('d',`M${x0+sw/2} ${y1} L${x0+sw/2} ${y0+sw/2} L${x1-sw/2} ${y0+sw/2} L${x1-sw/2} ${y1}`);f.tim.setAttribute('stroke-width',sw);f.tim.setAttribute('opacity',sh);
      const on=(i+Math.floor(tt/SP))%2==0;const bx=(x0+x1)/2,by=y0+(y1-y0)*0.07;f.bulb.setAttribute('cx',bx);f.bulb.setAttribute('cy',by);f.bulb.setAttribute('r',on?Math.max(1,(x1-x0)*0.012):0);
      f.glow.setAttribute('cx',bx);f.glow.setAttribute('cy',by);f.glow.setAttribute('r',on?(x1-x0)*0.22:0);f.glow.setAttribute('opacity',(0.5+0.3*hash(Math.floor(t*10)+i))*sh);}
    const fl=R[NF-1];rope.setAttribute('d',`M${VX-260} 1080 Q ${VX-120} ${VY+200} ${(fl[0]+fl[2])/2-10} ${fl[3]}`);cable.setAttribute('d',`M${VX+200} -20 Q ${VX+80} ${VY-260} ${(fl[0]+fl[2])/2+10} ${fl[1]+4}`);
    world.style.transform=`translate(${Math.sin(t*1.7)*6}px,${Math.sin(t*2.3)*5}px)`;lb.style.opacity=P(t,b.t0+1,b.t0+1.6);vis(h1,t,b.t0+0.3);});};

// ---------- 12. a planta do cofre ----------
ANIMS.planta=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#1f3a5a'},c);for(let i=0;i<60;i++){svgEl('line',{x1:i*40,y1:0,x2:i*40,y2:1080,stroke:'#2f5277','stroke-width':1},c);svgEl('line',{x1:0,y1:i*40,x2:1920,y2:i*40,stroke:'#2f5277','stroke-width':1},c);}
  const L='#dbe8f5';const wall=(d,w=6)=>svgEl('path',{d,stroke:L,'stroke-width':w,fill:'none','stroke-linejoin':'square'},c);
  wall('M300 180 L1620 180 L1620 900 L300 900Z',10);wall('M300 420 L900 420 M1020 420 L1620 420');wall('M700 180 L700 420 M1150 180 L1150 420');wall('M300 640 L760 640 M760 640 L760 900');
  const V=[1040,540,1500,860];wall(`M${V[0]} ${V[1]} L${V[2]} ${V[1]} L${V[2]} ${V[3]} L${V[0]} ${V[3]}Z`,22);
  for(let i=0;i<4;i++)svgEl('rect',{x:V[0]+40+i*110,y:V[1]+60,width:80,height:240,fill:'none',stroke:L,'stroke-width':2,'stroke-dasharray':'8 6'},c);
  tx6(c,'CAIXA-FORTE',(V[0]+V[2])/2,V[1]-20,26,L);tx6(c,'CORREDOR',960,470,20,L);tx6(c,'RECEPÇÃO',500,320,20,L);tx6(c,'SALA DE CONFERÊNCIA',925,320,20,L);tx6(c,'GARAGEM',530,780,20,L);tx6(c,'TÉRREO · ESQUEMA',1460,150,20,L);
  const ic=(f)=>{const g=G(c,{opacity:0});f(g);return g;};
  const cams=[[320,200,45],[1600,440,135],[1040,560,40],[780,660,-30]].map(([x,y,a])=>ic(g=>{svgEl('path',{d:`M${x} ${y} L${x+260*Math.cos((a-18)*Math.PI/180)} ${y+260*Math.sin((a-18)*Math.PI/180)} L${x+260*Math.cos((a+18)*Math.PI/180)} ${y+260*Math.sin((a+18)*Math.PI/180)}Z`,fill:GOLD,opacity:.2},g);svgEl('rect',{x:x-14,y:y-10,width:28,height:20,fill:GOLD},g);}));
  const als=[[680,430],[1200,430],[1500,540]].map(([x,y])=>ic(g=>{svgEl('path',{d:`M${x-16} ${y+10} Q ${x-16} ${y-20} ${x} ${y-22} Q ${x+16} ${y-20} ${x+16} ${y+10}Z`,fill:'#ff6a4a'},g);svgEl('circle',{cx:x,cy:y+14,r:5,fill:'#ff6a4a'},g);}));
  const sns=[[1100,700],[1270,800],[1440,640]].map(([x,y])=>ic(g=>{svgEl('circle',{cx:x,cy:y,r:9,fill:'#7fe0ff'},g);[20,34].forEach(r=>svgEl('circle',{cx:x,cy:y,r,fill:'none',stroke:'#7fe0ff','stroke-width':2,opacity:.6},g));}));
  const X=ic(g=>{svgEl('path',{d:`M${V[0]+40} ${V[1]+40} L${V[2]-40} ${V[3]-40} M${V[2]-40} ${V[1]+40} L${V[0]+40} ${V[3]-40}`,stroke:RED,'stroke-width':12,'stroke-linecap':'round'},g);});
  const tl=svgEl('path',{d:`M200 1080 C 500 1000, 900 980, ${(V[0]+V[2])/2} ${(V[1]+V[3])/2}`,fill:'none',stroke:RED,'stroke-width':8,'stroke-dasharray':'18 10'},c);const TL=tl.getTotalLength();tl.setAttribute('opacity',0);
  const leg=G(world,{transform:'translate(70,940)'});[['CÂMERAS',GOLD],['ALARMES','#ff6a4a'],['SENSORES','#7fe0ff']].forEach(([n,cl],i)=>{svgEl('rect',{x:i*240,y:0,width:22,height:22,fill:cl},leg);tx6(leg,n,i*240+34,19,20,L,'start');});
  const tc=o.cofre?T(o.cofre):b.t0+0.6,tcam=o.cameras?T(o.cameras):tc+1,tal=o.alarmes?T(o.alarmes):tcam+1,tsn=o.sensores?T(o.sensores):tal+1;[tc,tcam,tal,tsn].forEach(x=>SFX.push({t:x,type:'stamp'}));
  const h1=hud(o.rotulo||'O MAPA DO COFRE',70,60);
  ITEMS.push(t=>{if(!film(t))return;X.setAttribute('opacity',P(t,tc,tc+0.3));cams.forEach((g,i)=>g.setAttribute('opacity',P(t,tcam+i*0.15,tcam+i*0.15+0.3)));als.forEach((g,i)=>g.setAttribute('opacity',P(t,tal+i*0.15,tal+i*0.15+0.3)));sns.forEach((g,i)=>g.setAttribute('opacity',P(t,tsn+i*0.15,tsn+i*0.15+0.3)));
    const k=eio(P(t,tsn+0.8,tsn+2.6));tl.setAttribute('opacity',k>0?1:0);tl.setAttribute('stroke-dasharray',`${k*TL} ${TL}`);
    cam6(c,lerp(960,1180,P(t,b.t0,b.t1)),lerp(540,600,P(t,b.t0,b.t1)),lerp(1,1.12,P(t,b.t0,b.t1)));vis(h1,t,b.t0+0.3);});};

// ---------- 13. o pacote de notas usadas ----------
ANIMS.pacote=function(b,o,idx){const {world,hud,film}=animBase(b);const c=G(world);
  svgEl('rect',{x:-100,y:-100,width:2120,height:1280,fill:'#3a2c1d'},c);for(let i=0;i<40;i++)svgEl('path',{d:`M-100 ${i*30+hash(i)*10} C 600 ${i*30+20}, 1300 ${i*30-10}, 2100 ${i*30+8}`,stroke:'#4a3826','stroke-width':4,fill:'none',opacity:.6},c);
  const notes=[...Array(9)].map((_,i)=>{const g=G(c);svgEl('rect',{x:-330,y:-160,width:660,height:320,rx:8,fill:i%2?'#d9a35e':'#d29a52',stroke:'#6b4318','stroke-width':3},g);svgEl('rect',{x:-310,y:-140,width:620,height:280,rx:6,fill:'none',stroke:'#a86f2c','stroke-width':2},g);
    for(let q=0;q<7;q++)svgEl('path',{d:`M-300 ${-120+q*40} C -100 ${-140+q*40}, 100 ${-100+q*40}, 300 ${-120+q*40}`,stroke:'#b97d38','stroke-width':1.5,fill:'none',opacity:.6},g);
    svgEl('circle',{cx:-160,cy:0,r:90,fill:'none',stroke:'#a86f2c','stroke-width':3},g);tx6(g,'50',230,-80,64,'#6b3d14','middle','Libre Baskerville');tx6(g,'50',-250,120,40,'#6b3d14','middle','Libre Baskerville');
    const wo=svgEl('path',{d:'M120 160 L200 130 L260 160Z',fill:'#3a2c1d',opacity:hash(i)>.4?.5:0},g);return g;});
  const band=G(c);svgEl('rect',{x:-70,y:-175,width:140,height:350,fill:'#efe6cc',stroke:'#a8956a','stroke-width':3},band);tx6(band,'100 × R$ 50',0,-20,22,ink);tx6(band,'R$ 5.000',0,20,30,ink,'middle','Libre Baskerville');
  const lens=G(c,{opacity:0});svgEl('circle',{r:120,fill:'#ffffff',opacity:.12,stroke:'#2a2116','stroke-width':14},lens);svgEl('rect',{x:80,y:80,width:40,height:150,rx:12,fill:'#2a2116',transform:'rotate(-45 100 100)'},lens);tx6(lens,'Nº ?????',0,10,30,RED);
  const st=G(c,{opacity:0,transform:'rotate(-10 1300 800)'});svgEl('rect',{x:1000,y:740,width:600,height:110,fill:'none',stroke:RED,'stroke-width':8},st);tx6(st,'IMPOSSÍVEL DE RASTREAR',1300,810,40,RED);
  const lb=tx6(c,'NOTAS USADAS · RECOLHIDAS PARA CONFERÊNCIA',960,120,26,'#efe6cc');
  const h1=hud(o.rotulo||'O DINHEIRO DO COFRE',70,60);const tl=o.lupa?T(o.lupa):b.t0+1.5,ts=o.carimbo?T(o.carimbo):tl+1.5;SFX.push({t:ts,type:'stamp'});SFX.push({t:b.t0+0.4,type:'whoosh'});
  ITEMS.push(t=>{if(!film(t))return;const k=eo(P(t,b.t0+0.3,b.t0+1.6));notes.forEach((g,i)=>{const a=(i-4)*5*k+(hash(i)-.5)*3;g.setAttribute('transform',`translate(${960+(i-4)*18*k},${560+(i-4)*6*k}) rotate(${a})`);});
    band.setAttribute('transform',`translate(${960+(1-k)*-600},560) rotate(${-3})`);const lk=P(t,tl,tl+0.4);lens.setAttribute('opacity',lk);lens.setAttribute('transform',`translate(${lerp(760,1180,eio(P(t,tl,tl+2.5)))},${lerp(420,640,eio(P(t,tl,tl+2.5)))})`);
    st.setAttribute('opacity',t>ts?1:0);lb.style.opacity=P(t,b.t0+0.6,b.t0+1);cam6(c,960,540,lerp(1,1.08,P(t,b.t0,b.t1)));vis(h1,t,b.t0+0.3);});};
