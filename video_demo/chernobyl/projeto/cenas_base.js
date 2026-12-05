// ===== Cenas: "Chernobyl" =====
window.YEARS={1:[1970,1986],2:[1986,1986],3:[1986,1986],4:[1986,1986],5:[1986,1986],6:[1986,1986],7:[1986,1986],8:[1986,1990],9:[1986,1986],10:[1986,2000],11:[1987,1991],12:[2000,2016]};

function buildScenes(){
// ---------- ABERTURA ----------
CH('À uma hora, vinte e três minutos');
B.anim('relogio','À uma hora, vinte e três minutos',{inicio:1*3600+23*60+36});
B.title('O BOTÃO DE EMERGÊNCIA','AZ-5','Aquele botão existia',{big:'desligar o reator com segurança',size:180});
B.anim('reator','Em vez disso, poucos segundos depois',{az:'Em vez disso',explode:'o reator número quatro explodiu',desce:3});
B.numero(1000,'+',' TONELADAS','A TAMPA DO REATOR','Uma tampa de concreto e aço',{sub:'ARREMESSADA PARA O ALTO'});
B.card('c03_f0_02790015.jpg','Pedaços do núcleo radioativo',{labels:[['O REATOR 4 DESTRUÍDO',0.4]]});
B.anim('nuvem','E uma nuvem invisível começou a subir',{rotulo:'26 ABR 1986 · A NUVEM SOBE'});
B.card('c10_f0_pripyat_ghost_town_ukraine.jpg','A poucos quilômetros dali',{labels:[['PRIPYAT',0.4],['QUASE 50 MIL PESSOAS','quase cinquenta mil']],stamp:['NINGUÉM AVISOU','Ninguém avisou']});
B.title('26 DE ABRIL DE 1986','CHERNOBYL','Esta é a história de Chernobyl',{big:'o pior acidente nuclear',size:140});

// ---------- 1 ----------
CH('No início dos anos oitenta');
B.chapter(1,'A joia da energia soviética','No início dos anos oitenta');
B.card('c01_f0_chernobyl_nuclear_power_plant.jpg','No início dos anos oitenta',{labels:[['USINA V. I. LENIN · CHERNOBYL',0.4]]});
B.anim('zona','Ficava no norte da Ucrânia',{rotulo:'NORTE DA UCRÂNIA · 100 KM DE KIEV',semAnel:true});
B.clip('v_janela','Tinha quatro reatores funcionando',{labels:[['DENTRO DA USINA DE CHERNOBYL',0.4]]});
B.card('c05_f0_abandoned_apartment_building_in_prip.jpg','Para abrigar os trabalhadores',{labels:[['PRIPYAT · CIDADE PLANEJADA',0.4]]});
B.card('c12_f0_ferris_wheel_pripyat_amusement_park.jpg','e até um parque de diversões',{labels:[['INAUGURAÇÃO: 1º DE MAIO','primeiro de maio']]});
B.numero(26,'',' ANOS','IDADE MÉDIA DOS MORADORES','A idade média dos moradores',{});
B.card('c09_f3_chernobyl_model.jpg','Os reatores eram de um modelo chamado RBMK',{labels:[['REATOR RBMK-1000',0.4]],stamp:['DEFEITO DE PROJETO','tinham um defeito']});

// ---------- 2 ----------
CH('Na noite de 25 de abril');
B.chapter(2,'O teste','Na noite de 25 de abril');
B.card('c02_f1_02710153.jpg','Na noite de 25 de abril',{labels:[['SALA DE CONTROLE · RBMK',0.4],['TESTE DE SEGURANÇA','teste de segurança']]});
B.note([['O TESTE:',0],['> SIMULAR QUEDA DE ENERGIA','numa queda de energia'],['> TURBINAS ALIMENTAM AS BOMBAS','as turbinas ainda girando'],['> ATÉ OS GERADORES LIGAREM','até os geradores']],'A ideia era verificar',{});
B.card('c02_f2_img_5100.jpg','O teste já tinha sido adiado',{labels:[['TURNO DA MADRUGADA',0.5]],stamp:['ÀS PRESSAS','feito às pressas']});
B.clip('v_corredor','por uma equipe do turno da madrugada',{labels:[['OS CORREDORES DA USINA',0.4]]});
B.silhueta('ANATOLY DYATLOV','No comando estava o engenheiro-chefe adjunto',{n:1});
B.anim('reator','Durante a preparação, a potência do reator despencou',{rotulo:'25–26 ABR · BARRAS RETIRADAS',az:'retiraram quase todas as barras',sobe:true});
B.title('O REATOR','Extremamente instável.','O reator ficou num estado',{big:'extremamente instável',size:110});

// ---------- 3 ----------
CH('À uma hora e vinte e três minutos, o teste começou');
B.chapter(3,'Um minuto e vinte e três segundos','À uma hora e vinte e três minutos, o teste começou');
B.anim('relogio','À uma hora e vinte e três minutos, o teste começou',{inicio:1*3600+23*60+4,rotulo:'01:23:04 · O TESTE COMEÇA'});
B.silhueta('TOPTUNOV · AKIMOV','Trinta e seis segundos depois',{n:2});
B.anim('reator','Todas as barras de controle começaram a descer',{az:'Todas as barras de controle',explode:'duas explosões destruíram o reator',desce:12,rotulo:'01:23:40 · AZ-5'});
B.title('01:23:44','Cem vezes o normal.','A potência saltou para cem vezes',{big:'cem vezes o normal',size:110});
B.card('c00_f4_02710136.jpg','Pela primeira vez na história',{labels:[['A USINA DE CHERNOBYL',0.5]]});

// ---------- 4 ----------
CH('Minutos depois, os primeiros bombeiros');
B.chapter(4,'Os bombeiros','Minutos depois, os primeiros bombeiros');
B.card('c04_f0_chernobyl_monument_to_firefighters.jpg','Minutos depois, os primeiros bombeiros',{labels:[['OS PRIMEIROS BOMBEIROS',0.4]]});
B.card('c00_f3_chernobyl_firefighters_monument.jpg','Trabalharam sem roupas de proteção',{labels:[['SEM PROTEÇÃO',0.4]],stamp:['GRAFITE RADIOATIVO','com as próprias mãos']});
B.clip('v_medidor','Os medidores de radiação disponíveis',{labels:[['O LIMITE DO MEDIDOR: 3,6 R/h','três vírgula seis']],stamp:['MILHARES DE VEZES MAIOR','milhares de vezes maior']});
B.title('NA SALA DE CONTROLE','"O reator está intacto."','Dentro da sala de controle',{big:'não existia mais',size:100});
B.clip('v_memorial','Até o amanhecer, muitos deles',{labels:[['MEMORIAL A VALERY KHODEMCHUK',0.5]]});
B.numero(28,'',' MORTOS','SÍNDROME AGUDA DA RADIAÇÃO','Vinte e oito morreriam',{sub:'+ 2 NA NOITE DA EXPLOSÃO'});

// ---------- 5 ----------
CH('Enquanto isso, Pripyat acordava');
B.chapter(5,'A cidade que não sabia','Enquanto isso, Pripyat acordava');
B.card('c10_f0_welcome_home.jpg','Enquanto isso, Pripyat acordava',{labels:[['SÁBADO, 26 DE ABRIL',0.4]]});
B.card('c05_f0_along_the_bridge_of_death_near_pripy.jpg','Alguns moradores subiram numa ponte',{labels:[['A PONTE DA MORTE','ponte da morte']]});
B.card('c05_f1_railway_under_the_bridge_of_death_ne.jpg','Muitos sentiram um gosto metálico',{});
B.numero(36,'',' HORAS','ATÉ A EVACUAÇÃO','Só na tarde do dia seguinte',{});
B.note([['AVISO NOS ALTO-FALANTES:',0],['> EVACUAÇÃO TEMPORÁRIA','evacuada temporariamente'],['> POR TRÊS DIAS','por três dias'],['> LEVAR SÓ DOCUMENTOS','levar apenas documentos']],'a cidade seria evacuada',{});
B.numero(1000,'+',' ÔNIBUS','EM FILA','Mais de mil ônibus',{sub:'27 ABR 1986'});
B.card('c05_f1_02710026.jpg','Em poucas horas',{labels:[['QUASE 50 MIL PESSOAS',0.4]],stamp:['NUNCA MAIS VOLTARAM','nunca mais voltaram']});

// ---------- 6 ----------
CH('O governo soviético tentou manter o silêncio');
B.chapter(6,'O mundo descobre','O governo soviético tentou manter o silêncio');
B.title('MOSCOU','Silêncio.','O governo soviético tentou manter o silêncio',{big:'manter o silêncio',size:130});
B.anim('nuvem','Mas, na manhã de 28 de abril',{rotulo:'28 ABR 1986 · ALARME NA SUÉCIA'});
B.checklist('USINA DE FORSMARK · SUÉCIA',[['ALARME DE RADIAÇÃO',1,'dispararam os alarmes'],['VAZAMENTO NA USINA?',0,'não encontraram nada'],['ORIGEM: O LESTE',1,'vinha do leste']],'Os suecos procuraram um vazamento',{});
B.title('TV ESTATAL SOVIÉTICA, 28 ABR','"Aconteceu um acidente."','Pressionado, Moscou divulgou',{big:'uma nota de poucas linhas',size:96});
B.title('1º DE MAIO DE 1986 · KIEV','O desfile continuou.','Dias depois, enquanto a nuvem',{big:'com milhares de crianças nas ruas',size:110});

// ---------- 7 ----------
CH('O núcleo continuava queimando');
B.chapter(7,'Areia, chumbo e helicópteros','O núcleo continuava queimando');
B.card('c07_f1_02790036.jpg','O núcleo continuava queimando',{labels:[['HELICÓPTEROS SOBRE O REATOR',0.5]]});
B.numero(5000,'+',' TONELADAS','DE AREIA, ARGILA, CHUMBO E BORO','Durante dias, pilotos de helicóptero',{});
B.card('c07_f0_abandonned_vehicles_and_helicopters.jpg','Cada passagem expunha a tripulação',{labels:[['HELICÓPTEROS CONTAMINADOS',0.5]]});
B.title('O NOVO MEDO','Uma explosão de vapor.','Então surgiu um novo medo',{big:'uma explosão de vapor',size:110});
B.silhueta('ANANENKO · BESPALOV · BARANOV','Três trabalhadores da usina',{n:3});
B.clip('v_porao','aceitaram entrar nos porões inundados',{labels:[['OS PORÕES DA USINA',0.4]]});
B.title('NOS PORÕES INUNDADOS','Eles conseguiram.','Eles conseguiram',{big:'Eles conseguiram',size:120});

// ---------- 8 ----------
CH('Depois vieram os mineiros');
B.chapter(8,'Os liquidantes','Depois vieram os mineiros');
B.numero(400,'',' MINEIROS','UM TÚNEL SOB O REATOR','Cerca de quatrocentos homens',{});
B.numero(600,'',' MIL','LIQUIDANTES','cerca de seiscentas mil pessoas',{sub:'1986 — 1990'});
B.card('c08_f0_02710003.jpg','Eles ficaram conhecidos como liquidantes',{labels:[['OS LIQUIDANTES',0.4]]});
B.clip('v_veiculo','Soldados, reservistas, mineiros',{labels:[['VEÍCULO ABANDONADO NA ZONA',0.5]]});
B.card('c09_f1_chernobyl_sarcophagus_roof.jpg','Os robôs enviados para limpar o telhado',{labels:[['O TELHADO DO REATOR',0.4]],stamp:['ROBÔS QUEBRAM','pararam de funcionar']});
B.title('OS SOLDADOS','Biorrobôs.','Eram chamados de biorrobôs',{big:'biorrobôs',size:130});
B.numero(90,'',' SEGUNDOS','NO TELHADO, NO MÁXIMO','Cada homem podia ficar no telhado',{sub:'DEPOIS, NUNCA MAIS'});

// ---------- 9 ----------
CH('Em poucos meses, os engenheiros projetaram');
B.chapter(9,'O sarcófago','Em poucos meses, os engenheiros projetaram');
B.card('c09_f0_chernobyl_sarcophagus.jpg','Em poucos meses, os engenheiros projetaram',{labels:[['O SARCÓFAGO',0.4],['PRONTO EM NOV 1986','Ficou pronta em novembro']]});
B.clip('v_dosimetro','construída às pressas, sob radiação intensa',{labels:[['AO LADO DO SARCÓFAGO · 2011',0.5]]});
B.title('DENTRO DO REATOR','O pé de elefante.','ganhou o apelido de pé de elefante',{big:'pé de elefante',size:120});
B.note([['O PÉ DE ELEFANTE:',0],['> COMBUSTÍVEL DERRETIDO','combustível derretido'],['> CONCRETO E METAL','concreto e metal'],['> MINUTOS = DOSE MORTAL','dose mortal']],'Nos primeiros meses',{stamp:['MORTAL','dose mortal']});

// ---------- 10 ----------
CH('Em volta da usina, foi criada');
B.chapter(10,'A zona de exclusão','Em volta da usina, foi criada');
B.anim('zona','Em volta da usina, foi criada',{});
B.numero(100,'+',' MIL','PESSOAS RETIRADAS','Mais de cem mil pessoas',{});
B.card('c10_f0_red_forest.jpg','Um bosque de pinheiros perto da usina',{labels:[['A FLORESTA VERMELHA','Floresta Vermelha']]});
B.card('c01_f0_red_forest.jpg','Ele ficou conhecido como a Floresta Vermelha',{});
B.card('c10_f0_chernobyl_exclusion_zone.jpg','Na Bielorrússia, na Ucrânia e na Rússia',{labels:[['ÁREAS CONTAMINADAS',0.4]]});
B.title('ANOS SEGUINTES','Câncer de tireoide.','os casos de câncer de tireoide',{big:'câncer de tireoide',size:110});
B.card('c00_f0_chernobyl_april_2009.jpg','Até hoje, o número total de mortes',{labels:[['QUANTAS MORTES?',0.5]]});

// ---------- 11 ----------
CH('Em 1987, o diretor da usina');
B.chapter(11,'O julgamento e a verdade','Em 1987, o diretor da usina');
B.checklist('O JULGAMENTO · 1987',[['DIRETOR DA USINA · 10 ANOS',0,'o diretor da usina'],['ENGENHEIRO-CHEFE · 10 ANOS',0,'o engenheiro-chefe'],['ANATOLY DYATLOV · 10 ANOS',0,'e Anatoly Dyatlov']],'Em 1987, o diretor da usina',{});
B.silhueta('VALERY LEGASOV','Mas o cientista Valery Legasov',{n:1});
B.title('O QUE LEGASOV SABIA','O defeito era conhecido.','Ele sabia que o defeito',{big:'tinha sido escondido',size:110});
B.linhaTempo([['26 ABR 1986','A EXPLOSÃO',0.3],['1987','O JULGAMENTO',1.0],['26 ABR 1988','A MORTE DE LEGASOV','Em 26 de abril de 1988']],'Legasov foi pressionado',{titulo:'VALERY LEGASOV'});
B.card('c11_1_mr_gorbachev_visits_5_14_92.jpg','Anos mais tarde, Mikhail Gorbachev',{labels:[['MIKHAIL GORBACHEV',0.4]],stamp:['O FIM DA URSS?','fim da União Soviética']});

// ---------- 12 ----------
CH('A usina continuou funcionando');
B.chapter(12,'Chernobyl hoje','A usina continuou funcionando');
B.linhaTempo([['1986','O ACIDENTE',0.3],['DEZ 2000','ÚLTIMO REATOR DESLIGADO','O último reator'],['2016','O NOVO SARCÓFAGO','Em 2016']],'A usina continuou funcionando',{titulo:'A USINA DEPOIS DO ACIDENTE'});
B.card('c09_f4_chernobyl_new_shelter_02710159.jpg','uma estrutura gigante de aço',{labels:[['O NOVO CONFINAMENTO SEGURO',0.4]]});
B.clip('v_nsc','foi deslizada sobre o velho sarcófago',{labels:[['A CONSTRUÇÃO DO NOVO ARCO',0.4]]});
B.card('c05_f0_abandoned_apartment_building_in_prip.jpg','Pripyat continua vazia',{labels:[['PRIPYAT HOJE',0.4]]});
B.card('c12_f0_ferris_wheel_pripyat_amusement_park.jpg','a roda-gigante amarela',{labels:[['A RODA-GIGANTE NUNCA FUNCIONOU',0.5]]});
B.title('SEM OS SERES HUMANOS','A natureza voltou.','Sem os seres humanos',{big:'a natureza voltou',size:120});
B.checklist('DENTRO DA ZONA HOJE',[['LOBOS',1,'Lobos'],['ALCES',1,'alces'],['URSOS',1,'ursos'],['CAVALOS SELVAGENS',1,'cavalos selvagens']],'Lobos, alces, ursos',{});
B.numero(1000,'+',' ANOS','DE RADIAÇÃO PERIGOSA','E, em alguns lugares',{sub:'EM ALGUNS LUGARES'});

// ---------- ENCERRAMENTO ----------
CH('Chernobyl não foi causado');
B.checklist('AS CAUSAS',[['UM REATOR COM DEFEITO ESCONDIDO',0,'um reator com um defeito'],['UM TESTE FEITO ÀS PRESSAS',0,'um teste feito às pressas'],['MEDO DE CONTRARIAR OS CHEFES',0,'medo de contrariar'],['UM SISTEMA QUE PREFERIA O SILÊNCIO',0,'preferia o silêncio']],'Chernobyl não foi causado',{});
B.silhueta('VALERY LEGASOV','Valery Legasov resumiu isso',{n:1});
B.card('c10_f0_pripyat_ghost_town_ukraine.jpg','Quarenta anos depois',{labels:[['PRIPYAT · 40 ANOS DEPOIS',0.4]]});
B.anim('relogio','Como um relógio que marca para sempre',{inicio:1*3600+23*60+40,vel:0,rotulo:'PARA SEMPRE'});
}
