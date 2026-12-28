import json,sys
S=json.load(open('sh3f.json'));C=[466,262,87,58]
P={419:dict(st=2131.2),420:dict(st=2132.2),421:dict(st=2139.1,pun=0),318:dict(cr=C),319:dict(cr=C),**{i:dict(cr=C) for i in range(205,210)}}
X=json.load(open('pat_extra.json')) if __import__('os').path.exists('pat_extra.json') else {}
for k,v in list(P.items())+[(int(a),b) for a,b in X.items()]:S[k].update(v);S[k]['fix']=1
json.dump(S,open('sh3f.json','w'));print(*sorted(set(P)|{int(a) for a in X}|{2,30,31,76,1173,1178}))
