// ===== Cenas: "A arca de Noé: as descobertas" =====
window.YEARS={1:[2026,2026],2:[2014,2023],3:[2021,2023],4:[2024,2024],5:[2025,2025],6:[2026,2026],7:[2026,2026],8:[2026,2026],9:[2026,2026],10:[2026,2026],11:[2026,2026],12:[2026,2027]};

function buildScenes(){
// ---------- ABERTURA ----------
CH('Setembro de 2026');
B.title('LESTE DA TURQUIA','Setembro de 2026.','Setembro de 2026',{big:'No leste da Turquia',size:130});
B.card(IMG_ISS,'uma equipe de cientistas',{labels:[['LESTE DA TURQUIA · FOTO DA ESTAÇÃO ESPACIAL (NASA)',0.4]]});
B.anim('perfuracao','A quatro metros de profundidade',{duro:'bate em algo tão duro',quebra:'que se quebra'});
B.anim('fragmentos','Semanas depois',{lupa:'que seriam madeira queimada',prof:'PROF. ≈ 9 M',rotulo:'AS FOTOS DIVULGADAS'});
B.checklist('AS FERRAMENTAS',[['RADARES',1,'Radares'],['DRONES',1,'drones'],['ANÁLISES DE SOLO',1,'análises de solo'],['PERFURAÇÕES',1,'perfurações estão']],'Radares, drones',{});
B.title('A PERGUNTA','A arca está enterrada ali?','para responder a uma pergunta antiga',{big:'a arca de Noé está enterrada ali',size:96});
B.checklist('NESTE VÍDEO',[['O QUE FOI DESCOBERTO',1,'tudo o que foi descoberto'],['O QUE ELES AFIRMAM',1,'o que os pesquisadores afirmam'],['O QUE FOI PROVADO',0,'o que ainda não foi provado']],'Neste vídeo',{});

// ---------- 1 ----------
CH('O local fica perto');
B.chapter(1,'O lugar','O local fica perto');
B.anim('mapa_ararat','O local fica perto',{dist:'trinta quilômetros',durupinar:'chamada Durupinar'});
B.anim('formacao','com cerca de cento e cinquenta',{medida:'cento e cinquenta e sete metros',arca:'o da arca descrita no Gênesis',cerca:'A área é protegida',carimbo:'nunca reconheceu oficialmente'});
B.title('DEBAIXO DA TERRA','Sinais estranhos.','E foi justamente debaixo',{big:'sinais estranhos',size:130});

// ---------- 2 ----------
CH('Entre 2014 e 2021');
B.chapter(2,'Os primeiros sinais','Entre 2014 e 2021');
B.title('2014 — 2021','Enxergar sem cavar.','Entre 2014 e 2021',{big:'enxergar o subsolo sem cavar',size:120});
B.anim('radar','Usaram radar de penetração',{angulos:'linhas retas e ângulos',faixa:'entre três e sete metros',rotulo:'2014 — 2023 · RADAR DE PENETRAÇÃO NO SOLO'});
B.title('EM ROCHA NATURAL','Formas raras.','Formas assim raramente',{big:'rochas naturais',size:130});
B.title('A PRÓXIMA PISTA','Veio do chão.','Mas a próxima pista',{big:'Veio do próprio chão',size:130});

// ---------- 3 ----------
CH('A partir de 2021');
B.chapter(3,'Pistas no solo','A partir de 2021');
B.checklist('AMOSTRAS DE ROCHA E SOLO',[['UNIV. TÉCNICA DE ISTAMBUL',1,'Universidade Técnica de Istambul'],['UNIV. AĞRI İBRAHIM ÇEÇEN',1,'Universidade Ağrı'],['ANDREWS UNIVERSITY · EUA',1,'Andrews University']],'A partir de 2021',{});
B.title('ATIVIDADE HUMANA NA REGIÃO','5500 – 3000 a.C.','Em 2023, eles anunciaram',{big:'entre cinco mil e quinhentos',size:120});
B.note([['O QUE ISSO SIGNIFICA:',0],['> NÃO PROVA UM BARCO','não prova a existência'],['> HAVIA GENTE ALI','havia gente vivendo ali'],['> HÁ MUITO TEMPO','há muito tempo']],'Isso não prova',{});
B.title('AS AMOSTRAS SEGUINTES','Números curiosos.','E as amostras seguintes',{big:'números ainda mais curiosos',size:120});

// ---------- 4 ----------
CH('Em 2024, o grupo');
B.chapter(4,'Carbono e potássio','Em 2024, o grupo');
B.anim('solo','Em 2024, o grupo',{pontos:'vinte e dois pontos',n:22,rotulo:'2024 · NOAH\'S ARK SCANS',barras:[['MATÉRIA ORGÂNICA',2,1,'duas vezes mais matéria orgânica','×2'],['POTÁSSIO',1.4,1,'muito mais potássio','MAIS'],['CARBONO',1.4,1,'quarenta por cento mais carbono','+40%']]});
B.title('MAIO DE 2025','Ainda mais longe.','Só que, em 2025',{big:'ainda mais longe',size:130});

// ---------- 5 ----------
CH('Em maio de 2025');
B.chapter(5,'Os corredores','Em maio de 2025');
B.silhueta('ANDREW JONES · NOAH\'S ARK SCANS','Em maio de 2025',{n:1});
B.anim('corte','anunciou que o radar mostrava',{semMedida:1,semCamara:1,niveis:'três níveis',corredor:'um corredor central',rotulo:'MAIO DE 2025 · A ALEGAÇÃO',carimbo:'um túnel de treze metros',carimboTxt:'+ TÚNEL DE 13 M?'});
B.note([['MEDIDAS APRESENTADAS:',0],['> 157 M DE COMPRIMENTO','cento e cinquenta e sete metros'],['> 26 M DE LARGURA','vinte e seis de largura'],['> 16 M DE ALTURA','dezesseis de altura']],'O grupo apresentou',{});
B.title('PARA OS DEFENSORES','Compartimentos de um barco?','Para os defensores',{big:'compartimentos de um grande barco',size:90});
B.title('A NOTÍCIA','Correu o mundo.','A notícia correu o mundo',{big:'a maior expedição',size:130});

// ---------- 6 ----------
CH('Em junho de 2026');
B.chapter(6,'A grande expedição','Em junho de 2026');
B.card(IMG_SKY,'Em junho de 2026',{labels:[['JUNHO DE 2026 · NOVA CAMPANHA DE CAMPO',0.4],['FOTO: NASA',1.2]]});
B.silhueta('CENKER ATILA · UNIV. SIVAS CUMHURIYET','Ela é liderada',{n:1});
B.numero(25,'≈ ',' PESQUISADORES','DE VÁRIOS PAÍSES','com cerca de vinte e cinco',{});
B.anim('drone','Primeiro, a equipe fez mapas',{malha:'modelos em duas e três dimensões'});
B.checklist('O RADAR',[['FABRICADO NOS EUA',1,'fabricado nos Estados Unidos'],['DETECÇÃO DE TÚNEIS',1,'detecção de túneis'],['LIGADO À FORÇA AÉREA DOS EUA',1,'Força Aérea americana']],'O aparelho, fabricado',{});
B.title('O ENGENHEIRO DO SISTEMA','Inédito em 40 anos.','O engenheiro responsável',{big:'quarenta anos de trabalho',size:110});

// ---------- 7 ----------
CH('No fim de agosto');
B.chapter(7,'Ângulos retos','No fim de agosto');
B.anim('radar','No fim de agosto',{angulos:'se cruzam em ângulos retos',faixa:'possíveis cavidades',prof:[3,6],rotulo:'AGOSTO DE 2026 · ÂNGULOS RETOS',legenda:'ANOMALIAS COM BORDAS REGULARES'});
B.numero(40,'+','%','DE CARBONO DENTRO DA FORMAÇÃO','Cenker Atila afirmou',{sub:'SEGUNDO CENKER ATILA'});
B.numero(1000,'≈ ',' AMOSTRAS','DE SOLO PLANEJADAS','O plano era recolher',{});
B.title('O PRÓXIMO PASSO','Perfurar.','Mas, para saber',{big:'Era preciso perfurar',size:160});

// ---------- 8 ----------
CH('Em setembro, as perfurações');
B.chapter(8,'A broca quebrada','Em setembro, as perfurações');
B.anim('perfuracao','Em setembro, as perfurações',{duro:'encontraram uma camada muito dura',quebra:'chegou a quebrar'});
B.note([['A CAMADA DURA:',0],['> DEFENSORES: ESTRUTURA?','parte de uma estrutura'],['> GEÓLOGOS: ROCHA?','apenas rocha'],['> RESPOSTA: AS AMOSTRAS','depende das amostras']],'Para os defensores, a camada',{});
B.title('ENQUANTO ISSO','A equipe preparava um anúncio.','Enquanto elas seguiam',{big:'preparava um anúncio',size:90});

// ---------- 9 ----------
CH('No fim de setembro');
B.chapter(9,'Os três níveis','No fim de setembro');
B.anim('corte','No fim de setembro',{medida:'quarenta e seis metros',niveis:'dividida em três níveis',corredor:'com corredores',camara:'uma câmara central',arca:'uma arca com três andares',carimbo:'relatório preliminar',rotulo:'FIM DE SETEMBRO DE 2026 · RELATÓRIO DO RADAR'});
B.title('E ENTÃO','As imagens mais polêmicas.','E então vieram',{big:'mais polêmicas de todas',size:96});

// ---------- 10 ----------
CH('Em novembro de 2026');
B.chapter(10,'Os fragmentos','Em novembro de 2026');
B.anim('fragmentos','Em novembro de 2026',{lupa:'que seriam madeira carbonizada',carimbo:'não foi determinada',perguntas:[['MADEIRA?','se são realmente madeira'],['QUANTOS ANOS?','quantos anos eles têm'],['COMO FOI PARAR ALI?','como foram parar ali']]});
B.title('NO LABORATÓRIO','Em análise.','As amostras estão sendo',{big:'nem todo mundo está convencido',size:130});

// ---------- 11 ----------
CH('A maioria dos geólogos');
B.chapter(11,'O outro lado','A maioria dos geólogos');
B.anim('geologia','A maioria dos geólogos',{dobra:'uma dobra de rocha',erosao:'moldada pela erosão',lama:'escorregamentos de lama'});
B.checklist('O RADAR CONSEGUE DIZER SE É...',[['MADEIRA',0,'se algo é madeira'],['PAREDE',0,'parede'],['PEDRA',0,'ou pedra']],'Eles lembram que o radar',{});
B.title('CARBONO A MAIS','Não é datação.','Carbono a mais',{big:'não prova a existência de um barco',size:130});
B.silhueta('KEN HAM · ANSWERS IN GENESIS','Até o criacionista Ken Ham',{n:1});
B.numero(3600,'US$ ','','PACOTE DE VIAGEM AO LOCAL','Os críticos ainda apontam',{sub:'SEGUNDO A IMPRENSA'});
B.checklist('PUBLICADO EM REVISTA CIENTÍFICA?',[['REVISADO POR ESPECIALISTAS',0,'nenhum desses resultados']],'E, até hoje',{});

// ---------- 12 ----------
CH('As análises de laboratório');
B.chapter(12,'O que vem agora','As análises de laboratório');
B.anim('laboratorio','As análises de laboratório',{neve:'durante o inverno',ano:'deve sair em 2027'});
B.card(IMG_ISS,'Quando a neve derreter',{labels:[['MONTE ARARAT · INVERNO (NASA)',0.4],['NOVAS PERFURAÇÕES',1.6]]});
B.note([['OS LABORATÓRIOS VÃO DIZER:',0],['> É MADEIRA?','se os fragmentos são madeira'],['> QUAL A IDADE?','qual a idade deles'],['> ROCHA OU OUTRA COISA?','rocha ou outra coisa']],'Os resultados vão dizer',{});
B.title('PELA PRIMEIRA VEZ','Amostras, não só imagens.','Pela primeira vez',{big:'baseada em amostras',size:100});

// ---------- ENCERRAMENTO ----------
CH('Radar, solo, perfurações');
B.checklist('O QUE JÁ FOI FEITO',[['RADAR',1,'Radar, solo'],['SOLO',1,'solo, perfurações'],['PERFURAÇÕES',1,'perfurações e fragmentos'],['FRAGMENTOS',1,'fragmentos. Nunca']],'Radar, solo, perfurações',{});
B.anim('formacao','Nunca se estudou tanto',{medida:'colina com forma de barco',rotulo:'DURUPINAR · 2026'});
B.card(IMG_PIA,'Por enquanto, a única certeza',{labels:[['MONTE ARARAT · IMAGEM DE SATÉLITE (NASA/JPL)',0.4]]});
B.title('E VOCÊ?','Os fragmentos vão mudar a história?','E você?',{big:'Deixe nos comentários',size:76});
}
