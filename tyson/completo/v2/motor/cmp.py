import subprocess,numpy as np,sys
def an(p,ss,d):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-t',str(d),'-i',p,'-an','-vf','fps=30,scale=64:36,format=gray','-f','rawvideo','-'],capture_output=True).stdout
    g=np.frombuffer(r,np.uint8).reshape(-1,36,64).astype(float);m=np.abs(np.diff(g,axis=0)).mean((1,2))
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-t',str(d),'-i',p,'-vn','-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32)
    e=np.array([20*np.log10(np.sqrt((a[i:i+8000]**2).mean())+1e-6) for i in range(0,len(a)-8000,8000)])
    print(p.split('/')[-1],ss,'movimento medio %.1f'%m.mean(),'| nivel p10/p50/p90',np.percentile(e,[10,50,90]).round(1),'| graves %.1f'%0)
P='previa_tyson_v1.mp4';V='w/out/v2_master.mp4'
an(P,0,57);[an(V,s,57) for s in(0,62,150,300,400,470,580,660,760,900,1010,1160,1250,1330,1440)]
