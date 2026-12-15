// ===== Cenas: "O furto ao Banco Central" =====
window.YEARS={1:[2005,2005],2:[2005,2005],3:[2005,2005],4:[2005,2005],5:[2005,2005],6:[2005,2005],7:[2005,2005],8:[2005,2005],9:[2005,2009],10:[2005,2020],11:[2005,2005],12:[2005,2023]};

function buildScenes(){
// ---------- ABERTURA ----------
CH('Na manhã de segunda-feira');
B.title('8 DE AGOSTO DE 2005 · FORTALEZA','Um buraco no chão.','Na manhã de segunda-feira',{big:'encontraram um buraco no chão',size:120});
B.anim('cofre','Durante o fim de semana',{corte:'atravessado mais de um metro',dur:3,rotulo:'O FIM DE SEMANA'});
B.anim('dinheiro','e levado três toneladas e meia',{valor:'Cerca de cento e sessenta e quatro milhões'});
B.checklist('O FIM DE SEMANA',[['ALARME',0,'Nenhum alarme tocou'],['TIROS',0,'Nenhum tiro'],['TESTEMUNHAS',0,'Ninguém viu nada']],'Nenhum alarme tocou',{});
B.anim('mapa_centro','Do lado de fora',{tunel:'a quase oitenta metros dali'});
B.title('O MAIOR DA HISTÓRIA DO BRASIL','O FURTO AO BANCO CENTRAL','Esta é a história',{big:'maior furto a banco',size:100});

// ---------- 1 ----------
CH('O prédio do Banco Central ficava');
B.chapter(1,'O cofre de Fortaleza','O prédio do Banco Central ficava');
B.card(IMG_BC1,'O prédio do Banco Central ficava',{labels:[['BANCO CENTRAL · FORTALEZA',0.4]]});
B.card(IMG_CENTRO1,'Ali funcionava uma das bases',{labels:[['UMA BASE DE DISTRIBUIÇÃO DE DINHEIRO',0.4]]});
B.note([['O CAMINHO DAS NOTAS:',0],['> SAEM DE CIRCULAÇÃO','que saíam de circulação'],['> SÃO CONFERIDAS','para serem conferidas'],['> BOAS: VOLTAM ÀS RUAS','voltavam para as ruas'],['> GASTAS: DESTRUÍDAS','eram destruídas']],'As notas que saíam',{});
B.title('NOTAS USADAS','Sem registro de numeração.','Por isso, a caixa-forte',{big:'sem nenhum registro',size:100});
B.anim('pacote','Era dinheiro de verdade',{carimbo:'impossível de rastrear'});
B.title('PARA QUEM CHEGASSE ATÉ ELE','O alvo perfeito.','E, para alguém que conseguisse',{big:'o alvo perfeito',size:120});

// ---------- 2 ----------
CH('Alguns meses antes');
B.chapter(2,'A casa da Rua 25 de Março','Alguns meses antes');
B.title('ABRIL — MAIO DE 2005','Rua 25 de Março, nº 1071','Alguns meses antes',{big:'alugou uma casa',size:96});
B.note([['A FACHADA:',0],['> EMPRESA DE GRAMA SINTÉTICA','empresa de grama sintética'],['> DOCUMENTOS FALSOS','documentos falsos']],'Na fachada',{stamp:['FALSA','documentos falsos']});
B.checklist('O QUE A "GRAMA" EXPLICAVA',[['TERRA SAINDO',1,'a entrada e a saída de terra'],['SACOS',1,'os sacos'],['CAMINHONETES',1,'as caminhonetes'],['BARULHO',1,'e o barulho']],'A escolha não foi por acaso',{});
B.anim('fachada','Os vizinhos viam homens',{});
B.checklist('VISITAS À CASA',[['POLÍCIA',0,'a polícia'],['COMPANHIA DE ENERGIA',0,'a companhia de energia'],['VIGILÂNCIA SANITÁRIA',0,'vigilância sanitária']],'Segundo um dos envolvidos',{});
B.title('NA RUA 25 DE MARÇO','Ninguém desconfiou.','Ninguém desconfiou de nada',{big:'Ninguém desconfiou',size:120});

// ---------- 3 ----------
CH('Dentro da casa, começou a obra');
B.chapter(3,'Oitenta metros debaixo da terra','Dentro da casa, começou a obra');
B.anim('tunel','Dentro da casa, começou a obra',{dur:12});
B.anim('tunel_dentro','Por isso, as paredes foram escoradas',{legenda:'ESCORAS DE MADEIRA · LONA · LUZ ELÉTRICA'});
B.numero(3,'',' MESES','DE ESCAVAÇÃO','Ao todo, foram cerca de três meses',{});
B.anim('mapa_centro','quase oitenta metros de túnel',{tunel:'quase oitenta metros de túnel',rotulo:'POR BAIXO DA AVENIDA'});
B.numero(30,'',' TONELADAS','DE TERRA RETIRADA','Saíram de lá cerca de trinta',{sub:'≈ 6 CAMINHÕES'});
B.title('A POLÍCIA FEDERAL CALCULOU','Centenas de milhares de reais.','A Polícia Federal calculou',{big:'a obra custou',size:86});

// ---------- 4 ----------
CH('Cavar não bastava');
B.chapter(4,'O mapa do cofre','Cavar não bastava');
B.title('O PROBLEMA','Onde subir?','Cavar não bastava',{big:'exatamente embaixo da caixa-forte',size:130});
B.silhueta('O EX-VIGILANTE','Segundo a investigação',{n:1});
B.anim('planta','passou ao grupo as informações',{cofre:'onde ficava o cofre',cameras:'onde estavam as câmeras',alarmes:'os alarmes',sensores:'e os sensores'});
B.numero(2,'R$ ',' MILHÕES','PELA AJUDA','Ele teria recebido',{sub:'SEGUNDO A INVESTIGAÇÃO'});
B.card(IMG_BC2,'Com esse mapa',{labels:[['O ALVO',0.4]]});

// ---------- 5 ----------
CH('Na sexta-feira, 5 de agosto');
B.chapter(5,'O fim de semana','Na sexta-feira, 5 de agosto');
B.anim('cofre','Na sexta-feira, 5 de agosto',{corte:'Com serras de disco',dur:6});
B.anim('cctv','O alarme não tocou',{empilhadeira:'bloqueada por uma empilhadeira'});
B.title('A ESCOLHA','Só notas de R$ 50.','Lá dentro, os homens',{big:'notas de cinquenta reais',size:110});
B.anim('dinheiro','O dinheiro foi colocado em bacias',{valor:'Foram três toneladas e meia',rotulo:'BACIAS, CORDAS E ROLDANAS'});
B.note([['NA SAÍDA:',0],['> CAL PELO CAMINHO','espalharam cal'],['> SEM DIGITAIS','impressões digitais']],'Antes de ir embora',{});

// ---------- 6 ----------
CH('O furto ficou escondido');
B.chapter(6,'Segunda-feira, 8h20','O furto ficou escondido');
B.anim('calendario','O furto ficou escondido',{marcas:[null,null,null,'às oito e vinte da manhã']});
B.title('8 DE AGOSTO · 08:20','Um buraco no chão.','os funcionários abriram a caixa-forte',{big:'encontraram o buraco',size:110});
B.card(IMG_PF1,'A Polícia Federal chegou',{labels:[['BANCO CENTRAL · FORTALEZA',0.4]]});
B.anim('tunel_dentro','Os agentes seguiram o túnel',{rotulo:'8 DE AGOSTO · A POLÍCIA NO TÚNEL',legenda:'DO COFRE ATÉ A CASA DA RUA 25 DE MARÇO',vel:0.6});
B.note([['ENCONTRADO NA CASA:',0],['> FERRAMENTAS','ficaram ferramentas'],['> RESTOS DE COMIDA','restos de comida'],['> BEBIDA ISOTÔNICA','bebida isotônica'],['> POMADA CONTRA ASSADURAS','pomada contra assaduras']],'Lá dentro, ficaram ferramentas',{});
B.title('O VALOR','Calculado na balança.','A notícia correu o mundo',{big:'pesando o que faltava',size:110});

// ---------- 7 ----------
CH('O primeiro erro veio rápido');
B.chapter(7,'Os carros à vista','O primeiro erro veio rápido');
B.title('9 DE AGOSTO','O primeiro erro.','O primeiro erro veio rápido',{big:'entrou numa revenda de carros',size:120});
B.numero(10,'≈ ',' CARROS','À VISTA, EM NOTAS DE R$ 50','comprou de uma só vez',{});
B.anim('cegonha','Os carros foram colocados',{parado:'a polícia parou o caminhão'});
B.title('DENTRO DOS CARROS','Milhões em notas de R$ 50.','Escondidos dentro dos carros',{big:'milhões de reais',size:96});
B.silhueta('O DONO DA TRANSPORTADORA','O homem que levava a carga',{n:1});

// ---------- 8 ----------
CH('Mas a polícia não era a única');
B.chapter(8,'O sequestro','Mas a polícia não era a única');
B.title('OUTUBRO DE 2005','Os outros caçadores.','Mas a polícia não era a única',{big:'caçando o dinheiro',size:110});
B.silhueta('LUÍS FERNANDO RIBEIRO','Em outubro de 2005',{n:1});
B.numero(2,'R$ ',' MILHÕES','DE RESGATE','Os sequestradores pediram',{sub:'O RESGATE FOI PAGO'});
B.note([['O DESFECHO:',0],['> ENCONTRADO MORTO','encontrado morto'],['> INTERIOR DE MINAS GERAIS','no interior de Minas Gerais'],['> POLICIAIS CIVIS ENVOLVIDOS','participação de policiais civis']],'Mesmo assim, dois dias depois',{});
B.title('O RASTRO','Sem um único tiro.','A fortuna que tinha saído',{big:'rastro de violência',size:110});

// ---------- 9 ----------
CH('A Polícia Federal montou');
B.chapter(9,'A caça','A Polícia Federal montou');
B.title('POLÍCIA FEDERAL','Operação Toupeira.','A Polícia Federal montou',{big:'uma das maiores investigações',size:120});
B.anim('investigacao','Em setembro de 2005',{itens:[['O FURTO',0.2],['SET 2005 · R$ 12 MI','mais de doze milhões','PRESO'],['2007 · "O ENGENHEIRO"','Em 2007','PRESO'],['2008 · "ALEMÃO"','Em 2008','PRESO'],['2009 · "TATUZÃO"','Ele foi preso logo depois','PRESO']]});

// ---------- 10 ----------
CH('Nos anos seguintes');
B.chapter(10,'Onde foi parar o dinheiro','Nos anos seguintes');
B.numero(130,'+',' DENUNCIADOS','NA JUSTIÇA FEDERAL DO CEARÁ','mais de cento e trinta',{sub:'DEZENAS DE PROCESSOS'});
B.numero(100,'+',' CONDENADOS','A MAIORIA POR LAVAGEM DE DINHEIRO','Mais de cem foram condenadas',{});
B.checklist('ONDE O DINHEIRO SE ESCONDEU',[['CASAS',1,'em casas'],['CARROS',1,'carros'],['FAZENDAS E TERRENOS',1,'fazendas'],['EMPRESAS DE FACHADA',1,'empresas de fachada']],'O dinheiro tinha sido espalhado',{});
B.anim('recuperado','Parte foi encontrada',{rec:'Parte foi encontrada',nunca:'nunca voltou'});

// ---------- 11 ----------
CH('O furto também expôs');
B.chapter(11,'As falhas do cofre','O furto também expôs');
B.checklist('AS FALHAS',[['SENSORES CONTRA ESCAVAÇÃO',0,'não tinha sensores']],'O furto também expôs',{});
B.anim('cctv','As câmeras não gravavam',{rotulo:'AS FALHAS',data:'06/08/2005',inicio:3*3600+40*60});
B.card(IMG_BC3,'Depois de agosto de 2005',{labels:[['SEGURANÇA REVISTA EM TODO O PAÍS',0.5]]});
B.title('O PONTO FRACO','Não era a porta. Era o chão.','O túnel da Rua 25 de Março',{big:'e sim no chão',size:96});

// ---------- 12 ----------
CH('A história virou livro');
B.chapter(12,'Vinte anos depois','A história virou livro');
B.linhaTempo([['2005','O FURTO',0.3],['2011','O FILME','virou filme em 2011'],['2011','FUGA DA PRISÃO','escapou em 2011'],['DEZ 2023','RECAPTURADO','dezembro de 2023']],'A história virou livro',{titulo:'DEPOIS DO FURTO'});
B.note([['DEPOIS DAS CONDENAÇÕES:',0],['> FUGAS DA PRISÃO','Alguns condenados fugiram'],['> FUGA EM 2011','escapou em 2011'],['> RECAPTURA: DEZ 2023','dezembro de 2023'],['> PENAS REDUZIDAS','penas reduzidas']],'Alguns condenados fugiram',{});
B.title('ATÉ HOJE','Onde está o dinheiro?','Mas, até hoje',{big:'a maior parte do dinheiro',size:110});

// ---------- ENCERRAMENTO ----------
CH('O furto ao Banco Central de Fortaleza não teve');
B.checklist('O FURTO NÃO TEVE',[['TIROS',0,'não teve tiros'],['REFÉNS',0,'reféns'],['PERSEGUIÇÕES',0,'nem perseguições']],'O furto ao Banco Central de Fortaleza não teve',{});
B.title('O QUE TEVE','Paciência.','Teve paciência',{big:'Teve paciência',size:160});
B.anim('tunel','Três meses cavando no escuro',{rotulo:'3 MESES NO ESCURO',dur:6});
B.card(IMG_BC2B,'Foi o maior furto a banco',{labels:[['O MAIOR FURTO A BANCO DO BRASIL',0.4]]});
B.anim('dinheiro','E, mais de vinte anos depois',{valor:'uma pergunta continua sem resposta',altura:'atravessaram aquele túnel',rotulo:'PARA ONDE FOI?'});
}
