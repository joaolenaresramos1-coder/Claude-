from shots import OV
N={
10:[('alvo','UM ALVO','bigr',.9)],11:[('Batiam','APANHAVA','big',1.0),('Corria','CORRIA','bigr',.8)],12:[('pombos','OS POMBOS','big',1.3)],
14:[('primeira','PRIMEIRA BRIGA','big',1.2),('ganhou','GANHOU','bigr',.8)],15:[('força','FORÇA','bigr',1.0)],16:[('rua','A RUA','big',.8)],19:[('respeito','RESPEITO','bigr',1.1)],
21:[('soco','UM SOCO','bigr',1.2)],23:[('morrer','MORTO','bigr',.75),('preso','OU PRESO','big',.9)],27:[('campeão','CAMPEÃO\nMUNDIAL','bigr',1.5)],29:[('Ninguém','NINGUÉM','big',.8)],30:[('pai','PAI','big',.8),('medo','MEDO','bigr',.7)],
31:[('fogo','FOGO','bigr',1.0),('queima','QUEIMA','bigr',1.0)],35:[('Tillman','TILLMAN','big',1.0)],36:[('recorde','O RECORDE','big',1.2)],
41:[('guerra','GUERRA','bigr',.8)],43:[('Sem','SEM ROUPÃO','big',.75),('Sem2','SEM MEIA','big',.8),('sentença','UMA SENTENÇA','bigr',1.0)],44:[('fita','TODO MÊS','big',.9),('chão','NO CHÃO','bigr',1.0)],
47:[('Trinta','0:30','bigr',1.0)],49:[('garoto','O GAROTO','big',.7),('máquina','A MÁQUINA','bigr',.7)],50:[('dois','OS DOIS','bigr',.7)],51:[('medo2','MEDO','big',.9),('arma','ARMA','bigr',.9)],
53:[('Trevor','TREVOR BERBICK|Campeão mundial · venceu Ali em 1981','tag',3)],55:[('pior','PÉSSIMA IDEIA','bigr',1.0)],57:[('Acabou','ACABOU','bigr',.7)],60:[('não2','NÃO?','bigr',.6)],
65:[('capa','EM TODO LUGAR','big',1.2)],66:[('Michael','SPINKS','big',1.1),('Trinta','31 – 0','bigr',1.2)],68:[('acabou','JÁ ACABOU','bigr',.9)],73:[('Ninguém','NINGUÉM','bigr',.9)],
75:[('Robin','ROBIN GIVENS|Atriz · casados em fevereiro de 1988','tag',3),('Jim','JIM JACOBS|Empresário · 1930 – 1988','tag',3)],77:[('inferno','UM INFERNO','bigr',1.2),('divórcio','DIVÓRCIO','big',.7)],78:[('demite','DEMITIDO','bigr',1.0)],
80:[('personagem','O PERSONAGEM','big',.8)],85:[('Buster','BUSTER DOUGLAS|29 anos · fama de desistir','tag',3.4)],87:[('vencer','“EU VOU VENCER”','big',1.3)],
89:[('Douglas','NÃO RECUA','big',1.0),('Douglas2','NÃO ABRAÇA','big',.9),('Douglas3','BATE PRIMEIRO','bigr',1.0)],90:[('Primeiro','1º ROUND','big',.7),('Segundo','2º ROUND','big',.6),('Quinto','5º ROUND','big',.8)],
92:[('perder','PERDER','bigr',.6)],95:[('levanta','LEVANTA','bigr',.6)],104:[('Quanto','QUANTO TEMPO?','big',1.2)],
113:[('monstro','O MONSTRO','bigr',1.2)],115:[('campeão','CAMPEÃO\nDE NOVO','bigr',1.3)],123:[('Segundo','2º ROUND','big',.8),('cabeçada','CABEÇADA','bigr',.8),('sangue','SANGUE','bigr',.8)],
124:[('queimou','QUEIMOU','bigr',.9)],125:[('Terceiro','3º ROUND','big',.9)],126:[('mordeu','ELE MORDEU','bigr',1.1)],127:[('novo','DE NOVO','bigr',.9)],
131:[('poço','FUNDO DO POÇO?','big',.8)],132:[('dinheiro','O DINHEIRO','big',.9)],133:[('Lennox','LENNOX LEWIS','big',1.2),('coração','“ARRANCAR\nO CORAÇÃO”','bigr',1.4)],134:[('fechava','PORTA FECHADA','big',1.1),('circo','UM CIRCO','bigr',.9)],
136:[('primeiro','1º ROUND','big',1.0),('gasolina','ACABOU','bigr',.9)],137:[('oito','8º ROUND','bigr',1.0)],141:[('falência','FALÊNCIA','bigr',1.0)],142:[('Mansões','MANSÕES','big',.55),('Carros','CARROS','big',.5),('Joias','JOIAS','big',.5),('Tigres','TIGRES','bigr',1.0)],
149:[('ele','ELE MESMO','bigr',.7)],159:[('pé','DE PÉ','bigr',1.0)],162:[('Tóquio','TÓQUIO','big',.7),('Las','LAS VEGAS','big',.8),('próprio','ELE PRÓPRIO','bigr',.6)]}
for k,v in N.items():
    OV[k]=OV.get(k,[])+v
MT={'nocautes':'cont','cinturoes':[(0,2,'CMB','big'),(2,4,'AMB','big'),(4,6,'FIB','big'),(6,10,'TUDO DELE','bigr')],'entrada':[(0,2,'TYSON','bigr'),(2,4,'CONTRA','big'),(4,6,'SPINKS','big')],
'volta':[(0,4,'O MONSTRO','big'),(4,8,'VOLTOU','bigr')],'sino':[(0,2,'TYSON','bigr'),(2,4,'CONTRA','big'),(4,8,'HOLYFIELD','big')],'memphis':[(0,2,'TYSON','bigr'),(2,4,'CONTRA','big'),(4,8,'LEWIS','big')],
'treino':[(2,8,'DE NOVO?','bigr')],'vida':[(0,2,'BROWNSVILLE','big'),(2,5,'CATSKILL','big'),(5,8,'NOCAUTE','bigr'),(8,11,'NOCAUTE','big'),(11,14,'CAMPEÃO','bigr'),(14,17,'TÓQUIO','big'),(17,20,'PRISÃO','bigr'),(20,22,'A VOLTA','big'),(22,25,'A MORDIDA','bigr'),(25,27,'MEMPHIS','big')]}
