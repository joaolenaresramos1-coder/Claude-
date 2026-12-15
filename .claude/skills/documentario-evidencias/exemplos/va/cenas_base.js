// ===== Cenas: "Os arquivos secretos do Vaticano" =====
window.YEARS={1:[1612,2019],2:[1881,2026],3:[2012,2012],4:[1530,1534],5:[1521,1633],6:[1308,2001],7:[1246,1887],8:[1960,2000],9:[1939,1958],10:[2020,2023],11:[2022,2022],12:[2026,2026]};

function buildScenes(){
// ---------- ABERTURA ----------
CH('Debaixo de um pátio');
B.anim('bunker','Debaixo de um pátio',{km:'oitenta e cinco quilômetros'});
B.card(IMG_PET,'Durante séculos, esse lugar',{labels:[['"ARQUIVO SECRETO DO VATICANO"',0.4]]});
B.checklist('AS LENDAS',[['EVANGELHOS PROIBIDOS',0,'evangelhos proibidos'],['PROVAS ESCONDIDAS',0,'provas escondidas'],['MÁQUINAS IMPOSSÍVEIS',0,'máquinas impossíveis']],'O nome alimentou',{});
B.title('A PERGUNTA','O que existe ali dentro?','Mas o que realmente',{big:'existe ali dentro',size:110});
B.checklist('NESTE VÍDEO',[['O QUE SAIU DAS PRATELEIRAS',1,'o que já saiu'],['O QUE FOI ENCONTRADO',1,'o que os historiadores encontraram'],['O QUE CONTINUA FECHADO',0,'continua fechado']],'Neste vídeo',{});

// ---------- 1 ----------
CH('Para começar');
B.chapter(1,'Um nome que engana','Para começar');
B.title('EM LATIM','Secretum = privado','Em latim, o nome era',{big:'algo próximo de',size:120});
B.card(IMG_BIB,'Era o arquivo pessoal do papa',{labels:[['BIBLIOTECA VATICANA · A PARTE PÚBLICA',0.6]]});
B.title('INÍCIO DO SÉCULO XVII','Paulo V organiza o arquivo.','O arquivo foi organizado',{big:'pelo papa Paulo Quinto',size:90});
B.title('DESDE 2019','Arquivo Apostólico do Vaticano.','Em 2019, o papa Francisco',{big:'mudou o nome para',size:76});
B.title('ATÉ O SÉCULO XIX','Ninguém de fora entrava.','Mas, durante quase três séculos',{big:'ninguém de fora podia entrar',size:100});

// ---------- 2 ----------
CH('Isso mudou em 1881');
B.chapter(2,'As portas se abrem','Isso mudou em 1881');
B.card(IMG_LEO2,'Isso mudou em 1881',{labels:[['LEÃO XIII · ABRIU O ARQUIVO EM 1881',0.5]]});
B.checklist('PARA ENTRAR',[['FORMAÇÃO UNIVERSITÁRIA',1,'formação universitária'],['PROJETO DE PESQUISA',1,'projeto de pesquisa']],'Hoje, a entrada',{});
B.anim('estantes','Não é possível passear',{legenda:'POUCOS DOCUMENTOS POR DIA · SEM CATÁLOGO COMPLETO',rotulo:'O ACERVO'});

// ---------- 3 ----------
CH('O acervo tem mais de');
B.chapter(3,'O que há nas prateleiras','O acervo tem mais de');
B.numero(600,'+',' COLEÇÕES','DA IDADE MÉDIA AO SÉCULO XX','O acervo tem mais de',{});
B.card(IMG_MAN1,'Há registros de cartas',{labels:[['CARTAS, PROCESSOS, RELATÓRIOS',0.4],['MANUSCRITO MEDIEVAL · ILUSTRAÇÃO',1.4]]});
B.numero(100,'≈ ',' DOCUMENTOS','SAÍRAM DO VATICANO EM 2012','Em 2012, pela primeira vez',{});
B.title('ROMA · 2012','Lux in Arcana','para uma exposição em Roma',{big:'a luz no que é secreto',size:130});
B.title('A SEGUIR','Histórias de romance.','E algumas peças',{big:'saídas de um romance',size:120});

// ---------- 4 ----------
CH('Uma das mais famosas');
B.chapter(4,'O pedido do rei','Uma das mais famosas');
B.anim('selos','Uma das mais famosas',{selos:'mais de oitenta selos'});
B.comparar(IMG_HEN1,IMG_CAT1,'HENRIQUE VIII','CATARINA DE ARAGÃO','É um pedido de nobres',{});
B.card(IMG_CLE,'O papa não aceitou',{labels:[['CLEMENTE VII · O PAPA QUE DISSE NÃO',0.3]]});
B.card(IMG_HENANNE,'Pouco tempo depois, Henrique',{labels:[['HENRIQUE VIII E ANA BOLENA',0.4]]});
B.title('1534','A Igreja da Inglaterra.','e criou a Igreja',{big:'Igreja da Inglaterra',size:110});
B.title('UMA RUPTURA','Roma × Inglaterra','Aquele pergaminho',{big:'mudou o rumo da Europa',size:120});

// ---------- 5 ----------
CH('No arquivo estão os autos');
B.chapter(5,'Galileu e Lutero','No arquivo estão os autos');
B.card(IMG_GAL1,'No arquivo estão os autos',{labels:[['GALILEU GALILEI',0.4],['OS AUTOS DO PROCESSO',1.4]]});
B.title('ROMA · 1633','Galileu teve de renegar.','que em 1633 foi obrigado',{big:'gira em torno do Sol',size:110});
B.card(IMG_NAP,'Os documentos chegaram',{labels:[['NAPOLEÃO LEVOU OS AUTOS PARA PARIS',0.4]]});
B.anim('bula','Ali também está a bula',{ano:'1521',escrita:'que excomungou',carimbo:'Martinho Lutero',rotulo:'1521 · A BULA CONTRA LUTERO'});
B.title('A SEGUIR','Perdido no próprio arquivo.','Mas um dos documentos',{big:'perdido dentro do próprio arquivo',size:100});

// ---------- 6 ----------
CH('Em 2001, a historiadora');
B.chapter(6,'O pergaminho dos templários','Em 2001, a historiadora');
B.anim('catalogo','Em 2001, a historiadora',{achado:'catalogado no lugar errado'});
B.note([['O PERGAMINHO DE CHINON · 1308',0],['> CLEMENTE V OUVE OS TEMPLÁRIOS','ouviu os líderes'],['> ABSOLVIDOS DA HERESIA','os absolveu'],['> MESMO ASSIM: ORDEM DISSOLVIDA','a ordem foi dissolvida']],'Ele mostra que o papa',{});
B.title('1314','O último grão-mestre.','e o seu último grão-mestre',{big:'morreu na fogueira',size:110});
B.title('NÃO ESTAVA ESCONDIDO','Estava perdido.','O documento não estava',{big:'Estava apenas perdido',size:130});

// ---------- 7 ----------
CH('Entre as peças mais curiosas');
B.chapter(7,'Cartas do mundo inteiro','Entre as peças mais curiosas');
B.anim('cartas','Entre as peças mais curiosas',{cartas:[['1246 · CÃ DOS MONGÓIS',102.8,47.2,'Há uma carta de 1246','#e6d3a3'],['1650 · CARTA EM SEDA',112.5,23.0,'Há uma carta escrita em seda','#e8c9c0'],['1887 · CASCA DE BÉTULA',-80,47,'E há uma carta de 1887','#d9cfb5']]});
B.title('ENTÃO','Por que tanto mistério?','Mas, se o arquivo guarda',{big:'existe algo escondido',size:110});

// ---------- 8 ----------
CH('A fama de mistério');
B.chapter(8,'As lendas','A fama de mistério');
B.title('A FAMA','Combustível para a ficção.','A fama de mistério',{big:'combustível para a ficção',size:100});
B.title('ROMANCES E FILMES','Anjos e Demônios','Romances e filmes',{big:'cofre cheio de segredos',size:110});
B.checklist('NA INTERNET',[['EVANGELHOS PROIBIDOS',0,'evangelhos proibidos'],['VIDA EXTRATERRESTRE',0,'vida extraterrestre'],['MÁQUINA DO PASSADO',0,'fotografar o passado']],'Na internet, circulam',{});
B.anim('cronovisor','o chamado cronovisor',{carimbo:'Nenhuma dessas histórias tem prova'});
B.title('OS HISTORIADORES','É mais simples.','O que os historiadores dizem',{big:'é mais simples',size:120});
B.title('O VERDADEIRO SEGREDO','O que ainda não foi aberto.','o maior segredo do arquivo',{big:'ainda não foi aberto',size:90});

// ---------- 9 ----------
CH('O Vaticano libera');
B.chapter(9,'A regra do tempo','O Vaticano libera');
B.anim('pontificados','O Vaticano libera',{guerra:'Segunda Guerra Mundial'});
B.card(IMG_PIO,'A pergunta era antiga',{labels:[['PIO XII · PAPA DE 1939 A 1958',0.4],['O QUE O PAPA SABIA?',1.8]]});

// ---------- 10 ----------
CH('Em 2 de março de 2020');
B.chapter(10,'Os arquivos de Pio Doze','Em 2 de março de 2020');
B.checklist('2020',[['2 DE MARÇO: ARQUIVOS ABERTOS',1,'abriu esses arquivos'],['DIAS DEPOIS: PANDEMIA',0,'a pandemia fechou tudo']],'Em 2 de março de 2020',{});
B.title('QUANDO O TRABALHO VOLTOU','As descobertas.','Quando o trabalho voltou',{big:'as descobertas começaram',size:110});
B.silhueta('DAVID KERTZER · HISTORIADOR','O historiador americano',{n:1});
B.anim('canal','em 1939, Pio Doze',{linha:'conversas secretas com Hitler',carimbo:'o príncipe alemão'});
B.anim('carta42','E, em 2023, foi revelada',{destaque:'informando sobre o assassinato',carimbo:'o Vaticano sabia do Holocausto'});

// ---------- 11 ----------
CH('Os arquivos também mostraram');
B.chapter(11,'Os pedidos de socorro','Os arquivos também mostraram');
B.card(IMG_REF1,'Os arquivos também mostraram',{labels:[['CRIANÇAS REFUGIADAS DO NAZISMO · 1939',0.4]]});
B.anim('pedidos','Em 2022, o Vaticano',{total:'duas mil e setecentos',ajuda:'Algumas receberam ajuda',nao:'Muitas não'});
B.card(IMG_REF2,'Até hoje, os historiadores',{labels:[['REFUGIADOS JUDEUS RECUSADOS · 1939',0.4]]});

// ---------- 12 ----------
CH('Os papéis dos papas');
B.chapter(12,'O que ainda está fechado','Os papéis dos papas');
B.anim('pontificados','Os papéis dos papas',{rotulo:'DEPOIS DE 1958 · AINDA FECHADOS'});
B.checklist('O TRABALHO QUE FALTA',[['TUDO CATALOGADO',0,'ainda não foram catalogadas'],['DIGITALIZAÇÃO',1,'digitalizadas aos poucos']],'Muitas coleções antigas',{});
B.card(IMG_MAN2,'Ninguém sabe exatamente',{labels:[['QUANTOS ESTÃO NO LUGAR ERRADO?',0.4]]});
B.title('O PRÓXIMO ACHADO','Uma página que ninguém leu.','Talvez o próximo grande achado',{big:'ninguém leu em séculos',size:96});

// ---------- ENCERRAMENTO ----------
CH('O Arquivo do Vaticano não guarda');
B.checklist('O ARQUIVO NÃO GUARDA',[['MÁQUINAS DO TEMPO',0,'máquinas do tempo'],['EVANGELHOS PROIBIDOS',0,'nem evangelhos proibidos']],'O Arquivo do Vaticano não guarda',{});
B.anim('estantes','Guarda algo que pode ser',{legenda:'POLÍTICA · FÉ · PODER',rotulo:'QUASE DOIS MIL ANOS'});
B.title('E VOCÊ?','O que espera nessas prateleiras?','E você?',{big:'Deixe nos comentários',size:80});
}
