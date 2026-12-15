// ===== Animações 2D: Chernobyl =====
const ctx_=(world,t,x,y,sz=28,fill,anchor)=>{const e=svgEl('text',{x,y,'font-family':'Courier Prime','font-weight':700,'font-size':sz,fill:fill||ink,'letter-spacing':4,'text-anchor':anchor||'middle'},world);e.textContent=t;return e;};
// corte do reator: barras de controle descendo, medidor de potência disparando, explosão opcional
ANIMS.reator=function(b,o,idx){const {s,world,hud,film}=animBase(b);
  svgEl('rect',{x:560,y:300,width:800,height:560,fill:'#8c7b5e',stroke:ink,'stroke-width':5},world);
  svgEl('rect',{x:600,y:340,width:720,height:480,fill:'#3a3128'},world);
  for(let i=0;i<11;i++)svgEl('rect',{x:630+i*64,y:350,width:22,height:460,fill:'#5e5243'},world);
  const glow=svgEl('rect',{x:600,y:340,width:720,height:480,fill:'#ff8a2a',opacity:0},world);
  const rods0=0;const rods=[...Array(10)].map((_,i)=>{const g=svgEl('g',{},world);svgEl('rect',{x:660+i*64,y:-200,width:26,height:420,fill:'#c9c3b4',stroke:ink,'stroke-width':3},g);svgEl('rect',{x:660+i*64,y:220,width:26,height:60,fill:'#1d1a16',stroke:ink,'stroke-width':3},g);return g;});
  ctx_(world,'BARRAS DE CONTROLE',960,120,26,'#e4ecea');ctx_(world,'PONTA DE GRAFITE',1500,300,22,'#e4ecea','start');svgEl('path',{d:'M1490 292 L1300 300',stroke:'#e4ecea','stroke-width':2},world);
  svgEl('rect',{x:120,y:300,width:300,height:560,fill:'#e8e0cc',stroke:ink,'stroke-width':4},world);ctx_(world,'POTÊNCIA',270,350,26);
  const bar=svgEl('rect',{x:220,y:820,width:100,height:0,fill:'#a3221a'},world);const val=svgEl('text',{x:270,y:900,'text-anchor':'middle','font-family':'Libre Baskerville','font-weight':700,'font-size':46,fill:'#e4ecea'},world);
  const flash=svgEl('rect',{x:0,y:0,width:1920,height:1080,fill:'#fff3d6',opacity:0},world);
  const h1=hud(o.rotulo||'26 ABR 1986 · 01:23:40 · AZ-5',70,60);const tz=o.az?T(o.az):b.t0+1;const tx=o.explode?T(o.explode):null;
  SFX.push({t:tz,type:'hit'});if(tx)SFX.push({t:tx,type:'boom'});
  ITEMS.push(t=>{if(!film(t))return;const k0=eio(P(t,tz,tz+(o.desce||6)));const k=o.sobe?1-k0:k0;rods.forEach(r=>r.setAttribute('transform',`translate(0,${k*230})`));
    const pw=o.sobe?0.06+0.04*k0:o.explode?Math.min(1,0.08+Math.pow(P(t,tz+0.5,tx||tz+3),2)*0.92):0.08+0.1*P(t,b.t0,tz);bar.setAttribute('y',820-pw*440);bar.setAttribute('height',pw*440);val.textContent=o.explode?(pw>0.95?'×100':Math.round(pw*100)+'%'):Math.round(pw*100)+'%';
    glow.setAttribute('opacity',0.6*pw);const f=tx?P(t,tx,tx+0.15)*(1-P(t,tx+0.3,tx+1.6)):0;flash.setAttribute('opacity',f);
    world.style.transformOrigin='960px 540px';world.style.transform=`translate(${tx&&t>tx?(hash(Math.floor(t*25))-.5)*14*(1-P(t,tx,tx+2)):0}px,0) scale(${lerp(1,1.05,P(t,b.t0,b.t1))})`;vis(h1,t,b.t0+0.3);});};
// a nuvem radioativa sobre a Europa
ANIMS.nuvem=function(b,o,idx){const {s,world,hud,film}=animBase(b);
  svgEl('rect',{x:0,y:0,width:1920,height:1080,fill:'#6d8f8a'},world);
  svgEl('path',{d:'M200 1080 L240 760 C 300 640, 420 600, 520 620 C 600 520, 700 560, 760 500 C 800 420, 760 340, 820 300 C 900 240, 980 300, 1000 380 C 1040 300, 1080 180, 1160 140 C 1260 100, 1320 200, 1300 300 C 1360 260, 1500 240, 1920 240 L1920 1080Z',fill:'#b9a47a',stroke:ink,'stroke-width':4},world);
  const pt=(x,y,n,c)=>{svgEl('circle',{cx:x,cy:y,r:9,fill:c||ink},world);ctx_(world,n,x,y-22,22);};
  const C={x:1420,y:700};pt(C.x,C.y,'CHERNOBYL','#a3221a');pt(1080,330,'FORSMARK (SUÉCIA)');pt(1480,800,'KIEV');pt(1600,420,'MOSCOU');pt(820,700,'ALEMANHA');
  const blobs=[...Array(14)].map((_,i)=>svgEl('ellipse',{cx:C.x,cy:C.y,rx:0,ry:0,fill:'rgba(120,150,60,.22)',stroke:'rgba(90,120,40,.4)','stroke-width':2},world));
  const h1=hud(o.rotulo||'26 ABR – 2 MAI 1986 · A NUVEM',70,60);SFX.push({t:b.t0+0.6,type:'whoosh'});
  ITEMS.push(t=>{if(!film(t))return;const tq=Math.floor(t*12)/12;blobs.forEach((e,i)=>{const k=eio(P(tq,b.t0+0.4+i*0.25,b.t0+3+i*0.3));const ang=-2.3+(hash(i)-.5)*1.4,dist=k*(250+hash(i+3)*480);
      e.setAttribute('cx',C.x+Math.cos(ang)*dist);e.setAttribute('cy',C.y+Math.sin(ang)*dist*0.8);e.setAttribute('rx',k*(90+hash(i+7)*90));e.setAttribute('ry',k*(60+hash(i+9)*50));});vis(h1,t,b.t0+0.3);});};
// zona de exclusão: círculo de 30 km
ANIMS.zona=function(b,o,idx){const {s,world,hud,film}=animBase(b);
  svgEl('rect',{x:0,y:0,width:1920,height:1080,fill:'#b9a47a'},world);
  svgEl('path',{d:'M1100 0 C 1060 200, 1160 380, 1080 560 C 1020 700, 1120 880, 1060 1080',fill:'none',stroke:'#6d8f8a','stroke-width':26},world);ctx_(world,'RIO PRIPYAT',1180,140,20);
  svgEl('path',{d:'M0 300 C 400 330, 700 260, 1920 330',fill:'none',stroke:ink2,'stroke-width':3,'stroke-dasharray':'14 8'},world);ctx_(world,'BIELORRÚSSIA',260,270,22);ctx_(world,'UCRÂNIA',260,370,22);
  const pt=(x,y,n,c)=>{svgEl('circle',{cx:x,cy:y,r:11,fill:c||ink},world);ctx_(world,n,x+20,y+8,24,ink,'start');};
  pt(1000,540,'USINA','#a3221a');pt(1060,470,'PRIPYAT');pt(1180,700,'CHERNOBYL');svgEl('path',{d:'M1200 900 L1250 1040',stroke:ink,'stroke-width':3,'marker-end':''},world);ctx_(world,'↓ KIEV (100 KM)',1270,1030,22,ink,'start');
  const ring=svgEl('circle',{cx:1000,cy:540,r:0,fill:'rgba(163,34,26,.14)',stroke:'#a3221a','stroke-width':6,'stroke-dasharray':'20 10'},world);const lbl=ctx_(world,'ZONA DE EXCLUSÃO · 30 KM',1000,150,30,'#7a1d16');
  const h1=hud(o.rotulo||'MAIO 1986',70,60);if(!o.semAnel)SFX.push({t:b.t0+0.8,type:'hit'});
  if(o.semAnel){ring.style.display='none';lbl.style.display='none';}
  ITEMS.push(t=>{if(!film(t))return;const k=eo(P(t,b.t0+0.6,b.t0+2.4));ring.setAttribute('r',k*360);lbl.style.opacity=P(t,b.t0+1.8,b.t0+2.4);
    world.style.transformOrigin='1000px 540px';world.style.transform=`scale(${lerp(1.15,1,P(t,b.t0,b.t1))})`;vis(h1,t,b.t0+0.3);});};
// relógio digital da sala de controle
ANIMS.relogio=function(b,o,idx){const {s,world,hud,film}=animBase(b);
  svgEl('rect',{x:0,y:0,width:1920,height:1080,fill:'#141a18'},world);
  svgEl('rect',{x:460,y:330,width:1000,height:300,rx:18,fill:'#0a0d0c',stroke:'#3d4a46','stroke-width':6},world);
  const tx=svgEl('text',{x:960,y:540,'text-anchor':'middle','font-family':'Courier Prime','font-weight':700,'font-size':180,fill:'#ff4a2a','letter-spacing':10},world);
  const sub=ctx_(world,o.sub||'26.04.1986',960,720,40,'#c9c3b4');const s0=o.inicio||(1*3600+23*60+35);
  const h1=hud(o.rotulo||'SALA DE CONTROLE · REATOR 4',70,60);
  ITEMS.push(t=>{if(!film(t))return;const sec=s0+Math.floor(Math.max(0,t-b.t0)*(o.vel!=null?o.vel:1));const hh=Math.floor(sec/3600),mm=Math.floor(sec%3600/60),ss=sec%60;
    tx.textContent=`${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}:${String(ss).padStart(2,'0')}`;tx.setAttribute('opacity',(Math.floor(t*4)%2||t-b.t0<1.5)?1:0.85);vis(h1,t,b.t0+0.3);});};
