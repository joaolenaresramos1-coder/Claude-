// ===== Animações 2D: Guerra Fria =====
const gtxt=(world,t,x,y,sz=28,fill)=>{const e=svgEl('text',{x,y,'font-family':'Courier Prime','font-weight':700,'font-size':sz,fill:fill||ink,'letter-spacing':4,'text-anchor':'middle'},world);e.textContent=t;return e;};
// mapa esquemático da Europa com a cortina de ferro descendo do Báltico ao Adriático
ANIMS.cortina=function(b,o,idx){const {s,world,hud,film}=animBase(b);
  svgEl('path',{d:'M300 180 C 420 120, 620 160, 760 120 C 880 90, 1000 150, 1120 110 C 1300 60, 1500 120, 1700 90 L1760 1000 C 1500 980, 1300 1020, 1100 960 C 900 1000, 700 940, 500 990 C 380 960, 300 900, 260 760 C 220 560, 280 380, 300 180Z',fill:'#b9a47a',stroke:ink,'stroke-width':4},world);
  svgEl('path',{d:'M760 120 C 820 200, 760 260, 860 300 C 960 330, 1000 220, 1120 110',fill:'#6d8f8a',stroke:ink,'stroke-width':3},world);
  svgEl('path',{d:'M880 980 C 860 860, 960 800, 1000 700 C 1030 820, 1000 920, 1040 1000',fill:'#6d8f8a',stroke:ink,'stroke-width':3},world);
  gtxt(world,'OCIDENTE',560,560,40);gtxt(world,'BLOCO SOVIÉTICO',1380,560,40,'#7a1d16');gtxt(world,'BÁLTICO',940,250,22);gtxt(world,'ADRIÁTICO',960,900,22);
  const ln=svgEl('path',{d:'M900 300 C 930 420, 880 520, 940 620 C 990 720, 930 800, 980 880',fill:'none',stroke:'#a3221a','stroke-width':12,'stroke-linecap':'round'},world);const Lp=ln.getTotalLength();
  const ln2=svgEl('path',{d:'M900 300 C 930 420, 880 520, 940 620 C 990 720, 930 800, 980 880',fill:'none',stroke:'#2a1e16','stroke-width':4,'stroke-dasharray':'2 14'},world);
  const red=svgEl('rect',{x:960,y:120,width:820,height:900,fill:'#a3221a',opacity:0},world);
  const h1=hud(o.rotulo||'1946 · A CORTINA DE FERRO',70,60);SFX.push({t:b.t0+0.6,type:'scribble',d:2.5});
  ITEMS.push(t=>{if(!film(t))return;const k=eio(P(Math.floor(t*12)/12,b.t0+0.5,b.t0+3.2));ln.style.strokeDasharray=`${Lp*k} ${Lp}`;ln2.style.opacity=k;red.setAttribute('opacity',0.18*P(t,b.t0+2.8,b.t0+3.8));
    world.style.transformOrigin='960px 540px';world.style.transform=`scale(${lerp(1,1.06,P(t,b.t0,b.t1))})`;vis(h1,t,b.t0+0.3);});};
// ponte aérea: aviões cruzando até Berlim, contador de toneladas
ANIMS.ponte=function(b,o,idx){const {s,world,hud,film}=animBase(b);
  svgEl('path',{d:'M0 0 L1920 0 L1920 1080 L0 1080Z',fill:'#b9a47a'},world);
  const zone=svgEl('path',{d:'M980 80 C 1300 60, 1700 120, 1920 100 L1920 1000 C 1600 1020, 1300 960, 1020 1000 C 1080 760, 940 480, 980 80Z',fill:'#a98f62',stroke:ink,'stroke-width':4},world);
  gtxt(world,'ZONA SOVIÉTICA',1500,180,30,'#7a1d16');gtxt(world,'ALEMANHA OCIDENTAL',470,180,30);
  svgEl('circle',{cx:1440,cy:520,r:46,fill:'#e8e0cc',stroke:'#a3221a','stroke-width':6},world);gtxt(world,'BERLIM',1440,610,30);
  const bases=[[420,360],[360,600],[480,820]];bases.forEach(([x,y])=>{svgEl('circle',{cx:x,cy:y,r:10,fill:ink},world);svgEl('path',{d:`M${x} ${y} L1440 520`,stroke:ink2,'stroke-width':3,'stroke-dasharray':'10 10',fill:'none'},world);});
  const planes=[...Array(9)].map((_,i)=>{const g=svgEl('g',{},world);svgEl('path',{d:'M-30 0 L30 0 M0 -24 L0 24 M-22 0 L-30 -12 M-22 0 L-30 12',stroke:ink,'stroke-width':6,'stroke-linecap':'round'},g);svgEl('path',{d:'M-34 0 L36 0',stroke:ink,'stroke-width':10,'stroke-linecap':'round'},g);return {g,i,base:bases[i%3]};});
  const cnt=svgEl('text',{x:1440,y:860,'text-anchor':'middle','font-family':'Libre Baskerville','font-weight':700,'font-size':76,fill:ink},world);const sub=gtxt(world,'TONELADAS DE SUPRIMENTOS',1440,920,26);
  const h1=hud(o.rotulo||'1948–1949 · A PONTE AÉREA',70,60);SFX.push({t:b.t0+0.5,type:'whoosh'});
  ITEMS.push(t=>{if(!film(t))return;const tq=Math.floor(t*12)/12;planes.forEach(p=>{const ph=((tq-b.t0)*0.28+p.i/9)%1;const [x0,y0]=p.base;const x=lerp(x0,1440,ph),y=lerp(y0,520,ph);const a=Math.atan2(520-y0,1440-x0)*180/Math.PI;
      p.g.setAttribute('transform',`translate(${x},${y}) rotate(${a}) scale(${0.9})`);p.g.setAttribute('opacity',Math.min(1,ph*6,(1-ph)*6));});
    const k=eio(P(t,b.t0+0.6,b.t1-0.6));cnt.textContent=Math.round(k*2326406).toLocaleString('pt-BR');vis(h1,t,b.t0+0.3);});};
// Cuba e o alcance dos mísseis
ANIMS.cuba=function(b,o,idx){const {s,world,hud,film}=animBase(b);
  svgEl('path',{d:'M0 0 L1920 0 L1920 1080 L0 1080Z',fill:'#6d8f8a'},world);
  svgEl('path',{d:'M0 0 L1500 0 C 1480 120, 1380 220, 1300 300 C 1240 360, 1180 340, 1150 420 C 1120 520, 1060 600, 1010 560 C 960 520, 990 420, 940 380 C 820 300, 600 340, 400 330 C 250 320, 100 360, 0 400Z',fill:'#b9a47a',stroke:ink,'stroke-width':4},world);
  svgEl('path',{d:'M760 700 C 900 650, 1100 660, 1250 700 C 1400 740, 1550 760, 1640 820 C 1560 840, 1420 800, 1280 790 C 1100 770, 900 760, 760 700Z',fill:'#b9a47a',stroke:ink,'stroke-width':4},world);
  gtxt(world,'ESTADOS UNIDOS',700,170,36);gtxt(world,'CUBA',1180,860,34);gtxt(world,'FLÓRIDA',1050,470,22);gtxt(world,'WASHINGTON',1330,170,22);svgEl('circle',{cx:1330,cy:200,r:9,fill:'#a3221a'},world);
  const site={x:1000,y:720};svgEl('path',{d:`M${site.x-14} ${site.y+12} L${site.x} ${site.y-26} L${site.x+14} ${site.y+12}Z`,fill:'#a3221a',stroke:ink,'stroke-width':3},world);
  const rings=[700,1300].map(r=>svgEl('circle',{cx:site.x,cy:site.y,r:0,fill:'rgba(163,34,26,.10)',stroke:'#a3221a','stroke-width':5,'stroke-dasharray':'18 10'},world));
  const h1=hud(o.rotulo||'OUT 1962 · MÍSSEIS A 150 KM DA FLÓRIDA',70,60);SFX.push({t:b.t0+0.8,type:'hit'});SFX.push({t:b.t0+2.2,type:'hit'});
  ITEMS.push(t=>{if(!film(t))return;rings.forEach((c,i)=>{const k=eo(P(t,b.t0+0.8+i*1.4,b.t0+2.4+i*1.4));c.setAttribute('r',k*[700,1300][i]);});
    world.style.transformOrigin='1000px 700px';world.style.transform=`scale(${lerp(1.12,1,P(t,b.t0,b.t1))})`;vis(h1,t,b.t0+0.3);});};
// muro: blocos sendo empilhados de um lado a outro
ANIMS.muro=function(b,o,idx){const {s,world,hud,film}=animBase(b);
  svgEl('rect',{x:0,y:0,width:1920,height:1080,fill:'#2b3a3a'},world);svgEl('rect',{x:0,y:760,width:1920,height:320,fill:'#3b3125'},world);
  gtxt(world,'BERLIM OCIDENTAL',480,300,34,'#e4ecea');gtxt(world,'BERLIM ORIENTAL',1440,300,34,'#e4ecea');
  const blocks=[];for(let r=0;r<4;r++)for(let c=0;c<16;c++){const x=(r%2?60:0)+c*120,y=700-r*70;blocks.push({e:svgEl('rect',{x:x,y:y,width:116,height:66,fill:'#a9a296',stroke:'#4a4640','stroke-width':3,opacity:0},world),k:r*16+c});}
  const wire=svgEl('path',{d:'M0 410 '+[...Array(40)].map((_,i)=>`L${i*50+25} ${400+(i%2?-14:14)}`).join(' ')+' L1920 410',fill:'none',stroke:'#c9c3b4','stroke-width':4,opacity:0},world);
  const h1=hud(o.rotulo||'13 AGO 1961',70,60);
  const per=Math.max(0.03,(b.t1-b.t0-1.8)/blocks.length);blocks.forEach(B_=>{if(B_.k%6==0)SFX.push({t:b.t0+0.6+B_.k*per,type:'stamp'});});
  ITEMS.push(t=>{if(!film(t))return;blocks.forEach(B_=>{const k=P(t,b.t0+0.6+B_.k*per,b.t0+0.8+B_.k*per);B_.e.setAttribute('opacity',k);B_.e.setAttribute('transform',`translate(0,${(1-k)*-40})`);});
    wire.setAttribute('opacity',P(t,b.t0+0.2,b.t0+0.8));vis(h1,t,b.t0+0.3);});};
