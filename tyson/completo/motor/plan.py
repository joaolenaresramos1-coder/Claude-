import re,json
R=open('/home/user/Claude-/tyson/completo/roteiro.txt').read().strip().split('\n\n')
P={o['i']:o for o in json.load(open('voz/par.json'))}
import os
p=lambda n:f'src/MuslimBoxers-IronMikeTyson-Part{n}Of3.mp4'
SRC={'1':p(1),'2':p(2),'F':'src/fallen.mp4','D':'src/douglas.mp4','H':'src/holy.mp4','J':'src/holy2.mp4','L':'src/lewis.mp4','U':'src/paul.mp4','R':'src/jones.mp4','B':'src/berbick.mp4','S':'src/spinks.vob','N':'src/npo.mp4','G':'src/hhs.mp4'}
# falas originais: (fonte, [(ini,fim)...], [(texto, dur_relativa)], quem)
Q={
'abertura':('N',[(0,6.3)],['Senhoras e senhores, apresentando…'],None),
'so_ele':('B',[(681.6,686.15)],['“A única coisa que pode vencer','Mike Tyson… é o próprio Mike Tyson.”'],None),
'pombo':('1',[(546.05,555.2)],['Eu falei: me devolve o meu pássaro. Ele: “você quer?”','E quebrou o pescoço dele. O sangue veio na minha cara.','Aí eu bati nele.'],'MIKE TYSON'),
'respeito':('1',[(989.0,1001.8)],['Eu quero isso. Eu quero ser como esse cara.','Você tem que respeitar um cara desses.','Eu vi como respeitavam o Muhammad Ali…','…e era isso que eu queria. Aquele respeito.'],'MIKE TYSON'),
'estomago':('1',[(1202.3,1205.9),(1216.95,1222.05),(1230.1,1234.75)],['Ele me acertou no estômago. Parecia que eu tinha morrido.','Tudo parou. Eu não falava. Não respirava.','Quando acabou, eu disse: o senhor me ensina mais disso?'],'MIKE TYSON'),
'maluco':('1',[(1520.0,1534.3)],['Ele dizia: você pode ser campeão do mundo.','Você pode devastar o mundo. É só acreditar.','Eu olhei para ele e pensei:','esse cara é maluco.'],'MIKE TYSON'),
'tijolo':('1',[(1588.2,1599.9)],['Lá vem bomba, Jimmy. Olha com atenção.','O Tyson, de azul, é um demolidor…','Acabou! Acabou tudo!'],None),
'cus':('1',[(1699.2,1702.5),(1702.95,1719.2)],['Se ele não estivesse aqui, eu provavelmente não estaria vivo.','Ele estar aqui, evoluindo desse jeito,','me dá motivação para continuar vivo.','E eu vou continuar vivo. Vou ver ele vencer.','Porque eu não vou embora até isso acontecer.'],'CUS D’AMATO'),
'perdi':('1',[(1782.95,1788.0),(1810.15,1816.2)],['Foi como perder a minha vida inteira. Eu não sabia para onde ir.','Eu me senti vulnerável. Sozinho. Nu, diante do mundo.'],'MIKE TYSON'),
'criancas':('1',[(4985.45,4989.65),(4992.2,4995.2)],['Eu digo: nunca queiram ser como outra pessoa.','Seja o melhor. Copiando os outros, você nunca vence.'],'MIKE TYSON'),
'medo':('1',[(8153.1,8164.95),(8178.4,8183.7)],['Eu saio com confiança suprema… e morrendo de medo.','Tenho medo de tudo. De perder. De ser humilhado.','Mas, quanto mais perto do ringue, mais confiante eu fico.','Quando eu piso no ringue, eu sou um deus. Ninguém me vence.'],'MIKE TYSON'),
'berbick':('B',[(551.2,566.5)],[],None),
'campeao':('B',[(576.9,582.7)],['Acabou! Temos um novo campeão mundial','dos pesos-pesados… Mike Tyson!'],None),
'spinks':('S',[(92.5,98.0),(107.2,117.0)],[],None),
'monstros':('1',[(8626.0,8631.2)],['A gente cria as nossas histórias…','A gente cria os nossos próprios monstros.'],'MIKE TYSON'),
'douglas':('1',[(8354.2,8366.6)],['Podem chamar: a maior zebra da história','das lutas pelo título dos pesos-pesados!','James Buster Douglas, campeão mundial absoluto!'],None),
'fe':('1',[(8468.9,8472.8),(8488.0,8490.95),(8501.9,8506.75)],['Eu devia ter treinado mais. Não podia culpar ninguém, só a mim.','Eu perdi aquela fé em mim mesmo.','Perdi o meu mentor. Perdi o meu amigo.'],'MIKE TYSON'),
'estrela':('1',[(10295.6,10302.2)],['Acho que não quero mais ser uma grande estrela.','Eu não gosto de viver assim.'],'MIKE TYSON · NA PRISÃO'),
'mordida':('J',[(1186.5,1204.5)],[],None),
'revidar':('2',[(7585.4,7588.75),(7589.05,7594.05)],['O que eu vou fazer? É a minha carreira.','Eu tenho filhos para criar. E ele me dando cabeçada…','Eu tenho que revidar.'],'MIKE TYSON'),
'so_ele_2':('B',[(681.6,686.15)],['“A única coisa que pode vencer','Mike Tyson… é o próprio Mike Tyson.”'],None),
'nunca_bati':('2',[(8260.4,8267.2)],['— Como é a sensação de um nocaute seu?','— Não sei. Eu nunca bati em mim mesmo.'],'MIKE TYSON'),
'nao_sou':('1',[(8014.7,8025.9)],['Eu me vejo ali e penso: esse cara tem muita confiança.','Eu não sou mais esse cara.'],'MIKE TYSON'),
}
CARD=2.7
it=[];t=0.0;n=0
for k,b in enumerate(R):
    if b.startswith('[CART'):
        m=re.match(r'\[CARTÃO\] (\d+)\. (.*)',b);t+=.35;it.append(dict(k='card',id=f'C{m[1]}',num=int(m[1]),tit=m[2],t=t,d=CARD));t+=CARD+.1
    elif b.startswith('[SOM'):
        q=re.match(r'\[SOM (\w+)\]',b)[1];s=Q[q];d=sum(z-a for a,z in s[1]);g=.12 if t else 0;t+=g;it.append(dict(k='som',id=q,t=t,d=d));t+=d+.22
    else:
        n+=1;o=P[n];d=o['e']-o['s'];nx=R[k+1] if k+1<len(R) else '';pv=R[k-1] if k else ''
        it.append(dict(k='nar',id=n,t=t,d=d,s=o['s'],like=b.startswith('[LIKE]'),w=[(w,round(t+a-o['s'],3),round(t+z-o['s'],3)) for w,a,z in o['w']]))
        gap=.42 if n+1 not in P else min(.5,max(.28,(P[n+1]['s']-o['e'])*.62))
        if n in(38,108,99,146):gap=1.1
        if n==147:gap=1.4
        t+=d+gap
END=t+3.6
it=[dict(x,t=round(x['t'],3),d=round(x['d'],3)) for x in it]
if __name__=='__main__':
    json.dump(dict(it=it,END=END),open('tl.json','w'),ensure_ascii=False)
    print('duracao',int(END//60),round(END%60,1),'itens',len(it));print([(x['id'],round(x['t'])) for x in it if x['k']=='card'])
    print('like em',[round(x['t']) for x in it if x.get('like')])
