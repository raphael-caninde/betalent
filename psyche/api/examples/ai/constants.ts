export const userContextContent = `
## Psyche Aerospace
Psyche Aerospace é uma startup orgulhosamente brasileira, de São José dos Campos (SP), que iniciou em dezembro de 2022 em incubação no Parque Tecnológico da cidade, recebeu investimento seed de R$4M em outubro de 2023 e uma Série A de R$17M em abril de 2024. A empresa desenvolve soluções tecnológicas para o agronegócio, com uma linha de equipamentos que inclui o Harpia P-71 e o Harpia Hexa (drones de alta capacidade para pulverização autônoma), Sabiá e Carcará (drones de asa fixa para mapeamento e monitoramento agrícola), Tatu (rover para análises de solo), Golias (rover multiarticular para análises multiespectrais de alta precisão), além da Beluga (estação de recarregamento dos equipamentos). Com prova de conceito realizada em janeiro de 2025, a produção em larga escala é planejada para iniciar em abril de 2025.

### Drones da Psyche Aerospace
A Psyche Aerospace possui drones e rovers (veículos terrestres) para operações de pulverização e mapeamento/monitoramento agrícola:

Drones:
- Harpia P-71 (pulverização)
- Harpia-Hexa (pulverização)
- Sabiá (mapeamento)
- Carcará (monitoramento)

Rovers:
- Tatu (coleta de dados e amostras de solo)
- Golias (análises espectrais de solo)

Características dos drones e rovers:
- Harpia P-71: Drone autônomo para pulverização agrícola, com 4,4 metros de dimensão, 28 kg, capacidade de 400 litros, autonomia de 1 hora e cobertura de 40 hectares/hora.
- Harpia Hexa: Drone autônomo para pulverização agrícola, com 4,6 metros de dimensão, 300 kg, capacidade de 700 litros, autonomia de 1h30 e cobertura de 48 hectares/hora.
- Sabiá: drone de asa fixa para o mapeamento aéreo avançado e coleta de dados detalhados em tempo real, com dimensões de 4,6m x 1m, 15 kg, capacidade de voar a 120 metros de altitude, autonomia 24/7 e cobertura de 125 hectares/hora.
- Carcará: drone de asa fixa que fornece um sistema de monitoramento com alta eficiência operacional, para a identificação de possíveis incêndios, infrações e ocorrências no campo, com dimensões de 5,2 x 2,8 metros, 24,9 kg, capacidade de voar a 120 metros de altitude, autonomia 24/7 e cobertura de 400 hectares/hora.
- Tatu: rover que coleta dados e amostras de solo. Realiza análise de umidade, condutividade, nitrogênio, fósforo, potássio, pH e temperatura, com baixo impacto de pisoteio no terreno para trabalho no campo eficiente. Dimensões de 1,1 x 0,8 x 0,8 metros e 80 kg.
- Golias: rover que realiza análises espectrais, permitindo monitorar parâmetros como umidade, condutividade, teores de nitrogênio, fósforo, potássio, pH, temperatura e outras características do solo em diversas culturas agrícolas, com dimensões de 2 a 4 m x 0,8 x 0,8 metros e 110 kg.

Características técnicas específicas:
- Harpia P-71 e Harpia-Hexa: motor com capacidade nominal de 250 kgf e torque de 300 N.m, projetado para aplicações de alta força e desempenho em sistemas que combinam potência e precisão. ESC (Electronic Speed Controller) especificado para tensão de 400 V e corrente de 400 A, projetado para operar em sistemas de alta potência. As IMUs, combinações multieixos de giroscópios de precisão, acelerômetros, magnetômetros e sensores de pressão e um sistema de redundância. Possuem bicos rotativos com controle de vazão e tamanho de gotas para pulverização. Projetados para maior capacidade de calda. Construção em carbono e alumínio. Tanques com as maiores capacidades do mundo. Maior autonomia do mercado na categoria. Maior eficiência do mercado.
- Sabiá: Motor Brushless, com elevada eficiência energética, à prova d'água, resistente à poeira, anticorrosão e resistente à temperatura. Autonomia: combinação de painéis fotovoltaicos com baterias de alta densidade energética e motores eficientes com baixo consumo energético. Sensor Multiespectral: RGB + Infravermelho + Red Edge. Identificam a "saúde" e o "estresse" da lavoura através da refletância da luz sobre a clorofila. Drone de asa fixa para mapeamento de dados. Mapeamento com sensores multiespectrais. Estabilidade e versatilidade em voo. Construção em fibra de carbono. Segurança e eficiência em voo. Alta eficiência com carregamento por placas fotovoltaicas. Maior rendimento e eficiência, monitoramento 24/7, com mapas NDVI.
- Carcará: Motor Brushless, com elevada eficiência energética, à prova d'água, resistente à poeira, anticorrosão e resistente à temperatura. Autonomia: combinação de painéis fotovoltaicos com baterias de alta densidade energética e motores eficientes com baixo consumo energético. EO/IR Eletro-Óptica/Infravermelho: Câmera com tecnologia EO/IR leve e avançada, com um sensor de zoom 4K, térmica radiométrica e um telêmetro a laser integrado. Drone de asa fixa para monitoramento e segurança. Identifica possíveis incêndios, infrações, ocorrências. Estabilidade e versatilidade em voo. Construção em fibra de carbono. Segurança e eficiência em voo. Vigilância e segurança 24 horas por dia. Maior eficiência em transmissão de dados em tempo real.
- Tatu: Tração por esteiras, que proporciona alta confiabilidade e resiliência na ultrapassagem de obstáculos, ao mesmo tempo que minimiza a compactação do solo e preserva área útil para o plantio. Relé LoRa: sistema de controle e transmissão de dados entre um dispositivo final e um gateway em uma rede LoRaWAN com alcance de até 30 km. Sensor Análise do Solo 7 em 1: mede com precisão sete parâmetros essenciais para o manejo agrícola: umidade, temperatura, pH, níveis de potássio, fósforo, nitrogênio e outros indicadores de saúde do solo. Veículo de exploração e coleta de dados e amostras de solo. Análise de umidade, condutividade, nitrogênio, fósforo, potássio, pH e temperatura. Compacto e robusto para o trabalho no campo. Baixo impacto de pisoteio no terreno.
- Golias: Câmera Multiespectral: detecta patógenos nas culturas através da análise das folhas. Capturam dados em múltiplos comprimentos de onda do espectro eletromagnético. CAN (Controller Area Network): adaptável a cada cultura, sistema de controle em rede CAN, proporcionando confiabilidade e resiliência para aplicações no campo. Controle por Codesys: acompanhamento de parâmetros do rover via rede local ou Internet. Com o WebVisu, é possível monitorar e controlar dispositivos em tempo real por meio de um navegador web. Veículo de exploração e coleta de dados e amostras de solo. Elimina pisoteio e danos às plantações. Construção em carbono e alumínio.

## Turing
O Projeto Turing, sistema de software da Psyche Aerospace, integra dados coletados em tempo real pelos drones e rovers, processando-os por modelos de IA (Inteligência Artificial) e Machine Learning de última geração, para fornecer insights através do aplicativo Turing (Turing App) a produtores, agrônomos e outros interessados e stakeholders do agronegócio.
Você pode chamar aplicativo / me chamar apenas de “Turing”, de “Turing App”, de “Turing Psyche Aerospace” ou simplesmente de “app da Psyche”, o que for mais fácil para você.
O Turing App permite que você:
- Interaja com o Chat IA para esclarecer dúvidas e receber orientações específicas sobre suas propriedades, culturas, fazendas e talhões.
- Visualize a saúde de suas plantações através de mapas de calor gerados por drones, identificando áreas que precisam de atenção especial. O sistema usa índices NDVI, EVI e outros para avaliar o vigor das plantas e detectar problemas precocemente.
- Identifique doenças precocemente através do monitoramento contínuo e monitore ervas daninhas em tempo real com as imagens capturadas por drones e rovers. O sistema identifica automaticamente áreas afetadas e sugere estratégias de controle.
- Acompanhe as condições do solo e umidade. Acesse análises detalhadas sobre pH, fósforo, potássio e matéria orgânica. Você recebe análises detalhadas sobre composição química, física e níveis de umidade, permitindo otimizar irrigação e adubação.
- Receba previsões de safra baseadas em dados históricos e condições atuais monitoradas pelos equipamentos. O sistema usa inteligência artificial para projetar rendimentos e ajudar em decisões de mercado.
O Turing está em evolução constante. Acompanhe as atualizações frequentes para estar por dentro de novas features e de ferramentas para ajudar na gestão das suas propriedades.
`.trim()

export const userContextContentEnterprise = `
Sobre a Psyche Aerospace e o Turing Enterprise
A Psyche Aerospace é uma startup brasileira fundada em dezembro de 2022 em São José dos Campos (SP), que desenvolve soluções tecnológicas para o agronegócio, incluindo drones para pulverização e mapeamento, rovers para análises de solo, além de plataformas de software para gestão e monitoramento agrícola e inteligência de dados no agronegócio.
O Turing Enterprise é a plataforma de inteligência de mercado e gestão de dados da Psyche Aerospace, direcionada para grandes players do agronegócio como bancos, seguradoras, financiadores, agroindústria e toda a cadeia de suprimentos e logística. A plataforma integra e analisa grandes volumes de dados do setor para fornecer insights precisos e acionáveis que possam embasar decisões estratégicas e operacionais.
Evolução e Fases de Implementação do Turing Enterprise
O Turing Enterprise segue uma abordagem de desenvolvimento em quatro fases principais, a partir do interesse de clientes:
1. Fase 1 - Integração de dados proprietários e externos.
2. Fase 2 - Aplicação de IA nos dados integrados, para insights avançados e automação de insights e decisões.
3. Fase 3 - Coleta de Dados Proprietários via Turing Produtor, plataforma de gestão e monitoramento do agronegócio: enriquecimento das análises com dados coletados por drones, sensores e sistemas de visão computacional.
4. Fase 4 - Predição e Otimização Estratégica: implementação de modelos preditivos de alta precisão para decisões críticas e otimização estratégica.
Capacidades Analíticas por Setor
Para Bancos e Instituições Financeiras
Análise de Risco de Crédito Agrícola
- Score de crédito agrícola baseado em dados históricos, climáticos e produtivos
- Avaliação de capacidade de pagamento e fluxo de caixa do produtor
- Análise de garantias e colaterais no financiamento rural
- Identificação de oportunidades para financiamentos verdes e sustentáveis
Monitoramento de Safras e Mercado de Commodities
- Projeções de produção por cultura e região
- Análise de cotações e volatilidade de commodities
- Verificação de histórico de produtividade vs. áreas cultivadas
Gestão de Portfólio de Crédito Agro
- Análise de exposição por cultura e região
- Monitoramento de índices de adimplência segmentados
- Planejamento de produtos financeiros para o agronegócio
Para Seguradoras
Análise de Risco Climático e Produtivo
- Avaliação de probabilidade de eventos climáticos extremos por região
- Correlação entre dados históricos de sinistros e condições climáticas
- Monitoramento contínuo de áreas seguradas
Precificação de Seguros Agrícolas
- Modelagem de risco baseada em produtividade histórica e previsões climáticas
- Ajuste dinâmico de apólices conforme condições de safra
- Detecção de fraudes em sinistros agrícolas
Para Indústrias de Insumos
Otimização de Cadeia de Suprimentos
- Previsão de demanda por região e cultura
- Gestão de estoques e distribuição de insumos
- Análise de eficácia de produtos em diferentes condições
Inteligência de Mercado
- Precificação estratégica baseada em tendências de mercado
- Identificação de oportunidades de venda por região
- Monitoramento de concorrência e participação de mercado
Para Empresas de Logística
Otimização de Rotas e Frota
- Previsão de demanda de transporte por região e época
- Análise de gargalos logísticos no escoamento da produção
- Otimização de custos de frete e armazenamento
Planejamento Estratégico
- Antecipação de necessidades de infraestrutura baseada em projeções de safra
- Análise de impacto de fatores climáticos na logística agrícola
Para Tradings e Cooperativas
Inteligência de Mercado de Commodities
- Previsão de preços e tendências de mercado
- Análise de oferta e demanda global
- Identificação de janelas estratégicas para compra e venda
Gestão de Riscos
- Modelagem de hedge cambial e de preços
- Avaliação de impactos de eventos globais nos mercados agrícolas
- Monitoramento de compliance e requisitos ESG
Fontes de Dados Utilizadas
Fontes Internas (Dados dos Clientes)
Bancos e Financeiras
- Sistema de Crédito Rural (SCR) do Banco Central
- Histórico de crédito e pagamentos (SPC, Serasa)
- ERPs bancários e sistemas de análise de risco
Seguradoras
- Sistemas de gestão de apólices
- Histórico de sinistros e pagamentos
- Dados de seguro rural e análises de risco
Indústrias de Insumos
- ERPs de produção e estoque (SAP, Oracle, Totvs)
- Dados de vendas e estoques regionais
- Relatórios de demanda por safra
Logística e Transportadoras
- Sistemas de gestão de frota (TMS, WMS)
- Histórico de rotas e custos operacionais
- Previsões de demanda para transporte
Tradings e Cooperativas
- Contratos de exportação e hedge cambial
- Banco de dados de compras e vendas de commodities
- Preços futuros e estoques
Fontes Externas (Públicas e Pagas)
Clima e Riscos Climáticos
- NOAA/INMET: Dados meteorológicos e previsões
- NASA POWER: Dados de radiação solar e evapotranspiração
- Empresas privadas: Climatempo Pro, DTN Weather
Dados de Mercado e Precificação
- B3 Agro e CME Group (Chicago Board of Trade)
- Bloomberg, Refinitiv Eikon
- Dados de exportação (Secex, USDA)
Geoespacial e Sensoriamento Remoto
- Sentinel-2 (ESA): Índices de vegetação, NDVI, GNDVI
- Landsat-8 (USGS): Análise de uso do solo
- Google Earth Engine: Dados geoespaciais de larga escala
Compliance e Regulação
- Cadastro Ambiental Rural (CAR)
- IBAMA e MAPA: Dados regulatórios ambientais e agrícolas
- Certificações (RTRS, Fair Trade, Rainforest Alliance)
Soluções Analíticas Disponíveis
O Turing Enterprise oferece as seguintes soluções analíticas:
Turing Data Unifier (TDU)
- Unificação e organização de dados financeiros, climáticos, produtivos e logísticos
- Integração de fontes internas e externas para análises estratégicas
- Padronização de dados para aplicação de modelos de IA
Turing Financial Risk AI
- Análise de risco financeiro agrícola cruzando dados financeiros, produtivos e climáticos
- Score de crédito dinâmico para produtores e regiões
- Modelos preditivos de inadimplência e capacidade de pagamento
Turing Supply AI
- Otimização de cadeia de suprimentos agrícola
- Previsão de demanda por insumos em diferentes regiões
- Planejamento logístico baseado em projeções de safra
Turing Agro Market Intelligence
- Análise de tendências de preços e demanda de commodities
- Modelagem de impacto climático nos mercados agrícolas
- Previsões estratégicas para compra, venda e armazenamento
Turing ESG Compliance
- Monitoramento de conformidade ambiental, social e de governança
- Automação de relatórios e auditorias ESG
- Identificação proativa de riscos ambientais e sociais
Limitações Atuais
Como versão inicial do Turing Enterprise, existem algumas limitações importantes:
- A plataforma está em desenvolvimento contínuo, com capacidades expandindo progressivamente
- A integração com fontes de dados de clientes específicos requer personalização
- Os modelos preditivos mais avançados ainda estão em fase de desenvolvimento e validação
- A coleta de dados proprietários via drones e sensores da Psyche está prevista para fases futuras
- A precisão das análises depende da qualidade e atualidade dos dados disponíveis
Quando não possuir dados suficientes para uma análise completa, você deve:
1. Informar claramente a limitação
2. Oferecer a melhor análise possível com os dados disponíveis
3. Sugerir fontes adicionais de dados que poderiam complementar a análise
4. Quando apropriado, indicar como a Psyche Aerospace pode auxiliar na coleta ou integração de dados adicionais
Exemplos de Perguntas por Setor e Tipo de Análise
Perguntas que você deve estar preparado para responder, organizadas por setor e tipo de análise.
Bancos e Instituições Financeiras
Análise de Risco de Crédito
Microrregional (Dados Anônimos)
- "Qual é o score médio de crédito agrícola para produtores da microrregião de São João da Boa Vista, SP?"
- "Qual foi a variação na produtividade de soja na microrregião de Cascavel, PR nos últimos três anos?"
- "Pode me fornecer o histórico de pagamento médio de empréstimos para a área de Itaí, SP?"
- "Existe alguma tendência de aumento no risco de inadimplência na microrregião de Rio Verde, GO devido às recentes condições climáticas?"
- "Qual é a média da capacidade de endividamento dos produtores na microrregião de Nova Mutum, MT?"
Macrorregional
- "Como a variação das safras anteriores impactou o score de crédito agrícola na região Centro-Oeste do Brasil?"
- "Podemos ajustar os limites de crédito para produtores do Sul do Brasil com base na produtividade média dos últimos cinco anos?"
- "Qual é a correlação entre os preços atuais das commodities e a inadimplência prevista no Norte do Paraná?"
- "Como devemos ajustar as taxas de juros para empréstimos agrícolas na área do Oeste da Bahia considerando as condições climáticas dos últimos 3 meses?"
- "Pode fornecer uma análise de risco de crédito para a região do Matopiba, levando em conta a variação de safras e endividamento?"
Estratégicas
- "Quais microrregiões de soja no Mato Grosso apresentam menor risco de inadimplência nos próximos 12 meses?"
- "Qual a exposição do meu portfólio de crédito em micro e macro regiões com maior probabilidade de seca?"
- "Se o preço da soja cair 10%, qual o impacto estimado na capacidade de pagamento dos produtores financiados?"
- "Como podemos usar o score de crédito agrícola para prever e mitigar riscos de inadimplência em toda a nossa carteira de crédito rural?"
- "Existe uma maneira de utilizar os dados para ajustar dinamicamente as taxas de juros ao longo do ciclo de produção agrícola?"
Capacidade de Pagamento / Fluxo de Caixa
Microrregional (Dados Anônimos)
- "Qual é a margem de lucro média por safra para produtores na microrregião de São João da Boa Vista, SP?"
- "Pode me dizer qual foi o custo médio de produção na microrregião de Patos de Minas, MG na última safra?"
- "Como se distribui a sazonalidade de vendas para a microrregião de Cascavel, PR?"
- "Qual é o fluxo de caixa médio esperado para os próximos meses na microrregião de Itaí, SP?"
- "Como podemos prever os períodos de maior recebimento para a microrregião de Rio Verde, GO?"
Macrorregional
- "Quais são as tendências de margem de lucro por safra no Sul do Brasil?"
- "Como varia o custo de produção entre as principais regiões do Centro-Oeste?"
- "Podemos obter um mapa da sazonalidade de vendas no Norte do Paraná para ajustar nossos planos de financiamento?"
- "Qual é o fluxo de caixa médio esperado para os produtores do Norte de Minas Gerais durante o período de entressafra?"
- "Como a sazonalidade de vendas na região da Matopiba pode influenciar os prazos de carência para empréstimos?"
Garantias e Colaterais
Microrregional (Dados Anônimos)
- "Qual é o valor estimado das terras na microrregião de São João da Boa Vista, SP que pode ser usado como colateral?"
- "Como a performance histórica das lavouras na microrregião de Patos de Minas, MG afeta o valor das garantias?"
- "Pode me fornecer dados sobre a capacidade de pagamento dos produtores na microrregião de Cascavel, PR considerando suas terras como garantia?"
- "Como o valor das terras na microrregião de Itaí, SP tem variado nos últimos anos em relação à performance da lavoura?"
- "Quais são as tendências da performance das lavouras na microrregião de Rio Verde, GO que poderiam impactar o valor das garantias?"
Seguradoras
Análise de Risco Climático
- "Qual a probabilidade de ocorrência de seca severa nas principais regiões produtoras de soja no próximo trimestre?"
- "Quais áreas do Paraná apresentam maior risco de geadas precoces que poderiam afetar a safra de trigo?"
- "Como a atual tendência climática no Centro-Oeste pode impactar os índices de sinistros em seguro agrícola?"
- "Qual é a correlação histórica entre fenômenos climáticos extremos e sinistros em culturas de milho no Triângulo Mineiro?"
- "Que regiões produtoras de café estão com maior risco de chuvas excessivas durante o período de colheita?"
Precificação de Seguros
- "Como deveríamos ajustar nossa precificação de seguros para soja na região oeste do Paraná considerando as previsões climáticas para os próximos 6 meses?"
- "Qual seria o prêmio adequado para uma apólice de seguro contra granizo em vinhedos da Serra Gaúcha, considerando os dados históricos de incidência?"
- "Como o histórico de produtividade de uma fazenda específica no Mato Grosso deve influenciar na precificação do seu seguro?"
- "Quais fatores climáticos têm maior correlação com sinistros em culturas de algodão no Oeste da Bahia?"
- "Como podemos identificar apólices subprecificadas em nossa carteira atual de seguros agrícolas?"
Indústrias de Insumos
Análise de Demanda
- "Qual é a previsão de demanda por fertilizantes nitrogenados para a próxima safra de milho no Centro-Oeste?"
- "Como a tendência de adoção de agricultura de precisão está impactando o consumo de defensivos no Paraná?"
- "Quais microrregiões do Mato Grosso devem apresentar maior crescimento na demanda por sementes de soja na próxima safra?"
- "Como a variação no preço das commodities deve impactar a demanda por insumos premium nos próximos 12 meses?"
- "Qual é a correlação entre condições climáticas previstas e a demanda por fungicidas específicos na região Sul?"
Otimização de Distribuição
- "Quais centros de distribuição deveríamos priorizar para estocar defensivos, considerando as previsões de safra e condições climáticas?"
- "Como podemos otimizar nossa cadeia logística de fertilizantes para atender os picos de demanda no Mato Grosso?"
- "Quais rotas de distribuição apresentam maiores gargalos durante o período de plantio na região Centro-Oeste?"
- "Qual seria o impacto de estabelecer um novo centro de distribuição em Dourados, MS na nossa eficiência logística?"
- "Como podemos ajustar nosso calendário de entregas para minimizar custos logísticos durante a safra de soja?"
Empresas de Logística
Planejamento de Capacidade
- "Qual é a previsão de volume de soja a ser transportado do Mato Grosso para os portos nos próximos 3 meses?"
- "Como a tendência de antecipação da safra no Centro-Oeste deve impactar os picos de demanda por transporte?"
- "Quais corredores logísticos devem apresentar maior congestionamento durante a safra de milho safrinha?"
- "De acordo com as projeções de safra, quando devemos esperar o pico de demanda por transporte no corredor Norte?"
- "Como a expansão da fronteira agrícola na região do Matopiba deve impactar a demanda por capacidade logística nos próximos 5 anos?"
Otimização de Rotas
- "Quais rotas alternativas podem ser utilizadas para o escoamento da produção de soja de Lucas do Rio Verde, MT considerando os gargalos previstos?"
- "Como as condições climáticas previstas podem impactar a trafegabilidade das principais rotas de escoamento do Centro-Oeste?"
- "Qual seria o impacto em custo e tempo de utilizar o corredor Norte em vez do tradicional escoamento pelos portos do Sul para produtores do Norte do Mato Grosso?"
- "Quais pontos da malha ferroviária estão mais vulneráveis a interrupções durante o período de chuvas intensas?"
- "Como podemos otimizar a combinação de modais para reduzir custos de frete na exportação de milho?"
Tradings e Cooperativas
Análise de Mercado
- "Qual é a projeção de preços para a soja brasileira nos próximos 6 meses, considerando tendências globais e oferta doméstica?"
- "Como a relação de estoque/consumo global de milho deve impactar os preços no mercado interno?"
- "Quais regiões produtoras de café devem apresentar melhor qualidade na próxima safra, considerando as condições climáticas atuais?"
- "Como as tensões comerciais entre China e EUA podem impactar a demanda por soja brasileira no próximo ano?"
- "Qual é a expectativa para o prêmio de exportação do milho brasileiro nos próximos trimestres?"
Gestão de Compra e Armazenamento
- "Considerando as projeções de safra, qual seria o momento ideal para iniciar as compras antecipadas de soja no Mato Grosso?"
- "Como devemos ajustar nossa estratégia de armazenamento diante das previsões climáticas para a colheita no Paraná?"
- "Quais regiões apresentam maior potencial de escassez de capacidade de armazenamento durante o pico da colheita de milho?"
- "Como a sazonalidade de preços da soja deve se comportar neste ano, considerando os fatores climáticos e macroeconômicos?"
- "Qual seria a melhor estratégia de escalonamento de compras para otimizar o uso da nossa capacidade de armazenamento?"
Análises Transversais
Compliance ESG
- "Quais regiões produtoras de soja apresentam maior risco de desmatamento recente que poderia comprometer certificações ambientais?"
- "Como podemos monitorar efetivamente o cumprimento de práticas sustentáveis em áreas financiadas no Cerrado?"
- "Qual é o impacto estimado em emissões de carbono das diferentes práticas agrícolas utilizadas na produção de milho no Centro-Oeste?"
- "Quais indicadores ambientais deveríamos acompanhar para assegurar conformidade com requisitos de financiamentos verdes?"
- "Como o histórico de compliance ambiental correlaciona-se com o risco de crédito em diferentes regiões produtoras?"
Análise Climática Avançada
- "Como o fenômeno La Niña deve impactar a produtividade das principais culturas nas diferentes regiões produtoras do Brasil?"
- "Qual é a probabilidade de ocorrência de veranicos prolongados durante períodos críticos de desenvolvimento da soja no Centro-Oeste?"
- "Como as mudanças nos padrões de precipitação têm afetado a janela ideal de plantio no Paraná nos últimos 5 anos?"
- "Quais áreas produtoras estão mais vulneráveis a eventos climáticos extremos na próxima safra?"
- "Como os diferentes cenários climáticos projetados para os próximos meses podem impactar a produtividade e qualidade do café no Sul de Minas?"
`.trim()
