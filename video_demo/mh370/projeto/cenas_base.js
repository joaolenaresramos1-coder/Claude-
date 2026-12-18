// ===== Cenas: "MH370 — a nova caça ao avião que sumiu" =====
window.YEARS={1:[2014,2014],2:[2024,2025],3:[2025,2025],4:[2025,2025],5:[2025,2026],6:[2026,2026],7:[2015,2017],8:[2014,2026],9:[2026,2027],10:[2026,2026],11:[2014,2026],12:[2027,2027]};

function buildScenes(){
// ---------- ABERTURA ----------
CH('No dia seis de dezembro de 2026');
B.card(IMG_OCEANO_PERTH,'No dia seis de dezembro de 2026',{labels:[['6 DE DEZEMBRO DE 2026',0.4],['SUL DO OCEANO ÍNDICO · FOTO DA ISS (NASA)',1.6]]});
B.title('SUL DO OCEANO ÍNDICO','Um dos lugares mais isolados.','para um dos lugares',{big:'mais isolados do planeta',size:100});
B.title('A BORDO','Robôs para o fundo do mar.','A bordo, robôs',{big:'milhares de metros',size:110});
B.numero(239,'',' PESSOAS','A BORDO DO BOEING 777','A missão é encontrar',{sub:'QUASE 13 ANOS SEM RESPOSTA'});
B.card(IMG_AURORA_INDICO,'e que ninguém conseguiu achar',{labels:[['QUASE 13 ANOS SEM RESPOSTA',0.4],['SUL DO OCEANO ÍNDICO · ISS (NASA)',1.4]]});
B.title('O ACORDO','Só recebe se encontrar.','Desta vez, a empresa',{big:'só recebe se encontrar',size:110});
B.title('NESTE VÍDEO','O que já foi feito.','Neste vídeo',{big:'o que as novas buscas já fizeram',size:110});
B.checklist('NESTE VÍDEO',[['ONDE OS ROBÔS PROCURAM AGORA',1,'onde os robôs estão procurando'],['A ÚLTIMA CHANCE?',0,'a última chance']],'onde os robôs estão procurando',{});
B.title('O MAIOR MISTÉRIO','Da aviação.','de resolver o maior mistério',{big:'mistério da aviação',size:120});

// ---------- 1 ----------
CH('Para entender a nova caça');
B.chapter(1,'O ponto de partida','Para entender a nova caça');
B.card(IMG_BOEING777,'Para entender a nova caça',{labels:[['BOEING 777 · O MESMO MODELO DO MH370',0.4],['FOTO: AVIÃO DA NASA',1.4]]});
B.card(IMG_KUALA_LUMPUR,'Em março de 2014',{labels:[['KUALA LUMPUR À NOITE · ISS',0.4]]});
B.anim('rota_voo','e saiu do radar',{volta:'menos de uma hora',pings:'Durante horas'});
B.anim('arcos','Esses sinais não dizem',{distancia:'apenas a que distância',arcos:'Com eles, os investigadores',setimo:'chamada de sétimo arco'});
B.title('A APOSTA','Uma empresa privada.','E foi uma empresa privada',{big:'decidiu apostar nela',size:110});

// ---------- 2 ----------
CH('Em junho de 2024');
B.chapter(2,'Sem achado, sem pagamento','Em junho de 2024');
B.card(IMG_AUSTRALIA_COSTA,'Em junho de 2024',{labels:[['JUNHO DE 2024 · O PLANO',0.4],['COSTA OESTE DA AUSTRÁLIA · ISS (NASA)',1.4]]});
B.anim('contrato','um plano para vasculhar',{area:'quinze mil quilômetros',carimbo:'A aprovação final veio',regra:'O acordo tem uma regra rara',valor:'setenta milhões de dólares'});
B.title('PARA ISSO','Uma arma especial.','Para fazer essa aposta',{big:'uma arma especial',size:120});

// ---------- 3 ----------
CH('Essa arma são veículos');
B.chapter(3,'Os robôs do fundo do mar','Essa arma são veículos');
B.card(IMG_AUV_BORDO,'Essa arma são veículos',{labels:[['VEÍCULOS SUBMARINOS AUTÔNOMOS',0.4],['FOTO ILUSTRATIVA · NASA, 2012 (OUTRA MISSÃO)',1.4]]});
B.anim('auv','São robôs em forma de torpedo',{desce:'descem sozinhos',varre:'eles varrem o solo'});
B.card(IMG_NAVIO_ROBOS,'Cada robô trabalha',{labels:[['NAVIO DE PESQUISA E ROBÔS MARINHOS',0.4],['FOTO ILUSTRATIVA · NASA',1.4]]});
B.anim('sonar','O sonar desenha',{objeto:'cada objeto estranho'});
B.title('MAS','O primeiro teste durou pouco.','Mas o primeiro teste',{big:'durou pouco',size:100});

// ---------- 4 ----------
CH('A busca começou no primeiro');
B.chapter(4,'A primeira tentativa','A busca começou no primeiro');
B.title('2025','A busca começa.','A busca começou no primeiro',{big:'primeiro semestre de 2025',size:130});
B.card(IMG_MAR_ALTO,'Poucas semanas depois',{labels:[['MAR AGITADO · FOTO ILUSTRATIVA (NASA)',0.4]]});
B.anim('tempestade','Com a chegada do inverno',{ondas:'as ondas ficaram altas',suspensa:'A operação foi suspensa'});
B.card(IMG_CICLONE_SUL,'Nenhum destroço tinha aparecido',{labels:[['NENHUM DESTROÇO',0.3],['CICLONE NO OCEANO AUSTRAL · NASA',1.4]]});
B.title('NO FIM DO ANO','Um navio no horizonte.','Até que, no fim do ano',{big:'apareceu de novo no horizonte',size:100});

// ---------- 5 ----------
CH('No dia trinta de dezembro');
B.chapter(5,'A volta do Armada','No dia trinta de dezembro');
B.anim('cronologia','No dia trinta de dezembro',{marcos:[[2025.25,'2025|1ª TENTATIVA','No dia trinta de dezembro',1,'#8a857a'],[2025.997,'30 DEZ 2025|ARMADA 86-05','a busca recomeçou com o navio',0,GOLD]],seguir:1,rotulo:'A VOLTA DO NAVIO'});
B.card(IMG_LANCAMENTO,'Durante quase um mês',{labels:[['QUASE UM MÊS DE VARREDURA',0.4],['FOTO ILUSTRATIVA · NASA',1.4]]});
B.title('23 DE JANEIRO DE 2026','O navio vai embora.','No dia vinte e três',{big:'deixou a área de busca',size:110});
B.card(IMG_AMANHECER_INDICO,'A empresa ficou em silêncio',{labels:[['SEMANAS DE SILÊNCIO',0.4],['SUL DO OCEANO ÍNDICO · ISS (NASA)',1.4]]});
B.title('A RESPOSTA','No aniversário do sumiço.','E ela veio no aniversário',{big:'aniversário do desaparecimento',size:100});

// ---------- 6 ----------
CH('Em março de 2026');
B.chapter(6,'Não está onde procuramos','Em março de 2026');
B.card(IMG_AURORA_PERTH,'Em março de 2026',{labels:[['MARÇO DE 2026 · 12 ANOS DO SUMIÇO',0.4],['AURORA SOBRE O ÍNDICO · ISS (NASA)',1.4]]});
B.silhueta('OLIVER PLUNKETT · DIRETOR EXECUTIVO','O diretor executivo',{n:1});
B.numero(151,'',' DIAS NO MAR','OCEAN INFINITY · DECLARAÇÃO DE MARÇO DE 2026','cento e cinquenta e um dias',{});
B.anim('mapa_busca','mapeado mais de',{total:'mapeado mais de',oi:'desde 2018',nova:'desde 2018',carimbo:'não conseguiu encontrar',carimboTxt:'AVIÃO NÃO ENCONTRADO',zoom:1.6,feitoTxt:'2025–26 · VASCULHADO'});
B.title('NAS PALAVRAS DELE','Não está onde procuramos.','dizer com confiança',{big:'não está onde eles procuraram',size:96});
B.title('PARECIA O FIM','Uma porta aberta.','Parecia o fim',{big:'deixou uma porta aberta',size:120});
B.title('A EXPLICAÇÃO','Estava no próprio oceano.','E a explicação estava',{big:'o próprio oceano',size:100});

// ---------- 7 ----------
CH('A partir de 2015');
B.chapter(7,'As pistas do mar','A partir de 2015');
B.card(IMG_REUNIAO_RADAR,'A partir de 2015',{labels:[['ILHA DA REUNIÃO',0.4],['IMAGEM DE RADAR · NASA',1.4]]});
B.anim('flaperon','O primeiro foi um flaperon',{cracas:'uma parte da asa'});
B.anim('deriva','Depois vieram fragmentos',{flaperon:'na costa da África',africa:'a Tanzânia e as Ilhas',estudo:'O estudo final, de 2017'});
B.title('UMA PERGUNTA','Ainda sem resposta.','uma pergunta ainda divide',{big:'divide os especialistas',size:120});

// ---------- 8 ----------
CH('A pergunta é');
B.chapter(8,'A linha no oceano','A pergunta é');
B.card(IMG_SATELITE_ORBITA,'A pergunta é',{labels:[['A QUE DISTÂNCIA DO 7º ARCO?',0.4],['SATÉLITE EM ÓRBITA · FOTO ILUSTRATIVA (NASA)',1.4]]});
B.anim('planeio','Se ele mergulhou',{mergulho:'Se ele mergulhou',planeio:'Se alguém planou',conclusao:'não estava preparado para pousar'});
B.anim('mapa_busca','Por isso, a nova busca',{nova:'faixas próximas da linha',falta:'nunca foram examinados',zoom:2.4,rotulo:'A NOVA BUSCA · TRECHOS AO LADO DO 7º ARCO (ESQUEMA)'});
B.title('A DECISÃO','A Malásia insiste.','E foi nesses trechos',{big:'decidiu insistir',size:120});

// ---------- 9 ----------
CH('Em vinte e nove de junho');
B.chapter(9,'A prorrogação','Em vinte e nove de junho');
B.silhueta('ANTHONY LOKE · MINISTRO DOS TRANSPORTES','Em vinte e nove de junho',{n:1});
B.anim('cronologia','anunciou que o contrato',{marcos:[[2026.49,'29 JUN 2026|PRORROGAÇÃO','anunciou que o contrato',1,GOLD],[2027.49,'30 JUN 2027|FIM DO CONTRATO','prorrogado até trinta de junho',0,RED]],rotulo:'O NOVO PRAZO'});
B.numero(7400,'≈ ',' KM²','AINDA FALTAM VASCULHAR','Faltam cerca de',{sub:'QUASE METADE DOS 15 MIL KM²'});
B.anim('janela','Mas a busca não poderia',{janela:'O mar do sul só fica'});
B.card(IMG_SHARK_BAY,'E a notícia de que ela voltaria',{labels:[['A NOTÍCIA CHEGA ÀS FAMÍLIAS',0.4],['COSTA OESTE DA AUSTRÁLIA · ISS (NASA)',1.4]]});

// ---------- 10 ----------
CH('Na sexta-feira');
B.chapter(10,'O e-mail das famílias','Na sexta-feira');
B.anim('dezembro','Na sexta-feira',{dias:[[4,'FAMÍLIAS|ANUNCIAM','Na sexta-feira',GOLD],[6,'A BUSCA|RECOMEÇA','No dia seis, a busca','#ff9b8a'],[7,'MINISTÉRIO|CONFIRMA','No dia sete','#7fd1b0']],email:'recebeu um e-mail'});
B.numero(60,'',' DIAS','DE BUSCA, DE FORMA INTERMITENTE','A operação será feita',{sub:'NA ÁREA DE MAIOR PROBABILIDADE'});
B.title('ONDE','Na área de maior probabilidade.','na área considerada',{big:'maior probabilidade',size:90});
B.title('MAS','Nem todos estão otimistas.','Mas nem todo mundo',{big:'está otimista',size:110});

// ---------- 11 ----------
CH('Alguns especialistas lembram');
B.chapter(11,'O outro lado','Alguns especialistas lembram');
B.anim('mapa_busca','Alguns especialistas lembram',{antigas:'cento e vinte mil',carimbo:'nada foi encontrado',carimboTxt:'NADA ENCONTRADO',zoom:1.8,rotulo:'A BUSCA ORIGINAL · 2014–2017 (ESQUEMA)'});
B.title('PESQUISADORES INDEPENDENTES','Outros pontos de queda.','Pesquisadores independentes',{big:'outros pontos de queda',size:110});
B.checklist('OUTRAS HIPÓTESES',[['CÁLCULOS DE COMBUSTÍVEL',1,'cálculos de combustível'],['CORRENTES MARINHAS',1,'de correntes'],['RÁDIO AMADOR · CONTESTADO',0,'registros de rádio amador']],'com base em cálculos',{});
B.anim('relevo','E há um limite físico',{encosta:'encosta íngreme',sombra:'o sonar pode passar'});
B.card(IMG_RELEVO,'Por isso, cada faixa',{labels:[['CADA FAIXA LIMPA TAMBÉM CONTA',0.4],['RELEVO DO SUL DO ÍNDICO · ILHA KERGUELEN (NASA)',1.4]]});
B.title('POR ISSO','Os próximos meses importam.','E é isso que torna',{big:'tão importantes',size:100});

// ---------- 12 ----------
CH('A janela de tempo bom');
B.chapter(12,'O que vem agora','A janela de tempo bom');
B.anim('cronologia','A janela de tempo bom',{marcos:[[2026.93,'6 DEZ 2026|BUSCA RETOMADA','A janela de tempo bom',1,GOLD],[2027.3,'ABR 2027|FIM DO MAR CALMO','vai até abril de 2027',0,'#7fd1b0'],[2027.49,'JUN 2027|FIM DO CONTRATO','o contrato termina em junho',1,RED]],rotulo:'OS PRÓXIMOS MESES'});
B.checklist('ATÉ JUNHO DE 2027',[['ENCONTRA O AVIÃO · US$ 70 MI',1,'ou a Ocean Infinity encontra']],'Até lá',{});
B.title('OU','Risca a área do mapa.','ou termina de riscar',{big:'a área mais provável',size:110});
B.card(IMG_AURORA_ISS,'As famílias pediram',{labels:[['AS FAMÍLIAS ESPERAM',0.4],['SUL DO OCEANO ÍNDICO · ISS (NASA)',1.4]]});
B.title('ATÉ AGORA','Nenhum destroço novo.','Até agora, nenhum',{big:'nenhum destroço novo',size:120});

// ---------- ENCERRAMENTO ----------
CH('No começo deste vídeo');
B.anim('mapa_busca','No começo deste vídeo',{falta:'numa faixa estreita',zoom:2.6,rotulo:'ONDE OS ROBÔS PROCURAM AGORA (ESQUEMA)'});
B.title('SE O AVIÃO ESTIVER ALI','O mistério pode acabar.','Se o avião estiver ali',{big:'o mistério pode acabar',size:110});
B.title('SE NÃO ESTIVER','Talvez ninguém volte.','Se não estiver',{big:'ninguém volte a procurar',size:110});
B.title('E VOCÊ?','O MH370 vai ser encontrado?','vai ser encontrado desta vez',{big:'Deixe nos comentários',size:84});
B.title('ACOMPANHE O CANAL','Para saber o resultado.','acompanhe o canal',{big:'saber o resultado',size:100});
}
