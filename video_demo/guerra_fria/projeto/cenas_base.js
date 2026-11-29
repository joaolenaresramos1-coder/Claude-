// ===== Cenas: "A Guerra Fria" =====
window.YEARS={1:[1945,1945],2:[1946,1947],3:[1948,1949],4:[1952,1961],5:[1950,1953],6:[1957,1960],7:[1961,1963],8:[1959,1962],9:[1964,1979],10:[1972,1983],11:[1985,1989],12:[1990,1991]};

function buildScenes(){
// ---------- ABERTURA ----------
CH('Na manhã de 27 de outubro de 1962');
B.card('c00_0_commander_patrick_j_hannifin_prospective.jpg','Na manhã de 27 de outubro de 1962',{labels:[['27 OUT 1962',0.4],['MAR DO CARIBE','navegava escondido']]});
B.card('c00_0_soviet_freighter_anesov_being_escorted.jpg','Lá em cima, navios americanos',{labels:[['CARGAS DE PROFUNDIDADE','cargas de profundidade']]});
B.note([['DENTRO DO SUBMARINO:',0],['> CALOR ACIMA DE 40 °C','o calor passava'],['> AR ACABANDO','o ar estava acabando'],['> SEM CONTATO COM MOSCOU','não tinha contato']],'Dentro do submarino',{});
B.title('O QUE OS AMERICANOS NÃO SABIAM','Um torpedo nuclear.','O que os americanos não sabiam',{big:'ogiva nuclear',size:120});
B.checklist('LANÇAMENTO: 3 OFICIAIS',[['OFICIAL 1: SIM',1,'Dois disseram sim'],['OFICIAL 2: SIM',1,'Dois disseram sim'],['VASILI ARKHIPOV: NÃO',0,'disse não']],'Bastava a concordância',{});
B.silhueta('VASILI ARKHIPOV','O terceiro, um homem chamado',{n:1});
B.card('c00_4_pictorial_newsmap_illustrating_the_u_s.jpg','Aquele foi talvez o momento',{labels:[['O MOMENTO MAIS PERIGOSO',0.5]]});
B.title('1945 — 1991','A GUERRA FRIA','Esta é a história da Guerra Fria',{big:'Guerra Fria',size:120});

// ---------- 1 ----------
CH('Em abril de 1945');
B.chapter(1,'Os aliados que viraram rivais','Em abril de 1945');
B.card('c01_3_walk_through_ruin_two_japanese_civilians.jpg','Em abril de 1945',{labels:[['ABR 1945 · RIO ELBA',0.4]]});
B.card('c01_1_official_pictures_of_meeting_of_stalin_c.jpg','Juntos, tinham derrotado Hitler',{labels:[['ALIADOS... POR ENQUANTO','Mas aquela amizade']]});
B.comparar('c02_0_president_harry_truman_and_family_membe.jpg','c01_2_official_pictures_of_meeting_of_stalin_c.jpg','EUA','URSS','De um lado estavam os Estados Unidos',{swipe:'Do outro, a União Soviética'});
B.numero(20,'+',' MILHÕES','DE MORTOS SOVIÉTICOS','mais de vinte milhões',{sub:'NA SEGUNDA GUERRA MUNDIAL'});
B.card('c01_1_crimean_conference_prime_minister_winsto.jpg','Em fevereiro daquele ano',{labels:[['FEV 1945 · YALTA',0.4],['CHURCHILL · ROOSEVELT · STALIN','Roosevelt, Churchill e Stalin']]});
B.card('c01_0_members_of_the_big_three_seated_at_tabl.jpg','Em poucos meses, as promessas',{labels:[['AS PROMESSAS DESMORONAM',0.5]]});
B.card('c01_2_hiroshima_a_huge_junk_pile_a_two_foot_la.jpg','E em agosto de 1945',{labels:[['AGO 1945 · HIROSHIMA',0.4]],stamp:['BOMBA ATÔMICA','a bomba atômica']});

// ---------- 2 ----------
CH('Em março de 1946');
B.chapter(2,'A Cortina de Ferro','Em março de 1946');
B.card('c02_0_the_churchills_go_to_lunch_boston_a_larg.jpg','Em março de 1946',{labels:[['WINSTON CHURCHILL',0.4],['MAR 1946 · FULTON, EUA','Fulton']]});
B.anim('cortina','Ele disse que, do Báltico ao Adriático',{});
B.card('c02_2_confer_with_truman_dr_vannevar_bush_left.jpg','No ano seguinte, o presidente Harry Truman',{labels:[['HARRY TRUMAN',0.4]],stamp:['DOUTRINA TRUMAN','Era a Doutrina Truman']});
B.card('c02_0_marshall_plan_anniversary_a_bound_report.jpg','Logo depois veio o Plano Marshall',{labels:[['O PLANO MARSHALL',0.4],['BILHÕES DE DÓLARES','bilhões de dólares']]});
B.card('c02_1_fred_uden_frygt_sikkerhed_gennem_samarbe.jpg','Os soviéticos recusaram a ajuda',{labels:[['CARTAZ DO PLANO MARSHALL',0.4]]});
B.title('A POLÍTICA AMERICANA','Contenção.','Nascia a ideia que guiaria',{big:'contenção',size:130});

// ---------- 3 ----------
CH('A Alemanha derrotada foi dividida');
B.chapter(3,'Berlim isolada','A Alemanha derrotada foi dividida');
B.card('c03_2_aerial_view_of_stresemann_strasse_berli.jpg','A Alemanha derrotada foi dividida',{labels:[['4 ZONAS DE OCUPAÇÃO',0.5],['BERLIM: UMA ILHA','como uma ilha']]});
B.card('c03_0_checking_point_in_the_u_s_sector_of_berl.jpg','Em junho de 1948, Stalin fechou',{labels:[['JUN 1948 · O BLOQUEIO',0.4]],stamp:['BLOQUEADO','fechou todas']});
B.numero(2,'+',' MILHÕES','DE PESSOAS ISOLADAS','Mais de dois milhões de pessoas',{sub:'SEM COMIDA E SEM CARVÃO'});
B.card('c03_0_berlin_airlift_of_1948_1949_broke_throug.jpg','A resposta dos aliados foi inédita',{labels:[['ABASTECER UMA CIDADE PELO AR',0.5]]});
B.anim('ponte','Durante quase onze meses',{});
B.card('c03_1_map_showing_routes_of_u_s_air_force_c_5.jpg','Um piloto americano começou',{labels:[['AS ROTAS DA PONTE AÉREA',0.4],['DOCES DE PARAQUEDAS','doces amarrados']]});
B.linhaTempo([['MAI 1949','FIM DO BLOQUEIO','Em maio de 1949'],['1949','NASCE A OTAN','nasceram a OTAN'],['1949','DUAS ALEMANHAS','duas Alemanhas'],['AGO 1949','BOMBA SOVIÉTICA','E em agosto']],'Em maio de 1949',{titulo:'1949 · O ANO QUE MUDOU TUDO'});

// ---------- 4 ----------
CH('A partir dali, as duas potências');
B.chapter(4,'A corrida nuclear','A partir dali, as duas potências');
B.card('c04_0_mushroom_cloud_with_ships_below_during.jpg','A partir dali, as duas potências',{labels:[['A CORRIDA NUCLEAR',0.4]]});
B.card('c04_3_aerial_view_of_atomic_bomb_test_on_biki.jpg','Em 1952, os Estados Unidos testaram',{labels:[['1952 · BOMBA DE HIDROGÊNIO',0.4]]});
B.numero(50,'',' MEGATONS','TSAR BOMBA · 1961','Em 1961, eles explodiram a Tsar Bomba',{sub:'A MAIOR EXPLOSÃO DA HISTÓRIA'});
B.card('c04_0_woman_in_bomb_shelter_which_is_stocked.jpg','Nas escolas americanas',{labels:[['ABRIGOS NUCLEARES','Famílias construíam abrigos']]});
B.card('c04_1_back_yard_h_bomb_shelter.jpg','Famílias construíam abrigos',{labels:[['ABRIGO NO QUINTAL',0.4]]});
B.title('DESTRUIÇÃO MÚTUA ASSEGURADA','Se um atacar, os dois somem.','Surgia uma lógica assustadora',{big:'os dois seriam aniquilados',size:96});
B.card('c04_4_gen_leslie_groves_r_and_dr_j_r_oppenhei.jpg','Era essa ameaça que',{labels:[['O MEDO QUE MANTINHA A PAZ',0.5]]});

// ---------- 5 ----------
CH('A Guerra Fria quase nunca era fria');
B.chapter(5,'A guerra que esquentou na Coreia','A Guerra Fria quase nunca era fria');
B.card('c05_2_seoul_under_siege.jpg','Em junho de 1950, a Coreia do Norte',{labels:[['JUN 1950 · A INVASÃO',0.4]]});
B.card('c05_0_american_soldiers_marching_to_the_front.jpg','Os Estados Unidos e as Nações Unidas',{labels:[['TROPAS DA ONU',0.4]]});
B.card('c05_4_dramatic_army_photo_shows_3rd_army_divis.jpg','Então, centenas de milhares',{labels:[['A CHINA ENTRA NA GUERRA','soldados chineses']]});
B.card('c05_6_close_support.jpg','O general MacArthur chegou a defender',{labels:[['MACARTHUR É DEMITIDO','foi demitido']]});
B.card('c05_2_fire_sweeps_seoul.jpg','A guerra terminou num armistício',{labels:[['1953 · ARMISTÍCIO',0.4]],stamp:['PAÍS DIVIDIDO','continua dividida']});
B.card('c05_1_homes_for_the_homeless.jpg','Milhões de pessoas morreram',{});
B.silhueta('ACUSADOS DE ESPIONAGEM','Enquanto isso, nos Estados Unidos',{n:5});
B.title('ESTADOS UNIDOS, ANOS 50','O medo vermelho.','Era a época do medo vermelho',{big:'medo vermelho',size:120});

// ---------- 6 ----------
CH('Em 4 de outubro de 1957');
B.chapter(6,'Satélites e espiões','Em 4 de outubro de 1957');
B.card('c06_sputnik_1.jpg','Em 4 de outubro de 1957',{labels:[['SPUTNIK 1',0.4],['4 OUT 1957','o primeiro satélite']]});
B.anim('orbita','Para os americanos, foi um choque',{});
B.card('c06_n0_mercury_redstone_4_spacecraft_launc.jpg','A corrida espacial tinha começado',{labels:[['A CORRIDA ESPACIAL',0.4]]});
B.title('CIA × KGB','A guerra nas sombras.','Ao mesmo tempo, uma guerra silenciosa',{big:'entre a CIA e a KGB',size:110});
B.card('c06_1_francis_gary_powers_is_shown_climbing_in.jpg','Em maio de 1960, um avião espião',{labels:[['MAI 1960 · AVIÃO ESPIÃO U-2',0.4],['FRANCIS GARY POWERS','Francis Gary Powers']]});
B.card('c06_0_pilot_francis_gary_powers_half_length_p.jpg','O governo americano disse',{labels:[['"UM AVIÃO METEOROLÓGICO"',0.5]]});
B.card('c06_1_castro_and_khrushchev_at_the_u_n_mao_is.jpg','Então Khrushchev, o líder soviético',{labels:[['NIKITA KHRUSHCHEV',0.4]],stamp:['MENTIRA EXPOSTA','A mentira foi exposta']});

// ---------- 7 ----------
CH('Berlim continuava sendo');
B.chapter(7,'O Muro','Berlim continuava sendo');
B.card('c07_b_c11_3_a_group_of_west_germans_peer_over_the_in.jpg','Berlim continuava sendo',{labels:[['MILHÕES FOGEM PARA O OCIDENTE','Milhões de alemães']]});
B.anim('muro','Na madrugada de 13 de agosto de 1961',{});
B.card('c07_4_building_berlin_wall.jpg','Em pouco tempo, o arame virou concreto',{labels:[['O MURO DE BERLIM',0.4]]});
B.card('c07_6_east_german_children_behind_barbed_wire.jpg','O Muro de Berlim cortou famílias',{labels:[['FAMÍLIAS SEPARADAS',0.5]]});
B.card('c07_7_young_man_looking_over_his_shoulder_as.jpg','Pessoas pularam de janelas',{});
B.numero(140,'',' MORTOS','TENTANDO ATRAVESSAR','Pelo menos cento e quarenta',{sub:'1961 — 1989'});
B.card('c07_0_president_john_f_kennedy_and_mayor_will.jpg','Em 1963, o presidente John Kennedy',{labels:[['JUN 1963 · KENNEDY EM BERLIM',0.4]]});
B.title('KENNEDY, 1963','"Ich bin ein Berliner."','eu sou um berlinense',{big:'eu sou um berlinense',size:120});

// ---------- 8 ----------
CH('Em 1959, uma revolução');
B.chapter(8,'Treze dias','Em 1959, uma revolução');
B.card('c08_0_fidel_castro_r_and_nikita_khrushchev_l.jpg','Em 1959, uma revolução',{labels:[['FIDEL CASTRO',0.4],['A 150 KM DA FLÓRIDA','a menos de duzentos']]});
B.card('c08_0_recruits_possibly_cuban_refugees_line_u.jpg','Em 1961, exilados cubanos',{labels:[['1961 · BAÍA DOS PORCOS',0.4]],stamp:['FRACASSO','e fracassaram']});
B.anim('cuba','No ano seguinte, aviões espiões',{});
B.card('c08_3_president_john_f_kennedy_head_and_shoul.jpg','Em 22 de outubro de 1962',{labels:[['22 OUT 1962 · KENNEDY NA TV',0.4]],stamp:['BLOQUEIO NAVAL','bloqueio naval']});
B.numero(13,'',' DIAS','O MUNDO À BEIRA DA GUERRA NUCLEAR','Durante treze dias',{});
B.card('c00_2_group_of_cuban_and_hungarian_demonstrat.jpg','Navios soviéticos seguiam',{labels:[['TENSÃO MÁXIMA',0.4]]});
B.card('c00_3_composite_photograph_of_three_images_ta.jpg','Um avião americano foi derrubado',{labels:[['ONU · EUA × URSS',0.4]]});
B.silhueta('VASILI ARKHIPOV DISSE NÃO','E foi no meio disso',{n:1});
B.checklist('O ACORDO · 28 OUT 1962',[['URSS RETIRA MÍSSEIS DE CUBA',1,'Khrushchev aceitou'],['EUA RETIRAM MÍSSEIS DA TURQUIA',1,'Em segredo'],['LINHA DIRETA WASHINGTON–MOSCOU',1,'linha direta']],'Em 28 de outubro',{});

// ---------- 9 ----------
CH('Mesmo assim, as guerras por procuração');
B.chapter(9,'O Vietnã','Mesmo assim, as guerras por procuração');
B.card('c09_2_u_s_helicopters_arriving_to_air_lift_vi.jpg','Mesmo assim, as guerras por procuração',{labels:[['VIETNÃ',0.4]]});
B.numero(500,'+',' MIL','SOLDADOS AMERICANOS · 1968','Em 1968, havia mais de quinhentos mil',{});
B.card('c09_1_soldiers_and_villagers_on_river_in_viet.jpg','Pela primeira vez, uma guerra chegava',{labels:[['A GUERRA NA TELEVISÃO',0.5]]});
B.card('c09_7_demonstrators_against_the_war_in_vietna.jpg','As imagens da ofensiva do Tet',{labels:[['PROTESTOS NOS EUA','enormes protestos']]});
B.linhaTempo([['1968','OFENSIVA DO TET','ofensiva do Tet'],['1973','EUA SE RETIRAM','se retiraram em 1973'],['1975','SAIGON CAI','Saigon caiu']],'Os americanos se retiraram',{titulo:'O FIM DA GUERRA DO VIETNÃ'});
B.card('c10_1_nikita_khrushchev_left_and_leonid_brezh.jpg','Do outro lado do mundo',{labels:[['1979 · AFEGANISTÃO',0.5]],stamp:['O VIETNÃ SOVIÉTICO','o seu próprio Vietnã']});

// ---------- 10 ----------
CH('Nos anos setenta veio');
B.chapter(10,'O degelo e o novo frio','Nos anos setenta veio');
B.title('ANOS 70','Détente.','Nos anos setenta veio',{big:'détente',size:130});
B.card('c10_0_president_richard_nixon_and_soviet_lead.jpg','Os dois lados assinaram acordos',{labels:[['NIXON E BREJNEV',0.4],['LIMITES ÀS ARMAS NUCLEARES','limitar armas']]});
B.card('c10_2_president_richard_nixon_with_left_to_ri.jpg','Em 1972, o presidente Richard Nixon',{labels:[['1972 · NIXON EM MOSCOU',0.4]]});
B.card('c10_n0_artist_s_concept_of_apollo_soyuz_sp.jpg','Em 1975, uma nave americana Apollo',{labels:[['1975 · APOLLO–SOYUZ',0.4]]});
B.card('c10_n0_onboard_photos_apollo_soyuz_test_pr.jpg','os astronautas apertaram as mãos',{labels:[['APERTO DE MÃOS NO ESPAÇO',0.4]]});
B.card('c10_3_ronald_reagan_half_length_portrait_stan.jpg','Mas o frio voltou',{labels:[['RONALD REAGAN',0.5]],stamp:['"IMPÉRIO DO MAL"','império do mal']});
B.silhueta('STANISLAV PETROV','Em setembro de 1983',{n:1});
B.title('26 SET 1983','Alarme falso.','Ele estava certo',{big:'era um erro do sistema',size:120});

// ---------- 11 ----------
CH('Em 1985, um novo líder');
B.chapter(11,'A queda do Muro','Em 1985, um novo líder');
B.card('c11_1_mr_gorbachev_visits_5_14_92.jpg','Em 1985, um novo líder',{labels:[['MIKHAIL GORBACHEV',0.4]]});
B.checklist('AS DUAS PALAVRAS',[['GLASNOST · TRANSPARÊNCIA',1,'glasnost'],['PERESTROIKA · REESTRUTURAÇÃO',1,'perestroika']],'Lançou duas palavras',{});
B.card('c11_2_barrier_in_berlin.jpg','Em 1986, o desastre nuclear de Chernobyl',{labels:[['1986 · CHERNOBYL',0.4]]});
B.card('c11_4_president_ronald_reagan_and_donald_rega.jpg','Gorbachev e Reagan se reuniram',{labels:[['1987 · TRATADO INF',0.4]]});
B.card('c11_0_brandenburg_gate_berlin_germany.jpg','Na Europa Oriental, os povos',{labels:[['PORTÃO DE BRANDEMBURGO',0.4]]});
B.card('c11_b_berlin_wall_graffiti.jpg','Na noite de 9 de novembro de 1989',{labels:[['9 NOV 1989',0.4]],stamp:['O MURO CAIU','Os guardas abriram']});
B.card('c11_1_berlin_brandenburg_gate.jpg','Famílias se reencontraram',{});

// ---------- 12 ----------
CH('Os regimes comunistas do Leste Europeu');
B.chapter(12,'O fim de um mundo','Os regimes comunistas do Leste Europeu');
B.card('c11_3_german_workers_clearing_away_debris_fro.jpg','Os regimes comunistas do Leste Europeu',{labels:[['OS REGIMES CAEM',0.4]]});
B.linhaTempo([['NOV 1989','QUEDA DO MURO',0.4],['OUT 1990','ALEMANHA REUNIFICADA','Em outubro de 1990'],['AGO 1991','GOLPE FRACASSA','Em agosto de 1991'],['DEZ 1991','FIM DA URSS','Em 25 de dezembro']],'Em outubro de 1990',{titulo:'O FIM DA UNIÃO SOVIÉTICA'});
B.card('c12_0_moscou_le_kremlin.jpg','Em 25 de dezembro de 1991',{labels:[['25 DEZ 1991 · KREMLIN',0.4]]});
B.card('c12_1_soldier_raising_the_soviet_flag_over_th.jpg','Naquela noite, a bandeira vermelha',{labels:[['A ÚLTIMA BANDEIRA',0.4]]});
B.title('25 DE DEZEMBRO DE 1991','A URSS deixa de existir.','O país simplesmente deixou de existir',{big:'deixou de existir',size:110});

// ---------- ENCERRAMENTO ----------
CH('A Guerra Fria terminou sem que');
B.title('1945 — 1991','Nenhum tiro direto.','A Guerra Fria terminou sem que',{big:'um único tiro',size:120});
B.card('c09_1_vietnamese_troops_rush_to_board_helicop.jpg','Mas ela custou milhões de vidas',{labels:[['MILHÕES DE VIDAS',0.4]]});
B.card('c04_1_mushroom_cloud_with_ships_below_during.jpg','encheu o planeta de armas',{});
B.card('c12_aldrin_lua.jpg','levou o ser humano até a Lua',{labels:[['1969 · A LUA',0.4]]});
B.silhueta('ARKHIPOV · PETROV','Em mais de uma ocasião',{n:2});
B.card('c07_1_this_segment_of_the_famous_berlin_wall_t.jpg','A cortina de ferro caiu',{labels:[['A CORTINA DE FERRO CAIU',0.4]]});
B.title('A GUERRA FRIA','A lição ficou?','A pergunta é se a lição ficou',{big:'lição',size:130});
}
