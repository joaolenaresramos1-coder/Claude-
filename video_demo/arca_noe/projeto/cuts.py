import json,sys,subprocess
P=sys.argv[1];G=4.0
txt=open(f'{P}/roteiro.txt').read();tok=json.load(open(f'{P}/tokens_full.json'))
paras=[];i=0
for blk in txt.split('\n\n'):
    s=txt.index(blk,i);paras.append((s,s+len(blk)));i=s+len(blk)
cuts=[]
for k in range(len(paras)-2):
    endp=paras[k][1];nxt=paras[k+1][0]
    last=[t for t in tok if t['pos']<endp][-1];first=[t for t in tok if t['pos']>=nxt][0]
    cuts.append(round((last['e']+first['t'])/2,2))
chn=[round(c+G*(i+1),2) for i,c in enumerate(cuts)]
json.dump({'cuts':cuts,'gap':G,'chapters_new':chn},open(f'{P}/cortes.json','w'))
sh=lambda t:t+G*sum(1 for c in cuts if c<=t)
json.dump([[t['pos'],round(sh(t['t']),3)] for t in tok],open(f'{P}/tokens_shift.json','w'))
dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{P}/narracao_bruta.wav']))
b=[0]+cuts+[dur];parts=[];fc=''
for i in range(len(b)-1):
    fc+=f'[0:a]atrim={b[i]}:{b[i+1]},asetpts=PTS-STARTPTS[a{i}];';parts.append(f'[a{i}]')
    if i<len(cuts): fc+=f'anullsrc=r=24000:cl=mono,atrim=0:{G}[s{i}];';parts.append(f'[s{i}]')
fc+=''.join(parts)+f'concat=n={len(parts)}:v=0:a=1[o]'
subprocess.run(['ffmpeg','-v','error','-y','-i',f'{P}/narracao_bruta.wav','-filter_complex',fc,'-map','[o]','-ac','1','-ar','24000',f'{P}/narracao_original.wav'],check=True)
T=dur+G*len(cuts)+3;open(f'{P}/total.txt','w').write(f'{T:.2f}')
print(cuts,chn,T)
