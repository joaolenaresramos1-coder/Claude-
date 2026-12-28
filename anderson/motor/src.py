R='/tmp/claude-0/s/984684486297/scratchpad/as/'
P=dict(belf='yt/belfort.mkv',fin='yt/finishes.mkv',top='yt/topbr.mkv',wei='yt/weid1off.mkv',fry='yt/frykcbs.mkv',hof='yt/hof.f137.mp4.part',
u64='ev/u64.mkv',u67='ev/u67.mkv',u73='ev/u73.mkv',u77='ev/u77.mkv',u82='ev/u82.mkv',u90='ev/u90.mkv',u97='ev/u97.mkv',w2='ev/w2.mkv',p25='ev/p25.mkv',p26='ev/p26.mkv',p21='ev/p21.mkv',
sho='src/shooto.mp4',rio='src/ufc134_sd.mp4',pr='src/prreel.mov',like='src/likewater.mp4',grif='src/griffin.mov',mino='src/minota.mov',sem='src/seminar.mp4',taty='src/taty.mp4',prom='src/promo134.mp4',box='src/boxe05.mp4',wm='src/weidmem.mkv',
b1='src/bo_01.mp4',b2='src/bo_02.mp4',b6='src/bo_06.mp4',b8='src/bo_08.mp4',b10='src/bo_10.mp4',b11='src/bo_11.mp4',b13='src/bo_13.mp4',b16='src/bo_16.mp4')
SRC={k:R+v for k,v in P.items()}

import glob as _g,os as _o
FT={_o.path.basename(f)[:-4]:f for f in _g.glob(R+'nv/*.mp4')}
D_='n/dm/';T_='n/tw/';U_='n/tw2/'
N_=dict(spk=D_+'xco4fm',tkd=D_+'x2mw1dn',chn=D_+'x88wjd7',cd=D_+'x2flakr',dzf=D_+'x2fyi6w',dz=D_+'x88wdl2',mj=D_+'x5bn51q',hr=D_+'x31lkyq',bg=D_+'x3v0x44',bi=D_+'x88wi7m',cpc=D_+'x4jucoe',brn=D_+'x87iudn',est=D_+'x4nev5z',adf=D_+'x88xd2w',adr=D_+'x88xdqx',jp=D_+'x8mx07x',pol=D_+'xa21itw',
hf=U_+'1322715626796822528',hh=U_+'1322716939916091393',ho=U_+'1322718773007306755',hn=U_+'1322718241685463040',
ja=T_+'1406465723833012224',jb=T_+'1406466997622345729',jc=T_+'1406471431765086208',ort=T_+'1436871061031698436',wk=T_+'2002202996768116980',wr=T_+'2002203405922472081',wi=T_+'2002204548950081821')
SRC.update(FT);SRC.update({k:R+v+'.mp4' for k,v in N_.items()})
