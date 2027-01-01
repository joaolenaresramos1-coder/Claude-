import sys;sys.path.insert(0,'..');import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
from src import SRC as S
FPS=30;D=9.6;b=60/155;MUS0=29.83-D
T=lambda k:D+k*b
A=[(0.0,'will',380.85,1,0,dict(hit=.45)),
(1.0,'lis1',1937.7,1,0,dict(z=.05)),
(3.68,'hits',351.97,.5,0,dict(z=.08,hit=0)),
(5.05,'best',17.3,.7,0,dict(z=.06,hit=0)),
(6.40,'best',18.55,.75,0,dict(z=.06,hit=0)),
(7.90,'hits',536.9,.75,0,dict(z=.12,hit=0))]
def seq(k,L):
    for n,*r in L:A.append((T(k),*r));k+=n
    return k
k=seq(0,[(2,'hits',481.0,1,0,dict(hit=.4,flash=1)),(1,'for',787.1,1,0,dict(hit=.1)),(1,'man2',814.4,1,0,{}),(2,'terr',321.2,1,0,dict(hit=.2)),(1,'qua',633.9,1,0,dict(hit=.1)),(1,'spi2h',303.9,1,0,dict(hit=.1)),
(2,'hits',483.0,1,0,dict(hit=.35)),(1,'for',791.6,1,0,dict(hit=.15)),(1,'fra2',477.9,1,0,{}),(1,'coop',640.9,1,0,dict(hit=.1)),(1,'hits',466.0,1,0,dict(hit=.1)),
# n1 - 14
(4,'hits',802.0,.6,0,dict(z=.08,flash=1)),(3,'spi2h',608.0,.8,0,dict(z=.05)),(2,'best',18.5,1,0,{}),(2,'for',829.7,1,0,dict(hit=.2)),(2,'hits',467.9,1,0,dict(hit=.2)),
(2,'will',381.0,1,0,dict(hit=.3)),(2,'for',794.4,1,0,dict(hit=.3)),(1,'hits',484.1,1,0,dict(hit=0)),(5,'lis1',1978.45,1,0,dict(z=.06)),
# n2 - 37
(3,'doc1',653.3,1,0,dict(flash=1)),(3,'doc1',657.7,1,0,dict(hit=.2)),(2,'lis1',1640.0,1,0,dict(hit=.2)),(3,'lis1',1716.6,1,0,dict(hit=0)),(3,'lis1',1731.0,1,0,dict(z=.06)),
# n3 - 51
(3,'for3',7.5,1,0,dict(z=.06,flash=1)),(3,'ffra',350.9,1,0,dict(hit=.2)),(2,'ffra',369.5,1,0,dict(hit=.2)),(2,'for',794.1,1,0,dict(hit=.35)),(2,'for',799.4,.8,0,dict(hit=0)),
# n4 - 63
(4,'best',299.9,1,0,dict(z=.05,flash=1)),(3,'fala',322.4,1,0,dict(z=.05,hit=.1)),(3,'doc2',680.9,1,0,dict(z=.06,hit=0)),(2,'doc2',685.5,1,0,dict(z=.06,hit=0)),
# explosao - 75
(1,'hits',483.3,1,0,dict(hit=.1,flash=1)),(1,'for',794.5,1,0,{}),(1,'will',381.25,1,0,dict(hit=.1)),(1,'hits',352.0,1,0,dict(hit=0)),(1,'moore',594.0,1,0,{}),(1,'best',17.5,1,0,{}),(1,'hits',537.5,1,0,dict(hit=0))])
STOP=T(82)
A+=[(STOP,None,0,1,0,{}),(41.72,'doc2',1734.7,.8,0,dict(bw=1,z=.05)),(43.25,'doc2',1845.8,.8,0,dict(bw=1,z=.05)),
(44.60,'wmn',50.72,.66,0,dict(bw=1,hit=.4)),(46.3,'draft',3.3,1,0,dict(bw=1,z=.06)),(48.1,'doc2',2078.3,.6,0,dict(bw=1,z=.08)),
(49.4,'atl3',14.6,.9,0,dict(z=.10)),(52.55,None,0,1,0,{})]
END=57.0
