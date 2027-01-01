import sys,json,urllib.request,urllib.parse,subprocess,os,glob
i,n=sys.argv[1:3]; mx=float(sys.argv[3]) if len(sys.argv)>3 else 900
if glob.glob(f'src/{n}.*'):sys.exit()
m=json.load(urllib.request.urlopen('https://archive.org/metadata/'+i,timeout=60))
f=[x for x in m['files'] if x['name'].lower().endswith(('.mp4','.mkv','.webm','.mov','.avi','.mpg','.m4v','.ogv'))]
f=sorted(((float(x.get('size',0))/1e6,int(x.get('height') or 0),x['name'],x.get('source')) for x in f),reverse=True)
g=[x for x in f if x[0]<=mx] or f[-1:]
# maior abaixo do teto
c=g[0]; u='https://archive.org/download/'+i+'/'+urllib.parse.quote(c[2])
e=os.path.splitext(c[2])[1]
subprocess.run(['curl','-sL','--retry','3','-m','1500','-o',f'src/{n}{e}',u]); print(n,c,[x[:2] for x in f[:5]],flush=True)
