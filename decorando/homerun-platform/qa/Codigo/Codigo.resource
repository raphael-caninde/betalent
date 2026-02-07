*** Settings ***
Library     yaml
Library     Dialogs
Library     FakerLibrary    locale=pt_BR
Library     OperatingSystem
Library     DateTime
Library     Browser
...         timeout=00:00:45              
...         enable_presenter_mode=${false}    
# ...         enable_presenter_mode=${true}    
Library     String
Library     SeleniumLibrary    
Library     Collections
Library     Process
Library     json
Variables   ../Localizador/Localizadores.yml


*** Variables ***
${BROWSER}           Chromium    # Chromium    Firefox    WebKit   
${HEADLESS}          ${false}
${ID_CASO_DE_TESTE}  0
${ID_PAUSAR}         0
${LOG_CONSOLE_0}     True
${LOG_CONSOLE_1}     True
${LOG_CONSOLE_2}     True
${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}    0
${TIMEOUT_1}         00:00:07
${TIMEOUT_2}         00:03:00
${TIMEOUT_3}         00:00:03
${TIMEOUT_4}         00:00:01
${SITE_STAGING}      https://stage-app.decorandoaleiseca.app/login   # Staging
${SITE_PRODUCAO}     https://app.decorandoaleiseca.app/              # Prod
${AMBIENTE}          Staging     # Producao / Staging
# ${AMBIENTE}          Producao    # Producao / Staging
${NUMERO_NOME_1_INICIO_DOS_TESTES}  1
${NUMERO_NOME_2_INICIO_DOS_TESTES}  1
${QTDE_GERAL_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}    0
${DURACAO_TOTAL_TELA}     0
${DURACAO_TOTAL_REQUEST}  0
${EXECUCAO_VERIFICACAO_NUMEROS_DASHBOARD}  0
${RESPOSTA_CORRETAS}      0
${RESPOSTA_ERRADAS}       0
${QTDE_QUE_RESPONDEU}     0
${VALOR_QUESTOES_RESOLVIDAS_FIM}   0
${QTDE_TOTAL_QUE_RESPONDEU}        0
${QTDE_TOTAL_RESPOSTA_CORRETAS}    0
${QTDE_TOTAL_RESPOSTA_ERRADAS}     0
${QTDE_RESOLVIDA_UNICA}            0

*** Keywords ***   
Carregar Variáveis do ENV
    ${result} =  Run Process  python  ${EXECDIR}/Libs/var.py  shell=True  stdout=STDOUT  stderr=STDERR
    Should Be Equal As Integers  ${result.rc}  0  msg=Erro ao executar script Python: ${result.stderr}
    # Parsear o JSON retornado pelo Python
    ${variaveis} =  Evaluate  json.loads('''${result.stdout}''')  json
    # Definir cada variável como global
    FOR  ${chave}  ${valor}  IN  &{variaveis}
        Set Global Variable  ${${chave}}  ${valor}
    END
    Limpar Arquivos Temporários

Carregar Variáveis do ENV_COMPLETO
    ${result}=    Run Process    python    ${EXECDIR}/Libs/var_completo.py    shell=True
    Limpar Arquivos Temporários

Limpar Arquivos Temporários
    # Lista de possíveis arquivos temporários para remover
    @{arquivos_para_remover} =  Create List  
    ...  ${EXECDIR}/PIPE  
    ...  ${EXECDIR}/STDOUT  
    ...  ${EXECDIR}/STDERR
    FOR  ${arquivo}  IN  @{arquivos_para_remover}
        ${existe} =  Run Keyword And Return Status  File Should Exist  ${arquivo}
        Run Keyword If  ${existe}  Remove File  ${arquivo}
        ...  ELSE  Log  Arquivo ${arquivo} não encontrado para remoção  DEBUG
    END
    

Abrir o navegador
    Obter data hora atual
    ${SO}=    Evaluate    platform.system().lower()    platform
    Log    \nLogando variaveis...                  console=${LOG_CONSOLE_0}
    Log    Sistema Operacional: ${SO}              console=${LOG_CONSOLE_0}
    Log    AMBIENTE: ${AMBIENTE}                   console=${LOG_CONSOLE_0}
    IF    "${AMBIENTE}" == "Producao"
        Set Suite Variable    ${SITE}    ${SITE_PRODUCAO}
        Set Suite Variable    ${URL_REQUEST}    https://homerun-api.decorandoaleiseca.app/api/v2/mockCategories/mocks/
    ELSE
        Set Suite Variable    ${SITE}    ${SITE_STAGING}
        Set Suite Variable    ${URL_REQUEST}    https://stage-homerun-api.decorandoaleiseca.app/api/v2/mockCategories/mocks/
    END
    Log    BROWSER: ${BROWSER}                        console=${LOG_CONSOLE_0}
    Log    HEADLESS: ${HEADLESS}                      console=${LOG_CONSOLE_0}
    Log    ID_CASO_DE_TESTE: ${ID_CASO_DE_TESTE}      console=${LOG_CONSOLE_0}
    Log    SITE: ${SITE}                              console=${LOG_CONSOLE_0}
    Log    LOG_CONSOLE_0: ${LOG_CONSOLE_0}            console=${LOG_CONSOLE_0}
    Log    LOG_CONSOLE_1: ${LOG_CONSOLE_1}            console=${LOG_CONSOLE_0}
    Log    LOG_CONSOLE_2: ${LOG_CONSOLE_2}            console=${LOG_CONSOLE_0}
    Log    TO1:${TIMEOUT_1}                           console=${LOG_CONSOLE_0}
    Log    TO2:${TIMEOUT_2}                           console=${LOG_CONSOLE_0}
    Log    TO3:${TIMEOUT_3}                           console=${LOG_CONSOLE_0}
    Log    TO4:${TIMEOUT_4}                           console=${LOG_CONSOLE_0}
    Log    Browser usado: ${BROWSER} e modo HEADLESS: ${HEADLESS}  console=${LOG_CONSOLE_0}
    Log    Final das variaveis                        console=${LOG_CONSOLE_0}
    ${ID_CT}    IDENTIFICA ID DO CASO DE TESTE
    Log    \nID:${ID_CT}    console=${LOG_CONSOLE_2}
    Set Suite Variable    ${DATA_HORA_INICIO_EXECUCAO_DO_TESTE}  ${DATA_HORA_ATUAL_3}
    ${BROWSER}    Funcao passar para minusculo    ${BROWSER}
    IF    "${BROWSER}" == "chromium"
        Set Suite Variable    ${ARQUIVO_LOG}    ./Reports-chromium/Log_${DATA_HORA_INICIO_EXECUCAO_DO_TESTE}.txt   
    ELSE IF    "${BROWSER}" == "firefox"
       Set Suite Variable    ${ARQUIVO_LOG}    ./Reports-firefox/Log_${DATA_HORA_INICIO_EXECUCAO_DO_TESTE}.txt
    ELSE IF    "${BROWSER}" == "webkit"
        Set Suite Variable    ${ARQUIVO_LOG}    ./Reports-webkit/Log_${DATA_HORA_INICIO_EXECUCAO_DO_TESTE}.txt
    END
    Create File    ${ARQUIVO_LOG}    

    IF    "${BROWSER}" == "chromium"
        IF    ${HEADLESS} == ${True}
            New Browser    browser=${BROWSER}   headless=${HEADLESS}   args=["--lang=en-US"]     # Adicionando para não dar erro gitlabActions
            New Context    viewport={'width': 1920, 'height': 1080}      recordVideo={'dir': './Reports-${BROWSER}/'}  tracing=../Reports-${BROWSER}/${DATA_HORA_ATUAL_2}.zip  # antes era viewport=${None}
        ELSE                                             
            New Browser    browser=${BROWSER}   headless=${HEADLESS}   args=["--lang=en-US"]    
            New Context    viewport={'width': 1920, 'height': 1080}    recordVideo={'dir': './Reports-${BROWSER}/'}  tracing=../Reports-${BROWSER}/${DATA_HORA_ATUAL_2}.zip 
        END        
    ELSE IF    "${BROWSER}" == "firefox"
       IF    ${HEADLESS} == ${True}
            New Browser    browser=${BROWSER}   headless=${HEADLESS}   firefoxUserPrefs={"intl.accept_languages": "en-US"}    # Adicionando para não dar erro gitlabActions
            New Context    viewport=${None}   
        ELSE
            New Browser    browser=${BROWSER}   headless=${HEADLESS}   firefoxUserPrefs={"intl.accept_languages": "en-US"}
            New Context    viewport={'width': 1920, 'height': 1080}    recordVideo={'dir': './Reports-${BROWSER}/'}  tracing=../Reports-${BROWSER}/${DATA_HORA_ATUAL_2}.zip  
        END
    ELSE IF    "${BROWSER}" == "webkit"
        IF    ${HEADLESS} == ${True}
            New Browser    browser=${BROWSER}   headless=${HEADLESS}   
            New Context    viewport=${None}      
        ELSE
            New Browser    browser=${BROWSER}   headless=${HEADLESS}  
            New Context    viewport={'width': 1920, 'height': 1080}   recordVideo={'dir': './Reports-${BROWSER}/'}  tracing=../Reports-${BROWSER}/${DATA_HORA_ATUAL_2}.zip  
        END
    END


Ir para o site
    New Page              url=${SITE}    
    ${browser_instance}=  Get Library Instance    Browser
    Set Suite Variable    ${TIMEOUT}   ${browser_instance.timeout}
    ${TIMEOUT}    Evaluate    ${TIMEOUT} / 1000
    Set Global Variable   ${TIMEOUT}
    Log    \nTO configurado de: ${TIMEOUT} ms \n  console=${LOG_CONSOLE_0}    

Escolher Questao para Responder
    [Arguments]    ${LEI_ESCOLHIDA}
    Click    ${MENU_LATERAL_ESQUERDO.OPCAO_VADE_MECUM_QUESTOES}   # Atualizado por conta do menu fechado
    Click    ${MENU_LATERAL_ESQUERDO.OPCAO_ACESSAR_QUESTOES}
    Click    ${ACESSAR_QUESTOES.LISTA_CODIGO_LEI}
    ${LEI_ESCOLHIDA_SEM_ASPAS}   Funcao Remover Caracter    ${LEI_ESCOLHIDA}   '  # Remove aspas do texto da lei
    Wait For Elements State    ${ACESSAR_QUESTOES.INPUT_PESQUISA_LEI}    visible
    Type Text    ${ACESSAR_QUESTOES.INPUT_PESQUISA_LEI}    ${LEI_ESCOLHIDA_SEM_ASPAS}     delay=2 ms    # insere texto pausadamente
    Click    ${LEI_ESCOLHIDA}    
    Click    ${ACESSAR_QUESTOES.BTN_APLICAR_FILTRO}
    Wait For Load State    load 
    Sleep    2
    ${QTDE_TOTAL_QUESTOES_INICIO}    Browser.Get Text     ${ACESSAR_QUESTOES.QTDE_TOTAL_QUESTOES}
    ${QTDE_TOTAL_QUESTOES_INICIO}    Convert To Number    ${QTDE_TOTAL_QUESTOES_INICIO}
    Set Global Variable    ${QTDE_TOTAL_QUESTOES_INICIO}    
    Log    \nQTDE_TOTAL_QUESTOES_INICIO: ${QTDE_TOTAL_QUESTOES_INICIO}   console=${LOG_CONSOLE_0}
    Click    ${ACESSAR_QUESTOES.BTN_MODO_EXIBICAO}
    Click    ${ACESSAR_QUESTOES.OPCAO_MODO_EXIBICAO_FOCO}
    Click    ${ACESSAR_QUESTOES.LISTA_QUESTOES_A_RESOLVER}
    Click    ${ACESSAR_QUESTOES.OPCAO_100_LISTA_QUESTOES_A_RESOLVER}
    Wait For Load State    load 
    Sleep    2
    

Responder Questoes
    ${VALOR_OPCAO_RESPOSTA_A_SELECIONAR}    Set Variable    2    # Valor 1 para opção vdd e valor 2 para falso
    FOR    ${QTDE_QUE_RESPONDEU}    IN RANGE    1    ${QTDE_TOTAL_QUESTOES_INICIO} + 1        
        Wait For Load State    load 
        # Wait For Load State    networkidle
        Sleep    0.5
        Wait For Elements State    ${ACESSAR_QUESTOES.LBL_VMQ}    enabled  #
        Wait For Elements State    ${ACESSAR_QUESTOES.BTN_PROXIMO}    enabled  
        ${NUMERO_DA_QUESTAO_NA_TELA}    Browser.Get Text  ${ACESSAR_QUESTOES.LBL_QTDE_DA_QUESTAO_NA_TELA}
        Log  \nNumero da questão na tela...:${NUMERO_DA_QUESTAO_NA_TELA}    console=${LOG_CONSOLE_1}
        Log  Execução de número...:${QTDE_QUE_RESPONDEU}    console=${LOG_CONSOLE_1}

        IF    ${NUMERO_DA_QUESTAO_NA_TELA} == ${QTDE_QUE_RESPONDEU}
            Log  Ok Num_da_questao_na_tela:${NUMERO_DA_QUESTAO_NA_TELA} igual Qtde_que_respondeu:${QTDE_QUE_RESPONDEU}   console=${LOG_CONSOLE_2}
        ELSE    
            FOR    ${counter}    IN RANGE   1    100  # era 400 mudei para 100
                IF    ${NUMERO_DA_QUESTAO_NA_TELA} == ${QTDE_QUE_RESPONDEU}
                    Log    Ok Num_da_questao_na_tela:${NUMERO_DA_QUESTAO_NA_TELA} igual Qtde_que_respondeu:${QTDE_QUE_RESPONDEU} counter:${counter}   console=${LOG_CONSOLE_2}
                    BREAK
                ELSE
                    Log    NOk Num_da_questao_na_tela:${NUMERO_DA_QUESTAO_NA_TELA} igual Qtde_que_respondeu:${QTDE_QUE_RESPONDEU} counter:${counter}   console=${LOG_CONSOLE_2}
                    Sleep    20
                    Click    ${ACESSAR_QUESTOES.BTN_PROXIMO}
                    ${NUMERO_DA_QUESTAO_NA_TELA}    Browser.Get Text    ${ACESSAR_QUESTOES.LBL_QTDE_DA_QUESTAO_NA_TELA}
                END              
            END
        END        
        
        ${QTDE_QUE_RESPONDEU}           Convert To Integer    ${QTDE_QUE_RESPONDEU}
        ${VALOR_OPCAO_BTN_RESPONDER}    Set Variable          ${QTDE_QUE_RESPONDEU}        
        Log    Qtde Respondidas:${QTDE_QUE_RESPONDEU}\n    console=${LOG_CONSOLE_0}        
        ${OPCAO_RESPOSTA_A_SELECIONAR_INTEIRO}  Set Variable    ${ACESSAR_QUESTOES.OPCAO_RESPOSTA_A_SELECIONAR_1}${VALOR_OPCAO_RESPOSTA_A_SELECIONAR}${ACESSAR_QUESTOES.OPCAO_RESPOSTA_A_SELECIONAR_2}
        ${BTN_RESPONDER_INTEIRO}                Set Variable    ${ACESSAR_QUESTOES.BTN_RESPONDER_1}${VALOR_OPCAO_BTN_RESPONDER}${ACESSAR_QUESTOES.BTN_RESPONDER_2}        
        Click    ${OPCAO_RESPOSTA_A_SELECIONAR_INTEIRO}    
        Wait For Load State    load 
        # Wait For Load State    networkidle
        Click    ${BTN_RESPONDER_INTEIRO}
        # nova parte para descobrir se a resposta foi errada ou correta
        ${RESPOSTA_CORRETA_INTEIRO}  Set Variable  ${ACESSAR_QUESTOES.LBL_RESPOSTA_1}${VALOR_OPCAO_BTN_RESPONDER}${ACESSAR_QUESTOES.LBL_RESPOSTA_2}${ACESSAR_QUESTOES.LBL_RESPOSTA_3_CORRETA}        
        ${RESPOSTA_ERRADA_INTEIRO}   Set Variable  ${ACESSAR_QUESTOES.LBL_RESPOSTA_1}${VALOR_OPCAO_BTN_RESPONDER}${ACESSAR_QUESTOES.LBL_RESPOSTA_2}${ACESSAR_QUESTOES.LBL_RESPOSTA_3_ERRADA}

        ${RESPOSTA_CORRETA}   Run Keyword And Return Status    Wait For Elements State   ${RESPOSTA_CORRETA_INTEIRO}    visible    timeout=${TIMEOUT_3}
        ${RESPOSTA_ERRADA}    Run Keyword And Return Status    Wait For Elements State   ${RESPOSTA_ERRADA_INTEIRO}     visible    timeout=${TIMEOUT_3}















        IF    ${RESPOSTA_CORRETA} == ${True} and ${RESPOSTA_ERRADA} == ${False}
            Log    Acertei a resposta:${RESPOSTA_CORRETA}=true    console=${LOG_CONSOLE_1}
            ${RESPOSTA_CORRETAS}    Evaluate    ${RESPOSTA_CORRETAS} + 1
        ELSE
            IF    ${RESPOSTA_CORRETA} == ${False} and ${RESPOSTA_ERRADA} == ${True}
                Log    Errei a resposta:${RESPOSTA_ERRADA}=true    console=${LOG_CONSOLE_1}
                ${RESPOSTA_ERRADAS}    Evaluate    ${RESPOSTA_ERRADAS} + 1
            ELSE
                ${RESPOSTA_CORRETA}   Run Keyword And Return Status    Wait For Elements State   ${RESPOSTA_CORRETA_INTEIRO}    visible    timeout=${TIMEOUT_3}
                ${RESPOSTA_ERRADA}    Run Keyword And Return Status    Wait For Elements State   ${RESPOSTA_ERRADA_INTEIRO}     visible    timeout=${TIMEOUT_3}
                IF    ${RESPOSTA_CORRETA} == ${False} and ${RESPOSTA_ERRADA} == ${False}
                    Fail    Erro intencional: Combinação invalida RESPOSTA_CORRETA: "${RESPOSTA_CORRETA}" RESPOSTA_ERRADA: "${RESPOSTA_ERRADA}"
                END
            END
        END
        # inicio resposta unicas resolvidas
        ${STATUS_RESOLVIDA_UNICA}    Run Keyword And Return Status   Wait For Elements State   ${DASHBOARD.LBL_STATUS_RESPOSTA_RESOLVIDA_ANTERIOR}    visible    timeout=${TIMEOUT_3}
        Log    STATUS_RESOLVIDA_UNICA:${STATUS_RESOLVIDA_UNICA}    console=${LOG_CONSOLE_1}
        IF    ${STATUS_RESOLVIDA_UNICA} == ${False}
            ${QTDE_RESOLVIDA_UNICA}    Evaluate    ${QTDE_RESOLVIDA_UNICA} + 1
        ELSE
            No Operation
        END
        Log    QTDE_RESOLVIDA_UNICA:${QTDE_RESOLVIDA_UNICA}    console=${LOG_CONSOLE_1}
        Set Global Variable    ${QTDE_RESOLVIDA_UNICA}
        Wait For Elements State    ${BTN_RESPONDER_INTEIRO}    disabled
        Wait For Load State    load 
        # Wait For Load State    networkidle           
        Click    ${ACESSAR_QUESTOES.BTN_PROXIMO}
        Obter data hora atual
        Wait For Load State    load 
        Sleep    1
        ${VALOR_OPCAO_RESPOSTA_A_SELECIONAR}    Evaluate    ${VALOR_OPCAO_RESPOSTA_A_SELECIONAR} + 2
    END
    Log    QTDE_QUE_RESPONDEU: ${QTDE_QUE_RESPONDEU}    console=${LOG_CONSOLE_1}    
    ${QTDE_TOTAL_QUE_RESPONDEU}        Evaluate    ${QTDE_QUE_RESPONDEU} + ${QTDE_TOTAL_QUE_RESPONDEU}
    ${QTDE_TOTAL_RESPOSTA_CORRETAS}    Evaluate    ${RESPOSTA_CORRETAS} + ${QTDE_TOTAL_RESPOSTA_CORRETAS}
    ${QTDE_TOTAL_RESPOSTA_ERRADAS}     Evaluate    ${RESPOSTA_ERRADAS} + ${QTDE_TOTAL_RESPOSTA_ERRADAS}
    Set Global Variable    ${QTDE_TOTAL_QUE_RESPONDEU}
    Set Global Variable    ${QTDE_TOTAL_RESPOSTA_CORRETAS}
    Set Global Variable    ${QTDE_TOTAL_RESPOSTA_ERRADAS}
    Click    ${MENU_LATERAL_ESQUERDO.OPCAO_DASHBOARD}
    
    


Acessar Simulados
    # Sleep    2
    Run Keyword And Ignore Error    Click    ${LOGIN.POPUP_AO_LOGAR}    timeout=4
    Click    ${MENU_LATERAL_ESQUERDO.OPCAO_VADE_MECUM_QUESTOES}   # Atualizado por conta do menu fechado
    Click    ${MENU_LATERAL_ESQUERDO.OPCAO_SIMULADOS}
    Wait For Load State    load     
    Wait For Elements State    ${SIMULADOS.LBL_SIMULADOS}    visible


Medir Simulado por Nome e Sub_Nome 
    [Arguments]      ${PRIMEIRO_NOME_SIMULADO}     ${SEGUNDO_NOME_SIMULADO}
    Log    \nNome1: "${PRIMEIRO_NOME_SIMULADO}"    console=${LOG_CONSOLE_0}
    Log      Nome2: "${SEGUNDO_NOME_SIMULADO}"     console=${LOG_CONSOLE_0}
    ${OPCAO_PRIMEIRO_NOME_INTEIRO}  Set Variable   ${SIMULADOS.OPCAO_SIMULADO_1_1}${PRIMEIRO_NOME_SIMULADO}${SIMULADOS.OPCAO_SIMULADO_1_2}
    Click            ${OPCAO_PRIMEIRO_NOME_INTEIRO}    # Primeiro nome do simulado depois tem que escolher outra opção ainda
    Click            ${SIMULADOS.BTN_QUE_ABRE_ESCOLHA_DO_SIMULADO}  #//button[@class='c-kNqkUa']    #BTN_QUE_ABRE_ESCOLHA_DO_SIMULADO
    Log      1: "${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_2_INDEX_1_2}"        console=${LOG_CONSOLE_0}
    Log      2: "${SEGUNDO_NOME_SIMULADO}"        console=${LOG_CONSOLE_0}
    Log      3: "${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_2_INDEX_2_2}"        console=${LOG_CONSOLE_0}
    ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}  Set Variable     ${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_1_1}${SEGUNDO_NOME_SIMULADO}"${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_1_2}

    Log    \nXPath:${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}    console=${LOG_CONSOLE_0} 
    Click            ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}         # Nome da sub escolha do simulado    
    Click            ${SIMULADOS.BTN_CONFIRMAR}            # BTN com opção de confirmar Simulado
    Click            ${SIMULADOS.OPCAO_TREINO}             # Opção de TREINO do Simulado    ESSE É O INSTANTE DE INICIO DE CONTAGEM DA DURAÇÃO DO SIMULADO
    Obter data hora atual
    Set Suite Variable        ${data_hora_atual_pergunta_enviada}        ${DATA_HORA_ATUAL}
    Log    Iniciado ${SPACE}: ${DATA_HORA_ATUAL}      console=${LOG_CONSOLE_0}
    Wait For Elements State   ${SIMULADOS.PRIMEIRA_QUESTAO_DO_SIMULADO}    enabled
    Obter data hora atual
    Set Suite Variable       ${data_hora_atual_resposta}        ${DATA_HORA_ATUAL}
    Log    Finalizano: ${DATA_HORA_ATUAL}        console=${LOG_CONSOLE_0}
    ${Duracao}    Subtract Date From Date        ${data_hora_atual_resposta}    ${data_hora_atual_pergunta_enviada}
    ${Duracao}    Convert To Integer    ${Duracao}
    Log    Duração em segundos: ${Duracao}\n              console=${LOG_CONSOLE_0}
    # Take Screenshot    Final-${DATA_HORA_ATUAL_2}.png     fullPage=True
    Acessar Simulados


Medir Todos Simulados por descoberta  
    ${QTDE_MAXIMO_DE_NOME_1_LOCALIZADOS}   Set Variable    10
    ${QTDE_MAXIMO_DE_NOME_2_LOCALIZADOS}   Set Variable    100
    FOR    ${COUNTER_NOME_1}    IN RANGE    1   ${QTDE_MAXIMO_DE_NOME_1_LOCALIZADOS}
        ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}    Evaluate    ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO} + 1
        ${OPCAO_ESCOLHA_SIMULADO_NOME_INTEIRO_INDEX}    Set Variable    ${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_NOME_1_INDEX_1_2}${COUNTER_NOME_1}${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_NOME_1_INDEX_2_2}
        Set Browser Timeout    ${TIMEOUT_1}   # Fixa TO curto para localizar o elemento Nome 1 do simulado na página antes mesmo de entrar no Simulado de mesmo nome    
        ${status}    ${NOME_PRIMEIRO_NOME_SIMULADO}    Run Keyword And Ignore Error  Browser.Get Text    ${OPCAO_ESCOLHA_SIMULADO_NOME_INTEIRO_INDEX}
        Set Browser Timeout    ${TIMEOUT}     # Volta TO para o padrão definido na lib          
        Run Keyword If    '${status}' == 'FAIL'    Exit For Loop 
        Log    \nXpath_Nome_1:${OPCAO_ESCOLHA_SIMULADO_NOME_INTEIRO_INDEX}    console=${LOG_CONSOLE_2}
        FOR   ${COUNTER_NOME_2}    IN RANGE    1   ${QTDE_MAXIMO_DE_NOME_2_LOCALIZADOS}
            Wait For Elements State    ${OPCAO_ESCOLHA_SIMULADO_NOME_INTEIRO_INDEX}    enabled    
            Click            ${OPCAO_ESCOLHA_SIMULADO_NOME_INTEIRO_INDEX}    # Primeiro nome do simulado depois tem que escolher outra opção ainda
            Wait For Elements State    ${SIMULADOS.BTN_QUE_ABRE_ESCOLHA_DO_SIMULADO}    enabled
            Click            ${SIMULADOS.BTN_QUE_ABRE_ESCOLHA_DO_SIMULADO}  #BTN_QUE_ABRE_ESCOLHA_DO_SIMULADO
            Set Browser Timeout    ${TIMEOUT_1}     # Fixa TO curto para localizar o elemento Sub Nome 2 do simulado nas opções do popup antes mesmo de entrar no Simulado de mesmo nome;
            ${status}    ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}    Run Keyword And Ignore Error  Browser.Get Text    ${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_2_INDEX_1_2}${COUNTER_NOME_2}${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_2_INDEX_2_2}
            Set Browser Timeout    ${TIMEOUT}    # Volta TO para o padrão definido na lib 
            Run Keyword If    '${status}' == 'FAIL'    Exit For Loop    
            ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}   Set Variable    ${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_2_INDEX_1_2}${COUNTER_NOME_2}${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_2_INDEX_2_2}            
            Log    \nXPath_Nome_2:${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}    console=${LOG_CONSOLE_2} 
            Wait For Elements State    ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}    enabled
            ${NOME_SEGUNDO_NOME_SIMULADO}    Browser.Get Text   ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}    
            Log   \n${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: Nome do Simulado: "${NOME_PRIMEIRO_NOME_SIMULADO} > ${NOME_SEGUNDO_NOME_SIMULADO}"    console=${LOG_CONSOLE_0}        
            Append To File   ${ARQUIVO_LOG}    ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: Nome do Simulado: "${NOME_PRIMEIRO_NOME_SIMULADO} > ${NOME_SEGUNDO_NOME_SIMULADO}"   # Registrando em arquivo...
            Click            ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}         # Nome da sub escolha do simulado
            Wait For Elements State    ${SIMULADOS.BTN_CONFIRMAR}    enabled
            Click            ${SIMULADOS.BTN_CONFIRMAR}            # BTN com opção de confirmar Simulado
            Click            ${SIMULADOS.OPCAO_TREINO}             # Opção de TREINO do Simulado    ESSE É O INSTANTE DE INICIO DE CONTAGEM DA DURAÇÃO DO SIMULADO
            Set Browser Timeout    ${TIMEOUT_2}    # Fixa TO alto para que possa aguardar carregamento da pergunta que pode demorar mais que TO padrão
            Obter data hora atual
            Set Suite Variable     ${data_hora_atual_pergunta_enviada}        ${DATA_HORA_ATUAL}
            Log    ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: Iniciado ${SPACE}: ${DATA_HORA_ATUAL}      console=${LOG_CONSOLE_0}
            Append To File    ${ARQUIVO_LOG}   : Iniciado ${SPACE}: ${DATA_HORA_ATUAL}      # Registrando em arquivo...
            Wait For Elements State    ${SIMULADOS.PRIMEIRA_QUESTAO_DO_SIMULADO}    enabled
            Obter data hora atual
            # Final da contagem
            Set Suite Variable     ${data_hora_atual_resposta}        ${DATA_HORA_ATUAL}
            Log    ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: Finalizado: ${DATA_HORA_ATUAL}        console=${LOG_CONSOLE_0}
            Append To File    ${ARQUIVO_LOG}   : Finalizano: ${DATA_HORA_ATUAL}            # Registrando em arquivo...
            Set Browser Timeout    ${TIMEOUT}    # Volta TO para o padrão definido na lib 
            ${Duracao}    Subtract Date From Date           ${data_hora_atual_resposta}    ${data_hora_atual_pergunta_enviada}
            ${Duracao}    Convert To Integer    ${Duracao}
            # Pegar a quantidade de questão 
            ${QTDE_TOTAL_QUESTOES_NO_SIMULADO}    Browser.Get Text    //*[@id="root"]/main/div/div/div[2]/div/div[2]/div[1]/h6    # LBL_QTDE_DA_QUESTAO_NA_TELA
            ${QTDE_TOTAL_QUESTOES_NO_SIMULADO}   Split String    ${QTDE_TOTAL_QUESTOES_NO_SIMULADO}      /
            ${QTDE_TOTAL_QUESTOES_NO_SIMULADO}   Get From List    ${QTDE_TOTAL_QUESTOES_NO_SIMULADO}    1
            Log    ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: QTDE_TOTAL_QUESTOES: ${QTDE_TOTAL_QUESTOES_NO_SIMULADO}    console=${LOG_CONSOLE_0}
            Append To File    ${ARQUIVO_LOG}   : QTDE_TOTAL_QUESTOES :${QTDE_TOTAL_QUESTOES_NO_SIMULADO}         # Registrando em arquivo...
            Log    ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: Duração em segundos: ${Duracao}\n                  console=${LOG_CONSOLE_0}
            Append To File    ${ARQUIVO_LOG}   : Duração em segundos: ${Duracao}         # Registrando em arquivo...
            # Take Screenshot    Final-${DATA_HORA_ATUAL_2}.png     fullPage=True
            ${COUNTER_NOME_2}    Evaluate    ${COUNTER_NOME_2} + 1
            Acessar Simulados    
        END
        Log    \n>COUNTER_NOME_1:"${COUNTER_NOME_1}" terminando Primeiro Nome: "${NOME_PRIMEIRO_NOME_SIMULADO}"    console=${LOG_CONSOLE_2}
        Click    //button[contains(text(), 'Cancelar')]
        Acessar Simulados    
        ${COUNTER_NOME_1}    Evaluate    ${COUNTER_NOME_1} + 1
    END


Medir tempo carregamento Acessar Questoes
    Log   \nFazendo medição para Acessar Questão      console=${LOG_CONSOLE_0}
    Click    ${MENU_LATERAL_ESQUERDO.OPCAO_VADE_MECUM_QUESTOES}    # Atualizado por conta do menu fechado
    Click    ${MENU_LATERAL_ESQUERDO.OPCAO_ACESSAR_QUESTOES}    
    Obter data hora atual
    # Take Screenshot    Inicio-${DATA_HORA_ATUAL_2}.png     fullPage=True
    Set Suite Variable       ${data_hora_entrou_funcionalidade}        ${DATA_HORA_ATUAL}
    Log   \nIniciado ${SPACE}: ${DATA_HORA_ATUAL}      console=${LOG_CONSOLE_0}
    # Iniciando contagem lo que entra na funcionalidade
    # Take Screenshot    Meio-${DATA_HORA_ATUAL_2}.png     fullPage=True
    Wait For Elements State    ${ACESSAR_QUESTOES.LBL_PRIMEIRA_QUESTAO}    enabled
    # Take Screenshot    Final-${DATA_HORA_ATUAL_2}.png     fullPage=True
    Obter data hora atual
    Set Suite Variable       ${data_hora_exibiu_primeira_questao}        ${DATA_HORA_ATUAL}
    Log    Finalizado: ${DATA_HORA_ATUAL}      console=${LOG_CONSOLE_0}
    ${QTDE_TOTAL_QUESTOES_INICIO}    Browser.Get Text     ${ACESSAR_QUESTOES.QTDE_TOTAL_QUESTOES}
    ${QTDE_TOTAL_QUESTOES_INICIO}    Convert To Integer    ${QTDE_TOTAL_QUESTOES_INICIO}
    ${Duracao}    Subtract Date From Date           ${data_hora_exibiu_primeira_questao}    ${data_hora_entrou_funcionalidade}
    ${Duracao}    Convert To Integer    ${Duracao}
    Log    Duração em segundos: ${Duracao}\n                  console=${LOG_CONSOLE_0}
    Click    ${ACESSAR_QUESTOES.LBL_PRIMEIRA_QUESTAO}
    Log    QTDE_TOTAL_QUESTOES: ${QTDE_TOTAL_QUESTOES_INICIO}   console=${LOG_CONSOLE_0}

Medir Todos Simulados por descoberta Pegando Tempo Network 
    ${QTDE_MAXIMO_DE_NOME_1_LOCALIZADOS}   Set Variable    10
    ${QTDE_MAXIMO_DE_NOME_2_LOCALIZADOS}   Set Variable    100
    FOR    ${COUNTER_NOME_1}    IN RANGE    ${NUMERO_NOME_1_INICIO_DOS_TESTES}   ${QTDE_MAXIMO_DE_NOME_1_LOCALIZADOS}
        ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}    Evaluate    ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO} + 1
        ${OPCAO_ESCOLHA_SIMULADO_NOME_INTEIRO_INDEX}    Set Variable    ${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_NOME_1_INDEX_1_2}${COUNTER_NOME_1}${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_NOME_1_INDEX_2_2}
        Set Browser Timeout    ${TIMEOUT_1}   # Fixa TO curto para localizar o elemento Nome 1 do simulado na página antes mesmo de entrar no Simulado de mesmo nome    
        ${status}    ${NOME_PRIMEIRO_NOME_SIMULADO}    Run Keyword And Ignore Error  Browser.Get Text    ${OPCAO_ESCOLHA_SIMULADO_NOME_INTEIRO_INDEX}
        Set Browser Timeout    ${TIMEOUT}     # Volta TO para o padrão definido na lib          
        Run Keyword If    '${status}' == 'FAIL'    Exit For Loop 
        Log    Xpath_Nome_1:${OPCAO_ESCOLHA_SIMULADO_NOME_INTEIRO_INDEX}    console=${LOG_CONSOLE_2}
        FOR   ${COUNTER_NOME_2}    IN RANGE   ${NUMERO_NOME_2_INICIO_DOS_TESTES}   ${QTDE_MAXIMO_DE_NOME_2_LOCALIZADOS}
            Wait For Elements State    ${OPCAO_ESCOLHA_SIMULADO_NOME_INTEIRO_INDEX}    enabled    
            Click            ${OPCAO_ESCOLHA_SIMULADO_NOME_INTEIRO_INDEX}    # Primeiro nome do simulado depois tem que escolher outra opção ainda
            Wait For Elements State    ${SIMULADOS.BTN_QUE_ABRE_ESCOLHA_DO_SIMULADO}    enabled
            Click            ${SIMULADOS.BTN_QUE_ABRE_ESCOLHA_DO_SIMULADO}  #BTN_QUE_ABRE_ESCOLHA_DO_SIMULADO
            Set Browser Timeout    ${TIMEOUT_1}     # Fixa TO curto para localizar o elemento Sub Nome 2 do simulado nas opções do popup antes mesmo de entrar no Simulado de mesmo nome;
            ${status}    ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}    Run Keyword And Ignore Error  Browser.Get Text    ${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_2_INDEX_1_2}${COUNTER_NOME_2}${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_2_INDEX_2_2}
            
            #### Set Browser Timeout    ${TIMEOUT}    # Volta TO para o padrão definido na lib 
            Set Browser Timeout    ${TIMEOUT_2}    # Está dando erro pois a request deve estar retornado rápido demais, assim, vou trocar o set tO para 2 de baixo pra cá
            Run Keyword If    '${status}' == 'FAIL'    Exit For Loop    
            ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}   Set Variable    ${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_2_INDEX_1_2}${COUNTER_NOME_2}${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_2_INDEX_2_2}            
            Log    XPath_Nome_2:${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}    console=${LOG_CONSOLE_2} 
            Wait For Elements State    ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}    enabled
            ${NOME_SEGUNDO_NOME_SIMULADO}    Browser.Get Text   ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}       
            Log   ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: Nome do Simulado: "${NOME_PRIMEIRO_NOME_SIMULADO} > ${NOME_SEGUNDO_NOME_SIMULADO}"    console=${LOG_CONSOLE_0}        
            Append To File    ${ARQUIVO_LOG}    \n${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: Nome do Simulado: "${NOME_PRIMEIRO_NOME_SIMULADO} > ${NOME_SEGUNDO_NOME_SIMULADO}"   # Registrando em arquivo...
            Click             ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}         # Nome da sub escolha do simulado
            Wait For Elements State    ${SIMULADOS.BTN_CONFIRMAR}    enabled
            Click             ${SIMULADOS.BTN_CONFIRMAR}            # BTN com opção de confirmar Simulado
            Obter data hora atual   # O correto é abaixo do click na opção de TREINO. Está aqui para testar se para o erro de ter retorno antes do comando de wait da request
            Click             ${SIMULADOS.OPCAO_TREINO}             # Opção de TREINO do Simulado    ESSE É O INSTANTE DE INICIO DE CONTAGEM DA DURAÇÃO DO SIMULADO            
            ### Set Browser Timeout    ${TIMEOUT_2}    # Fixa TO alto para que possa aguardar carregamento da pergunta que pode demorar mais que TO padrão

            Set Suite Variable     ${data_hora_atual_pergunta_enviada}        ${DATA_HORA_ATUAL_4}
            # Log    Hr do click no tbn treino>:${DATA_HORA_ATUAL_4}    console=${LOG_CONSOLE_2}
            # Log    ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: Iniciado ${SPACE}: ${DATA_HORA_ATUAL}      console=${LOG_CONSOLE_2}
            ${INICIO_TEMPO_REQUEST}    Evaluate    time.time()    modules=time 
            ### Obter data hora atual    # Já que está dando erro pois a request deve estar retornado rápido demais, assim, vou retirar esses passos que servia só para log
            # Log    Hr inicio aguarda request<:${DATA_HORA_ATUAL_4}    console=${LOG_CONSOLE_2}
            Wait For Response       ${URL_REQUEST}*   
            ${FIM_TEMPO_REQUEST}    Evaluate    time.time()    modules=time
            Obter data hora atual    
            Log    Hr final aguarda request <:${DATA_HORA_ATUAL_4}    console=${LOG_CONSOLE_2}
            ${DURACAO_REQUEST}    Evaluate    ${FIM_TEMPO_REQUEST} - ${INICIO_TEMPO_REQUEST}
            ${DURACAO_REQUEST_DECIMAL_STRING}    Convert To String    ${DURACAO_REQUEST}
            ${DURACAO_REQUEST_DECIMAL_STRING}    Replace String       ${DURACAO_REQUEST_DECIMAL_STRING}    .    ,
            Wait For Elements State  ${SIMULADOS.PRIMEIRA_QUESTAO_DO_SIMULADO}    enabled
            Obter data hora atual
            Log    Hr final contagem antiga<:${DATA_HORA_ATUAL_4}    console=${LOG_CONSOLE_2}
            Set Suite Variable       ${data_hora_atual_resposta}        ${DATA_HORA_ATUAL_4}
            Log    ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: Finalizado: ${DATA_HORA_ATUAL}        console=${LOG_CONSOLE_2}
            Set Browser Timeout    ${TIMEOUT}    # Volta TO para o padrão definido na lib 
            ${Duracao}    Subtract Date From Date           ${data_hora_atual_resposta}    ${data_hora_atual_pergunta_enviada}
            ${DURACAO_TELA_DECIMAL_STRING}    Convert To String    ${Duracao}
            ${DURACAO_TELA_DECIMAL_STRING}    Replace String       ${DURACAO_TELA_DECIMAL_STRING}    .    ,
            ${QTDE_TOTAL_QUESTOES_NO_SIMULADO}    Browser.Get Text    ${SIMULADOS.LBL_QTDE_DA_QUESTAO_NA_TELA}    # LBL_QTDE_DA_QUESTAO_NA_TELA
            ${QTDE_TOTAL_QUESTOES_NO_SIMULADO}   Split String    ${QTDE_TOTAL_QUESTOES_NO_SIMULADO}      /
            ${QTDE_TOTAL_QUESTOES_NO_SIMULADO}   Get From List    ${QTDE_TOTAL_QUESTOES_NO_SIMULADO}    1
            Log    ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: QTDE_QUESTOES: ${QTDE_TOTAL_QUESTOES_NO_SIMULADO}    console=${LOG_CONSOLE_0}
            Log    ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: Duração REQUEST_URL seg: ${DURACAO_REQUEST_DECIMAL_STRING}  console=${LOG_CONSOLE_0}
            Log    ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: Duração TEL seg: ${DURACAO_TELA_DECIMAL_STRING}\n                  console=${LOG_CONSOLE_0}
            Append To File    ${ARQUIVO_LOG}   : QTDE_QUESTOES :${QTDE_TOTAL_QUESTOES_NO_SIMULADO}                                                      # Registrando em arquivo...
            Append To File    ${ARQUIVO_LOG}   : Duração REQUEST_URL seg:${DURACAO_REQUEST_DECIMAL_STRING}                                              # Registrando em arquivo...
            Append To File    ${ARQUIVO_LOG}   : Duração TELA seg:${DURACAO_TELA_DECIMAL_STRING}                                                        # Registrando em arquivo...
            # Take Screenshot    Final-${DATA_HORA_ATUAL_2}.png     fullPage=True
            ${COUNTER_NOME_2}    Evaluate    ${COUNTER_NOME_2} + 1
            ${QTDE_GERAL_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}    Evaluate    ${QTDE_GERAL_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO} + 1            
            ${DURACAO_TOTAL_TELA}    Evaluate    ${DURACAO_TOTAL_TELA} + ${Duracao}
            ${DURACAO_TOTAL_REQUEST}    Evaluate    ${DURACAO_TOTAL_REQUEST} + ${DURACAO_REQUEST}
            Acessar Simulados    
        END
        Log    \n>COUNTER_NOME_1:"${COUNTER_NOME_1}" terminando Primeiro Nome: "${NOME_PRIMEIRO_NOME_SIMULADO}"    console=${LOG_CONSOLE_2}
        Click    ${ACESSAR_QUESTOES.BTN_CANCELAR}   # BTN cancelar do popup de escolha do sub nome do simulado
        Acessar Simulados    
        ${COUNTER_NOME_1}    Evaluate    ${COUNTER_NOME_1} + 1
    END
    Obter data hora atual
    Set Suite Variable    ${DATA_HORA_FIM_EXECUCAO_DO_TESTE}  ${DATA_HORA_ATUAL_3}
    ${DURACAO_DO_TESTE_TEMPO_SIMULADO}    Subtract Date From Date           ${DATA_HORA_FIM_EXECUCAO_DO_TESTE}    ${DATA_HORA_INICIO_EXECUCAO_DO_TESTE}
    ${DURACAO_DO_TESTE_TEMPO_SIMULADO}    Convert To Integer    ${DURACAO_DO_TESTE_TEMPO_SIMULADO}
    Log    DATA_HORA_INICIO_EXECUCAO_DO_TESTE:${DATA_HORA_INICIO_EXECUCAO_DO_TESTE}    console=${LOG_CONSOLE_0}
    Log    DATA_HORA_FIM_EXECUCAO_DO_TESTE:${DATA_HORA_FIM_EXECUCAO_DO_TESTE}          console=${LOG_CONSOLE_0}
    Log    DURACAO_DO_TESTE_TEMPO_SIMULADO seg:${DURACAO_DO_TESTE_TEMPO_SIMULADO}      console=${LOG_CONSOLE_0}
    Log    QTDE_GERAL_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO:${QTDE_GERAL_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}        console=${LOG_CONSOLE_0}
    Log    DURACAO_TOTAL_REQUEST seg:${DURACAO_TOTAL_REQUEST}    console=${LOG_CONSOLE_0}
    Log    DURACAO_TOTAL_TELA seg:${DURACAO_TOTAL_TELA}          console=${LOG_CONSOLE_0}
    ${MEDIA_DURACAO_TOTAL_TELA}   Evaluate    ${DURACAO_TOTAL_TELA} / ${QTDE_GERAL_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}
    ${MEDIA_DURACAO_TOTAL_REQUEST}   Evaluate    ${DURACAO_TOTAL_REQUEST} / ${QTDE_GERAL_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}
    Log    Média Duração Request:${MEDIA_DURACAO_TOTAL_REQUEST}    console=${LOG_CONSOLE_0}
    Log    Média Duração Tela:${MEDIA_DURACAO_TOTAL_TELA}          console=${LOG_CONSOLE_0}
    Append To File    ${ARQUIVO_LOG}   \n\nLogando informações auxiliares                                                                               # Registrando em arquivo...
    Append To File    ${ARQUIVO_LOG}   \nDATA_HORA_INICIO_EXECUCAO_DO_TESTE:${DATA_HORA_INICIO_EXECUCAO_DO_TESTE}                                       # Registrando em arquivo...
    Append To File    ${ARQUIVO_LOG}   \nDATA_HORA_FIM_EXECUCAO_DO_TESTE:${DATA_HORA_FIM_EXECUCAO_DO_TESTE}                                             # Registrando em arquivo...
    Append To File    ${ARQUIVO_LOG}   \nDURACAO_DO_TESTE_TEMPO_SIMULADO seg:${DURACAO_DO_TESTE_TEMPO_SIMULADO}                                         # Registrando em arquivo...
    Append To File    ${ARQUIVO_LOG}   \nQTDE_GERAL_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO:${QTDE_GERAL_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}         # Registrando em arquivo...
    Append To File    ${ARQUIVO_LOG}   \nDURACAO_TOTAL_REQUEST seg:${DURACAO_TOTAL_REQUEST}                                                             # Registrando em arquivo...
    Append To File    ${ARQUIVO_LOG}   \nMédia Duração Request seg:${MEDIA_DURACAO_TOTAL_REQUEST}                                                       # Registrando em arquivo...
    Append To File    ${ARQUIVO_LOG}   \nMédia Duração Tela seg:${MEDIA_DURACAO_TOTAL_TELA}                                                             # Registrando em arquivo...


Registrar Conteúdo dos Simulados pelo Network 
    ${QTDE_MAXIMO_DE_NOME_1_LOCALIZADOS}   Set Variable    10
    ${QTDE_MAXIMO_DE_NOME_2_LOCALIZADOS}   Set Variable    100
    FOR    ${COUNTER_NOME_1}    IN RANGE    ${NUMERO_NOME_1_INICIO_DOS_TESTES}   ${QTDE_MAXIMO_DE_NOME_1_LOCALIZADOS}
        ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}    Evaluate    ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO} + 1
        ${OPCAO_ESCOLHA_SIMULADO_NOME_INTEIRO_INDEX}    Set Variable    ${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_NOME_1_INDEX_1_2}${COUNTER_NOME_1}${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_NOME_1_INDEX_2_2}
        Set Browser Timeout    ${TIMEOUT_1}   # Fixa TO curto para localizar o elemento Nome 1 do simulado na página antes mesmo de entrar no Simulado de mesmo nome    
        ${status}    ${NOME_PRIMEIRO_NOME_SIMULADO}    Run Keyword And Ignore Error  Browser.Get Text    ${OPCAO_ESCOLHA_SIMULADO_NOME_INTEIRO_INDEX}
        Set Browser Timeout    ${TIMEOUT}     # Volta TO para o padrão definido na lib          
        Run Keyword If    '${status}' == 'FAIL'    Exit For Loop 
        Log    Xpath_Nome_1:${OPCAO_ESCOLHA_SIMULADO_NOME_INTEIRO_INDEX}    console=${LOG_CONSOLE_2}
        FOR   ${COUNTER_NOME_2}    IN RANGE   ${NUMERO_NOME_2_INICIO_DOS_TESTES}   ${QTDE_MAXIMO_DE_NOME_2_LOCALIZADOS}
            Wait For Elements State    ${OPCAO_ESCOLHA_SIMULADO_NOME_INTEIRO_INDEX}    enabled    
            Click            ${OPCAO_ESCOLHA_SIMULADO_NOME_INTEIRO_INDEX}    # Primeiro nome do simulado depois tem que escolher outra opção ainda
            Wait For Elements State    ${SIMULADOS.BTN_QUE_ABRE_ESCOLHA_DO_SIMULADO}    enabled
            Click            ${SIMULADOS.BTN_QUE_ABRE_ESCOLHA_DO_SIMULADO}  #BTN_QUE_ABRE_ESCOLHA_DO_SIMULADO
            Set Browser Timeout    ${TIMEOUT_1}     # Fixa TO curto para localizar o elemento Sub Nome 2 do simulado nas opções do popup antes mesmo de entrar no Simulado de mesmo nome;
            ${status}    ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}    Run Keyword And Ignore Error  Browser.Get Text    ${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_2_INDEX_1_2}${COUNTER_NOME_2}${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_2_INDEX_2_2}
            
            #### Set Browser Timeout    ${TIMEOUT}    # Volta TO para o padrão definido na lib 
            Set Browser Timeout    ${TIMEOUT_2}    # Está dando erro pois a request deve estar retornado rápido demais, assim, vou trocar o set tO para 2 de baixo pra cá
            Run Keyword If    '${status}' == 'FAIL'    Exit For Loop    
            ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}   Set Variable    ${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_2_INDEX_1_2}${COUNTER_NOME_2}${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_2_INDEX_2_2}            
            Log    XPath_Nome_2:${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}    console=${LOG_CONSOLE_2} 
            Wait For Elements State    ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}    enabled
            ${NOME_SEGUNDO_NOME_SIMULADO}    Browser.Get Text   ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}       
            Log   ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: Nome do Simulado: "${NOME_PRIMEIRO_NOME_SIMULADO} > ${NOME_SEGUNDO_NOME_SIMULADO}"    console=${LOG_CONSOLE_0}        
            Append To File    ${ARQUIVO_LOG}    \n${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: Nome do Simulado: "${NOME_PRIMEIRO_NOME_SIMULADO} > ${NOME_SEGUNDO_NOME_SIMULADO}"   # Registrando em arquivo...
            Click             ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}         # Nome da sub escolha do simulado
            Wait For Elements State    ${SIMULADOS.BTN_CONFIRMAR}    enabled
            Click             ${SIMULADOS.BTN_CONFIRMAR}            # BTN com opção de confirmar Simulado
            Obter data hora atual   # O correto é abaixo do click na opção de TREINO. Está aqui para testar se para o erro de ter retorno antes do comando de wait da request
            Click             ${SIMULADOS.OPCAO_TREINO}             # Opção de TREINO do Simulado    ESSE É O INSTANTE DE INICIO DE CONTAGEM DA DURAÇÃO DO SIMULADO            
            ### Set Browser Timeout    ${TIMEOUT_2}    # Fixa TO alto para que possa aguardar carregamento da pergunta que pode demorar mais que TO padrão

            Set Suite Variable     ${data_hora_atual_pergunta_enviada}        ${DATA_HORA_ATUAL_4}
            # Log    Hr do click no tbn treino>:${DATA_HORA_ATUAL_4}    console=${LOG_CONSOLE_2}
            # Log    ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: Iniciado ${SPACE}: ${DATA_HORA_ATUAL}      console=${LOG_CONSOLE_2}
            ${INICIO_TEMPO_REQUEST}    Evaluate    time.time()    modules=time 
            ### Obter data hora atual    # Já que está dando erro pois a request deve estar retornado rápido demais, assim, vou retirar esses passos que servia só para log
            # Log    Hr inicio aguarda request<:${DATA_HORA_ATUAL_4}    console=${LOG_CONSOLE_2}
            # Wait For Response       ${URL_REQUEST}*   
            ## INICO
            Set Browser Timeout    ${TIMEOUT_1}  #Retirar
            # Wait For Response       ${URL_REQUEST}*   

            ${response}=    Wait For Response    ${URL_REQUEST}*
            # Log  \nresponse: ${response}    console=${LOG_CONSOLE_2}
            
            ${response_body_mockQuestions}=    Set Variable    ${response}[body][mockQuestions]
            Log  \n\n\nresponse_body--mockQuestions: @{response_body_mockQuestions}    console=${LOG_CONSOLE_2}

            
            # FIM
            ${FIM_TEMPO_REQUEST}    Evaluate    time.time()    modules=time
            Obter data hora atual    
            Log    Hr final aguarda request <:${DATA_HORA_ATUAL_4}    console=${LOG_CONSOLE_2}
            ${DURACAO_REQUEST}    Evaluate    ${FIM_TEMPO_REQUEST} - ${INICIO_TEMPO_REQUEST}
            ${DURACAO_REQUEST_DECIMAL_STRING}    Convert To String    ${DURACAO_REQUEST}
            ${DURACAO_REQUEST_DECIMAL_STRING}    Replace String       ${DURACAO_REQUEST_DECIMAL_STRING}    .    ,
            Wait For Elements State  ${SIMULADOS.PRIMEIRA_QUESTAO_DO_SIMULADO}    enabled
            Obter data hora atual
            Log    Hr final contagem antiga<:${DATA_HORA_ATUAL_4}    console=${LOG_CONSOLE_2}
            Set Suite Variable       ${data_hora_atual_resposta}        ${DATA_HORA_ATUAL_4}
            Log    ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: Finalizado: ${DATA_HORA_ATUAL}        console=${LOG_CONSOLE_2}
            Set Browser Timeout    ${TIMEOUT}    # Volta TO para o padrão definido na lib 
            ${Duracao}    Subtract Date From Date           ${data_hora_atual_resposta}    ${data_hora_atual_pergunta_enviada}
            ${DURACAO_TELA_DECIMAL_STRING}    Convert To String    ${Duracao}
            ${DURACAO_TELA_DECIMAL_STRING}    Replace String       ${DURACAO_TELA_DECIMAL_STRING}    .    ,
            ${QTDE_TOTAL_QUESTOES_NO_SIMULADO}    Browser.Get Text    ${SIMULADOS.LBL_QTDE_DA_QUESTAO_NA_TELA}    # LBL_QTDE_DA_QUESTAO_NA_TELA
            ${QTDE_TOTAL_QUESTOES_NO_SIMULADO}   Split String    ${QTDE_TOTAL_QUESTOES_NO_SIMULADO}      /
            ${QTDE_TOTAL_QUESTOES_NO_SIMULADO}   Get From List    ${QTDE_TOTAL_QUESTOES_NO_SIMULADO}    1
            Log    ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: QTDE_QUESTOES: ${QTDE_TOTAL_QUESTOES_NO_SIMULADO}    console=${LOG_CONSOLE_0}
            Log    ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: Duração REQUEST_URL seg: ${DURACAO_REQUEST_DECIMAL_STRING}  console=${LOG_CONSOLE_0}
            Log    ${QTDE_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}.${COUNTER_NOME_2}: Duração TEL seg: ${DURACAO_TELA_DECIMAL_STRING}\n                  console=${LOG_CONSOLE_0}
            Append To File    ${ARQUIVO_LOG}   : QTDE_QUESTOES :${QTDE_TOTAL_QUESTOES_NO_SIMULADO}                                                      # Registrando em arquivo...
            Append To File    ${ARQUIVO_LOG}   : Duração REQUEST_URL seg:${DURACAO_REQUEST_DECIMAL_STRING}                                              # Registrando em arquivo...
            Append To File    ${ARQUIVO_LOG}   : Duração TELA seg:${DURACAO_TELA_DECIMAL_STRING}                                                        # Registrando em arquivo...
            Append To File    ${ARQUIVO_LOG}   : @{response_body_mockQuestions}                                                        # Registrando em arquivo...
            # Take Screenshot    Final-${DATA_HORA_ATUAL_2}.png     fullPage=True
            ${COUNTER_NOME_2}    Evaluate    ${COUNTER_NOME_2} + 1
            ${QTDE_GERAL_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}    Evaluate    ${QTDE_GERAL_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO} + 1            
            ${DURACAO_TOTAL_TELA}    Evaluate    ${DURACAO_TOTAL_TELA} + ${Duracao}
            ${DURACAO_TOTAL_REQUEST}    Evaluate    ${DURACAO_TOTAL_REQUEST} + ${DURACAO_REQUEST}
            Acessar Simulados    
        END
        Log    \n>COUNTER_NOME_1:"${COUNTER_NOME_1}" terminando Primeiro Nome: "${NOME_PRIMEIRO_NOME_SIMULADO}"    console=${LOG_CONSOLE_2}
        Click    ${ACESSAR_QUESTOES.BTN_CANCELAR}   # BTN cancelar do popup de escolha do sub nome do simulado
        Acessar Simulados    
        ${COUNTER_NOME_1}    Evaluate    ${COUNTER_NOME_1} + 1
    END
    Obter data hora atual
    Set Suite Variable    ${DATA_HORA_FIM_EXECUCAO_DO_TESTE}  ${DATA_HORA_ATUAL_3}
    ${DURACAO_DO_TESTE_TEMPO_SIMULADO}    Subtract Date From Date           ${DATA_HORA_FIM_EXECUCAO_DO_TESTE}    ${DATA_HORA_INICIO_EXECUCAO_DO_TESTE}
    ${DURACAO_DO_TESTE_TEMPO_SIMULADO}    Convert To Integer    ${DURACAO_DO_TESTE_TEMPO_SIMULADO}
    Log    DATA_HORA_INICIO_EXECUCAO_DO_TESTE:${DATA_HORA_INICIO_EXECUCAO_DO_TESTE}    console=${LOG_CONSOLE_0}
    Log    DATA_HORA_FIM_EXECUCAO_DO_TESTE:${DATA_HORA_FIM_EXECUCAO_DO_TESTE}          console=${LOG_CONSOLE_0}
    Log    DURACAO_DO_TESTE_TEMPO_SIMULADO seg:${DURACAO_DO_TESTE_TEMPO_SIMULADO}      console=${LOG_CONSOLE_0}
    Log    QTDE_GERAL_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO:${QTDE_GERAL_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}        console=${LOG_CONSOLE_0}
    Log    DURACAO_TOTAL_REQUEST seg:${DURACAO_TOTAL_REQUEST}    console=${LOG_CONSOLE_0}
    Log    DURACAO_TOTAL_TELA seg:${DURACAO_TOTAL_TELA}          console=${LOG_CONSOLE_0}
    ${MEDIA_DURACAO_TOTAL_TELA}   Evaluate    ${DURACAO_TOTAL_TELA} / ${QTDE_GERAL_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}
    ${MEDIA_DURACAO_TOTAL_REQUEST}   Evaluate    ${DURACAO_TOTAL_REQUEST} / ${QTDE_GERAL_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}
    Log    Média Duração Request:${MEDIA_DURACAO_TOTAL_REQUEST}    console=${LOG_CONSOLE_0}
    Log    Média Duração Tela:${MEDIA_DURACAO_TOTAL_TELA}          console=${LOG_CONSOLE_0}
    Append To File    ${ARQUIVO_LOG}   \n\nLogando informações auxiliares                                                                               # Registrando em arquivo...
    Append To File    ${ARQUIVO_LOG}   \nDATA_HORA_INICIO_EXECUCAO_DO_TESTE:${DATA_HORA_INICIO_EXECUCAO_DO_TESTE}                                       # Registrando em arquivo...
    Append To File    ${ARQUIVO_LOG}   \nDATA_HORA_FIM_EXECUCAO_DO_TESTE:${DATA_HORA_FIM_EXECUCAO_DO_TESTE}                                             # Registrando em arquivo...
    Append To File    ${ARQUIVO_LOG}   \nDURACAO_DO_TESTE_TEMPO_SIMULADO seg:${DURACAO_DO_TESTE_TEMPO_SIMULADO}                                         # Registrando em arquivo...
    Append To File    ${ARQUIVO_LOG}   \nQTDE_GERAL_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO:${QTDE_GERAL_EXEC_MEDIR_TEMPO_CARREGAMENTO_SIMLUADO}         # Registrando em arquivo...
    Append To File    ${ARQUIVO_LOG}   \nDURACAO_TOTAL_REQUEST seg:${DURACAO_TOTAL_REQUEST}                                                             # Registrando em arquivo...
    Append To File    ${ARQUIVO_LOG}   \nMédia Duração Request seg:${MEDIA_DURACAO_TOTAL_REQUEST}                                                       # Registrando em arquivo...
    Append To File    ${ARQUIVO_LOG}   \nMédia Duração Tela seg:${MEDIA_DURACAO_TOTAL_TELA}   

Validar Login
    Tentar logar Usuario Errado
    Take Screenshot    Tentar_logar_Usuario_Errado    fullPage=True
    Reload
    Tentar logar Senha Errada
    Take Screenshot    Tentar_logar_Senha_Errada    fullPage=True
    Reload
    Tentar logar Usuario Senha Ok
    Take Screenshot    Tentar_logar_Usuario_Senha_Ok    fullPage=True


Tentar logar Usuario Errado
    Click        ${LOGIN.INPUT_NOME_USUARIO}   
    Fill Text    ${LOGIN.INPUT_NOME_USUARIO}    ${USUARIO_2}
    Fill Text    ${LOGIN.INPUT_SENHA_USUARIO}   ${SENHA_USUARIO_1}  
    Click        ${LOGIN.BTN_ENTRAR}
    Wait For Elements State    ${LOGIN.TOAST_USUARIO_INVALIDO}    visible
    

Tentar logar Senha Errada
    Reload
    Click        ${LOGIN.INPUT_NOME_USUARIO}   
    Fill Text    ${LOGIN.INPUT_NOME_USUARIO}    ${USUARIO_1}
    Fill Text    ${LOGIN.INPUT_SENHA_USUARIO}   ${SENHA_USUARIO_2}  
    Click        ${LOGIN.BTN_ENTRAR}
    Wait For Elements State    ${LOGIN.TOAST_SENHA_INVALIDA}    visible  

Tentar logar Usuario Senha Ok
    Click    ${LOGIN.INPUT_NOME_USUARIO}   
    Fill Text    ${LOGIN.INPUT_NOME_USUARIO}    ${USUARIO_1}
    Fill Text    ${LOGIN.INPUT_SENHA_USUARIO}   ${SENHA_USUARIO_1}  
    Click        ${LOGIN.BTN_ENTRAR}

    ${EXISTE_POPUP_APOS_LOGIN}   Run Keyword And Return Status    Wait For Elements State     ${LOGIN.BTN_FECHAR_POPUP_PROMOCAO}   visible  timeout=${TIMEOUT_3}
    Run Keyword If    '${EXISTE_POPUP_APOS_LOGIN}' == 'True'   Run Keyword And Ignore Error    Click   ${LOGIN.BTN_FECHAR_POPUP_PROMOCAO}  

    # Run Keyword And Ignore Error    Click        ${LOGIN.BTN_FECHAR_POPUP_PROMOCAO}   
    Wait For Elements State    ${DASHBOARD.NOME_USUARIO_LOGADO}    visible  
    Sleep    2     

Registrar valores do Dashboard INICIO_FIM
    Click    ${MENU_LATERAL_ESQUERDO.OPCAO_DASHBOARD}
    Wait For Load State    load    timeout=${TIMEOUT}
    Wait For Load State    domcontentloaded    timeout=${TIMEOUT}    # Opção para networkidle
    Wait For Elements State    ${DASHBOARD.NOME_USUARIO_LOGADO}            visible
    Run Keyword And Ignore Error    Wait For Elements State    ${DASHBOARD.GRAFICO_DE_RENDIMENTO_GERAL}    visible
    Obter data hora atual
    Take Screenshot    Screenshot-Registrar_valores_do_Dashboard_INICIO-${DATA_HORA_ATUAL_2}.png    fullPage=True
    ${VALOR_QUESTOES_RESOLVIDAS}    Browser.Get Text    ${DASHBOARD.VALOR_QUESTOES_RESOLVIDAS_AO_LOGAR}
    ${VALOR_QUESTOES_RESOLVIDAS}    Convert To Integer    ${VALOR_QUESTOES_RESOLVIDAS} 

    IF    ${VALOR_QUESTOES_RESOLVIDAS}==0
        Log   \nAguardando um tempo pois veio valor zerado, VALOR_QUESTOES_RESOLVIDAS:${VALOR_QUESTOES_RESOLVIDAS}   console=${LOG_CONSOLE_0}
        Sleep    ${TIMEOUT_1}
        
    END
    ${VALOR_QUESTOES_RESOLVIDAS}    Browser.Get Text    ${DASHBOARD.VALOR_QUESTOES_RESOLVIDAS_AO_LOGAR}
    ${VALOR_QUESTOES_RESOLVIDAS}    Convert To Integer    ${VALOR_QUESTOES_RESOLVIDAS} 


    ${VALOR_QUESTOES_UNICAS_RESOLVIDAS}    Browser.Get Text    ${DASHBOARD.VALOR_QUESTOES_UNICAS_RESOLVIDAS_AO_LOGAR}
    ${VALOR_QUESTOES_UNICAS_RESOLVIDAS}    Convert To Integer    ${VALOR_QUESTOES_UNICAS_RESOLVIDAS}    
    ${VALOR_RESPOSTAS_CORRETAS}    Browser.Get Text    ${DASHBOARD.VALOR_RESPOSTAS_CORRETAS_AO_LOGAR}    
    Set Test Variable    ${VALOR_RESPOSTAS_CORRETAS}
    ${VALOR_RESPOSTAS_CORRETAS}    Convert To Integer    ${VALOR_RESPOSTAS_CORRETAS}
    ${VALOR_RESPOSTAS_ERRADAS}    Browser.Get Text    ${DASHBOARD.VALOR_RESPOSTAS_ERRADAS_AO_LOGAR}   
    Set Test Variable    ${VALOR_RESPOSTAS_ERRADAS}
    ${VALOR_RESPOSTAS_ERRADAS}    Convert To Integer    ${VALOR_RESPOSTAS_ERRADAS}
    ${VALOR_MEDIA_GERAL}    Browser.Get Text    ${DASHBOARD.VALOR_MEDIA_GERAL_AO_LOGAR}
    Set Test Variable    ${VALOR_MEDIA_GERAL}
    ${VALOR_MEDIA_GERAL}    Funcao Remover Porcentagem    ${VALOR_MEDIA_GERAL}
    ${VALOR_MEDIA_GERAL}    Convert To Integer    ${VALOR_MEDIA_GERAL}
    Set Global Variable    ${VALOR_MEDIA_GERAL} 

    IF  ${VALOR_QUESTOES_RESOLVIDAS} == 0
        ${VALOR_QUESTOES_RESOLVIDAS}    Set Variable    0
        ${VALOR_MEDIA_GERAL_CALCULADO}    Evaluate    ${VALOR_QUESTOES_RESOLVIDAS}
        Log    Nenhuma questão resolvidas registrada "VALOR_QUESTOES_RESOLVIDAS": ${VALOR_QUESTOES_RESOLVIDAS}\n    console=${LOG_CONSOLE_2}
    ELSE 
        ${VALOR_MEDIA_GERAL_CALCULADO}    Evaluate    ${VALOR_RESPOSTAS_CORRETAS} / ${VALOR_QUESTOES_RESOLVIDAS} * 100
        ${VALOR_MEDIA_GERAL_CALCULADO}    Evaluate    math.ceil(${VALOR_MEDIA_GERAL_CALCULADO} - 0.1) if ${VALOR_MEDIA_GERAL_CALCULADO} * 10 % 10 == 5 else round(${VALOR_MEDIA_GERAL_CALCULADO}, 0)    modules=math
    END
    ${VALOR_MEDIA_GERAL_CALCULADO}    Convert To Integer    ${VALOR_MEDIA_GERAL_CALCULADO}

    Set Global Variable    ${VALOR_MEDIA_GERAL_CALCULADO}
    IF  ${EXECUCAO_VERIFICACAO_NUMEROS_DASHBOARD} == 0
        Set Global Variable   ${VALOR_QUESTOES_RESOLVIDAS_INICIO}         ${VALOR_QUESTOES_RESOLVIDAS}
        Set Global Variable   ${VALOR_QUESTOES_UNICAS_RESOLVIDAS_INICIO}  ${VALOR_QUESTOES_UNICAS_RESOLVIDAS}
        Set Global Variable   ${VALOR_RESPOSTAS_CORRETAS_INICIO}          ${VALOR_RESPOSTAS_CORRETAS}
        Set Global Variable   ${VALOR_RESPOSTAS_ERRADAS_INICIO}           ${VALOR_RESPOSTAS_ERRADAS}
        Set Global Variable   ${VALOR_MEDIA_GERAL_INICIO}                 ${VALOR_MEDIA_GERAL}
        Set Global Variable   ${VALOR_MEDIA_GERAL_CALCULADO_INICIO}       ${VALOR_MEDIA_GERAL_CALCULADO}
        ${EXECUCAO_VERIFICACAO_NUMEROS_DASHBOARD}        Evaluate         ${EXECUCAO_VERIFICACAO_NUMEROS_DASHBOARD} + 1
        Set Global Variable   ${EXECUCAO_VERIFICACAO_NUMEROS_DASHBOARD}
    ELSE
        Set Global Variable   ${VALOR_QUESTOES_RESOLVIDAS_FIM}            ${VALOR_QUESTOES_RESOLVIDAS}
        Set Global Variable   ${VALOR_QUESTOES_UNICAS_RESOLVIDAS_FIM}     ${VALOR_QUESTOES_UNICAS_RESOLVIDAS}
        Set Global Variable   ${VALOR_RESPOSTAS_CORRETAS_FIM}             ${VALOR_RESPOSTAS_CORRETAS}
        Set Global Variable   ${VALOR_RESPOSTAS_ERRADAS_FIM}              ${VALOR_RESPOSTAS_ERRADAS}
        Set Global Variable   ${VALOR_MEDIA_GERAL_FIM}                    ${VALOR_MEDIA_GERAL}
        Set Global Variable   ${VALOR_MEDIA_GERAL_CALCULADO_FIM}          ${VALOR_MEDIA_GERAL_CALCULADO}
        ${EXECUCAO_VERIFICACAO_NUMEROS_DASHBOARD}        Evaluate         ${EXECUCAO_VERIFICACAO_NUMEROS_DASHBOARD} + 1
        Set Global Variable   ${EXECUCAO_VERIFICACAO_NUMEROS_DASHBOARD}
    END
    ${VALOR_MEDIA_GERAL_AO_LOGAR}    Browser.Get Text    ${DASHBOARD.VALOR_MEDIA_GERAL_AO_LOGAR}    
    ${VALOR_MEDIA_GERAL_AO_LOGAR}    Funcao Remover Porcentagem    ${VALOR_MEDIA_GERAL_AO_LOGAR}
    ${VALOR_MEDIA_GERAL_AO_LOGAR}    Convert To Number    ${VALOR_MEDIA_GERAL_AO_LOGAR}
    Set Global Variable    ${VALOR_MEDIA_GERAL_AO_LOGAR} 
    

Conferir valores do Dashboard
    IF  ${EXECUCAO_VERIFICACAO_NUMEROS_DASHBOARD} == 1
        Log    Saída True no confere valores, pois NÃO teve verificação de valore dash:EXECUCAO_VERIFICACAO_NUMEROS_DASHBOARD:"${EXECUCAO_VERIFICACAO_NUMEROS_DASHBOARD}"    console=${LOG_CONSOLE_2}
        Should Be Equal As Numbers    ${VALOR_MEDIA_GERAL_AO_LOGAR}    ${VALOR_MEDIA_GERAL_CALCULADO_INICIO}
        Log    Valor MEDIA_GERAL igual: VALOR_MEDIA_GERAL_AO_LOGAR:${VALOR_MEDIA_GERAL_AO_LOGAR} | VALOR_MEDIA_GERAL_CALCULADO_INICIO:${VALOR_MEDIA_GERAL_CALCULADO_INICIO}   console=${LOG_CONSOLE_2} 
    ELSE
        Log    Saída False no confere valores, pois já teve verificação de valore dash:EXECUCAO_VERIFICACAO_NUMEROS_DASHBOARD:"${EXECUCAO_VERIFICACAO_NUMEROS_DASHBOARD}"    console=${LOG_CONSOLE_2}
        Log    QTDE_TOTAL_QUE_RESPONDEU:${QTDE_TOTAL_QUE_RESPONDEU}    console=${LOG_CONSOLE_2}
        Log    QTDE_TOTAL_RESPOSTA_CORRETAS:${QTDE_TOTAL_RESPOSTA_CORRETAS}    console=${LOG_CONSOLE_2}
        Log    QTDE_TOTAL_RESPOSTA_ERRADAS:${QTDE_TOTAL_RESPOSTA_ERRADAS}    console=${LOG_CONSOLE_2}        
        ${VALOR_QUESTOES_RESOLVIDAS_FIM_CALCULADO}    Evaluate     ${VALOR_QUESTOES_RESOLVIDAS_INICIO} + ${QTDE_TOTAL_QUE_RESPONDEU}
        Should Be Equal As Numbers    ${VALOR_QUESTOES_RESOLVIDAS_FIM_CALCULADO}    ${VALOR_QUESTOES_RESOLVIDAS_FIM}
        ${VALOR_RESPOSTAS_CORRETAS_CALCULADO}    Evaluate     ${VALOR_RESPOSTAS_CORRETAS_INICIO} + ${QTDE_TOTAL_RESPOSTA_CORRETAS}
        Log    VALOR_RESPOSTAS_CORRETAS_CALC: ${VALOR_RESPOSTAS_CORRETAS_FIM}   console=${LOG_CONSOLE_2}
        Should Be Equal As Numbers    ${VALOR_RESPOSTAS_CORRETAS_CALCULADO}    ${VALOR_RESPOSTAS_CORRETAS_FIM}        
        ${VALOR_RESPOSTAS_ERRADAS_CALCULADO}    Evaluate     ${VALOR_RESPOSTAS_ERRADAS_INICIO} + ${QTDE_TOTAL_RESPOSTA_ERRADAS}
        Log    VALOR_RESPOSTAS_ERRADAS_CALC: ${VALOR_RESPOSTAS_ERRADAS_FIM}   console=${LOG_CONSOLE_2}
        Should Be Equal As Numbers    ${VALOR_RESPOSTAS_ERRADAS_CALCULADO}    ${VALOR_RESPOSTAS_ERRADAS_FIM}        
        # Conferir Média geral
        ${VALOR_MEDIA_GERAL_CALCULADO_FIM_POR_EXECUCAO}   Evaluate     ${VALOR_RESPOSTAS_CORRETAS_CALCULADO} / ${VALOR_QUESTOES_RESOLVIDAS_FIM_CALCULADO} * 100
        Log    VALOR_MEDIA_GERAL_CALCULADO_FIM_POR_EXECUCAO: ${VALOR_MEDIA_GERAL_CALCULADO_FIM_POR_EXECUCAO} | VALOR_MEDIA_GERAL_CALCULADO_FIM:${VALOR_MEDIA_GERAL_CALCULADO_FIM}   console=${LOG_CONSOLE_2}
        ${VALOR_MEDIA_GERAL_CALCULADO_FIM_POR_EXECUCAO}    Evaluate    math.ceil(${VALOR_MEDIA_GERAL_CALCULADO_FIM_POR_EXECUCAO} - 0.1) if ${VALOR_MEDIA_GERAL_CALCULADO_FIM_POR_EXECUCAO} * 10 % 10 == 5 else round(${VALOR_MEDIA_GERAL_CALCULADO_FIM_POR_EXECUCAO}, 0)    modules=math
        Log    VALOR_MEDIA_GERAL_CALCULADO_FIM_POR_EXECUCAO: ${VALOR_MEDIA_GERAL_CALCULADO_FIM_POR_EXECUCAO} | VALOR_MEDIA_GERAL_CALCULADO_FIM:${VALOR_MEDIA_GERAL_CALCULADO_FIM}   console=${LOG_CONSOLE_2}
        Should Be Equal As Numbers    ${VALOR_MEDIA_GERAL_CALCULADO_FIM_POR_EXECUCAO}    ${VALOR_MEDIA_GERAL_CALCULADO_FIM}
        Log    VALOR_MEDIA_GERAL:${VALOR_MEDIA_GERAL} | a VALOR_MEDIA_GERAL_FIM:${VALOR_MEDIA_GERAL_FIM} | VALOR_MEDIA_GERAL_CALCULADO_FIM:${VALOR_MEDIA_GERAL_CALCULADO_FIM} | VALOR_MEDIA_GERAL_CALCULADO_FIM_POR_EXECUCAO:${VALOR_MEDIA_GERAL_CALCULADO_FIM_POR_EXECUCAO}   console=${LOG_CONSOLE_2}
        Should Be Equal As Numbers    ${VALOR_MEDIA_GERAL_FIM}    ${VALOR_MEDIA_GERAL_CALCULADO_FIM}
        Should Be Equal As Numbers    ${VALOR_MEDIA_GERAL_CALCULADO_FIM_POR_EXECUCAO}    ${VALOR_MEDIA_GERAL_CALCULADO_FIM}
        # Conferindo Questões únicas resolvidas
        Log    VALOR_QUESTOES_UNICAS_RESOLVIDAS_INICIO:${VALOR_QUESTOES_UNICAS_RESOLVIDAS_INICIO}   console=${LOG_CONSOLE_2}
        Log    VALOR_QUESTOES_UNICAS_RESOLVIDAS_FIM:${VALOR_QUESTOES_UNICAS_RESOLVIDAS_FIM}   console=${LOG_CONSOLE_2}
        Log    QTDE_RESOLVIDA_UNICA:${QTDE_RESOLVIDA_UNICA}   console=${LOG_CONSOLE_2}
        ${QTDE_RESOLVIDA_UNICA_CALCULADO}    Evaluate     ${VALOR_QUESTOES_UNICAS_RESOLVIDAS_INICIO} + ${QTDE_RESOLVIDA_UNICA}
        Log    QTDE_RESOLVIDA_UNICA_CALCULADO:${QTDE_RESOLVIDA_UNICA_CALCULADO}   console=${LOG_CONSOLE_2}
        Should Be Equal As Numbers    ${VALOR_QUESTOES_UNICAS_RESOLVIDAS_FIM}    ${QTDE_RESOLVIDA_UNICA_CALCULADO}
    END

########################################################################################################

Acessar Cursos
    Click    ${MENU_LATERAL_ESQUERDO.OPCAO_CURSOS}
  
########################################################################################################
Fazer Download do Curso
    [Arguments]    ${NOME_DO_CURSO_DOWNLOAD}  ${NOME_DO_CONTEUDO}  ${NOME_DO_ARQUIVO}
    ${NOME_DO_CURSO_DOWNLOAD}  Funcao Remover Caracter    ${NOME_DO_CURSO_DOWNLOAD}  '
    Type Text     ${CURSOS.INPUT_PESQUISA_CURSO}  ${NOME_DO_CURSO_DOWNLOAD}
    
    Wait For Elements State    ${CURSOS.BTN_ACESSAR_CURSO}   enabled      # Novo 04/07 
    Click   ${CURSOS.BTN_ACESSAR_CURSO}  
    ${LBL_NOME_DO_CONTEUDO_INTEIRO}    Set Variable    ${CURSOS.LBL_NOME_DO_CONTEUDO_1_de_2}${NOME_DO_CONTEUDO}${CURSOS.LBL_NOME_DO_CONTEUDO_2_de_2}
    Wait For Elements State    ${LBL_NOME_DO_CONTEUDO_INTEIRO}   enabled  # Novo 04/07 

    Wait For Load State    load    timeout=${TIMEOUT}                     # Novo 04/07 
    Wait For Load State    domcontentloaded    timeout=${TIMEOUT}         # Novo 04/07 

    # Click   ${LBL_NOME_DO_CONTEUDO_INTEIRO}
    # ${LBL_NOME_DO_CONTEUDO_INTEIRO}    Set Variable    ${CURSOS.LBL_NOME_DO_CONTEUDO_1_de_2}${NOME_DO_CONTEUDO}${CURSOS.LBL_NOME_DO_CONTEUDO_2_de_2}
    Click   ${LBL_NOME_DO_CONTEUDO_INTEIRO}
    ${download_promise}=    Promise To Wait For Download
    ${LBL_NOME_DO_ARQUIVO_INTEIRO}    Set Variable    ${CURSOS.LBL_NOME_DO_ARQUIVO_1_de_2}${NOME_DO_ARQUIVO}${CURSOS.LBL_NOME_DO_ARQUIVO_2_de_2}
    Log   \n > NOME_DO_ARQUIVO_INTEIRO: ${LBL_NOME_DO_ARQUIVO_INTEIRO}   console=${LOG_CONSOLE_1}
    Click   ${LBL_NOME_DO_ARQUIVO_INTEIRO}   # nome do arquivo que será baixado
    ${download}=    Wait For    ${download_promise}
    
########################################################################################################



Responder Simulados
    [Arguments]    ${FLAG_LOOP}    ${PRIMEIRO_NOME_SIMULADO}   ${SEGUNDO_NOME_SIMULADO} 
    Log    \nValores> FLAG_LOOP:${FLAG_LOOP} | PRIMEIRO_NOME_SIMULADO:${PRIMEIRO_NOME_SIMULADO} | SEGUNDO_NOME_SIMULADO:${SEGUNDO_NOME_SIMULADO}\n    console=${LOG_CONSOLE_1}
    ${PRIMEIRO_NOME_SIMULADO}  Funcao Remover Caracter    ${PRIMEIRO_NOME_SIMULADO}  '
    ${SEGUNDO_NOME_SIMULADO}   Funcao Remover Caracter    ${SEGUNDO_NOME_SIMULADO}   '
    Acessar Simulados
    Escolher Disciplina e Simulado para responder  ${FLAG_LOOP}    ${PRIMEIRO_NOME_SIMULADO}   ${SEGUNDO_NOME_SIMULADO}

Escolher Disciplina e Simulado para responder   
    [Arguments]    ${FLAG_LOOP}    ${PRIMEIRO_NOME_SIMULADO}   ${SEGUNDO_NOME_SIMULADO} 
    # Inicio da escolha do nome e sub-nome
    Set Suite Variable   ${QTDE_EXECUCAO}       20  # qtde máxima de segurança no loop de repsonder simulados (ideal QTDE_EXECUCAO = num de disc. x num de simulados)
    Set Suite Variable   ${QTDE_DISCIPLINA}     1
    Set Suite Variable   ${QTDE_SIMULADO}       1
    
    FOR    ${QTDE_RESPONDIDO}    IN RANGE    0    ${QTDE_EXECUCAO}
        IF    ${FLAG_LOOP} == 0
            ${OPCAO_PRIMEIRO_NOME_INTEIRO}  Set Variable   ${SIMULADOS.OPCAO_SIMULADO_1_1}${PRIMEIRO_NOME_SIMULADO}${SIMULADOS.OPCAO_SIMULADO_1_2}
            Click            ${OPCAO_PRIMEIRO_NOME_INTEIRO}    # Primeiro nome do simulado depois tem que escolher outra opção ainda
            Click            ${SIMULADOS.BTN_QUE_ABRE_ESCOLHA_DO_SIMULADO}  #//button[@class='c-kNqkUa']    #BTN_QUE_ABRE_ESCOLHA_DO_SIMULADO
            # ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}  Set Variable     ${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_1_1}${SEGUNDO_NOME_SIMULADO}"${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_1_2}  # modo antigo onde ocorre coincidencia 1ª semana
            ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}  Set Variable     ${SIMULADOS.OPCAO_SUB_NOME_PARTE_1_de_2}${SEGUNDO_NOME_SIMULADO}${SIMULADOS.OPCAO_SUB_NOME_PARTE_2_de_2}
            # Log   \n.... OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX:${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}   console=${LOG_CONSOLE_0}
            Click            ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}         # Nome da sub escolha do simulado 
            Click            ${SIMULADOS.BTN_CONFIRMAR}            # BTN com opção de confirmar Simulado 
            Escolher opções para Responder Simulados
            Responder Questões Simulados 
            Encerrar Respostas Simulados
            Exit For Loop If    ${QTDE_RESPONDIDO} >= 0       
        ELSE IF   ${FLAG_LOOP} == 1
            ${OPCAO_PRIMEIRO_NOME_INTEIRO}  Set Variable   ${SIMULADOS.OPCAO_SIMULADO_1_1}${PRIMEIRO_NOME_SIMULADO}${SIMULADOS.OPCAO_SIMULADO_1_2}
            Click            ${OPCAO_PRIMEIRO_NOME_INTEIRO}    # Primeiro nome do simulado depois tem que escolher outra opção ainda
            Click            ${SIMULADOS.BTN_QUE_ABRE_ESCOLHA_DO_SIMULADO}  #//button[@class='c-kNqkUa']    #BTN_QUE_ABRE_ESCOLHA_DO_SIMULADO
            Log   \n.... QTDE_RESPONDIDO:${QTDE_RESPONDIDO}   console=${LOG_CONSOLE_0}
            ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}  Set Variable     ${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_2_INDEX_1_2}${QTDE_SIMULADO}${SIMULADOS.OPCAO_ESCOLHA_SIMULADO_SUB_NOME_2_INDEX_2_2}
            Log   \n.... OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX:${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}   console=${LOG_CONSOLE_0}
            ${status}   ${erro}   Run Keyword And Ignore Error  Wait For Elements State   ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}  enabled   
            IF    '${status}' == 'FAIL' 
                Run Keyword If    '${status}' == 'FAIL'    Exit For Loop
            ELSE
                Click            ${OPCAO_ESCOLHA_SIMULADO_SUB_NOME_INTEIRO_INDEX}         # Nome da sub escolha do simulado 
                Click            ${SIMULADOS.BTN_CONFIRMAR}            # BTN com opção de confirmar Simulado 
                Escolher opções para Responder Simulados
                Responder Questões Simulados 
                Encerrar Respostas Simulados
                ${QTDE_SIMULADO}    Evaluate    ${QTDE_SIMULADO} + 1
                Acessar Simulados 
            END
        END
    END
    
   
    
Escolher opções para Responder Simulados
    # daqui em diante já escolheu o nome e sub-nome    
    # Click            ${SIMULADOS.OPCAO_TREINO}  # Modo Treino NÃO contabiliza no Ranking específico
    Click            ${SIMULADOS.OPCAO_PROVA}     # Modo prova contabiliza no Ranking específico
    Click            ${SIMULADOS.OPCAO_ESCOLHA_DE_TEMPO} 
    Click            ${SIMULADOS.OPCAO_LISTA_TEMPO_PRIMEIRA_OPCAO} 
    Click            ${SIMULADOS.BTN_INICIAR_PROVA}
    Click            ${SIMULADOS.BTN_POPUP_INICIAR}
    Click            ${ACESSAR_QUESTOES.BTN_MODO_EXIBICAO}
    Click            ${ACESSAR_QUESTOES.OPCAO_MODO_EXIBICAO_FOCO}
    Wait For Elements State    ${ACESSAR_QUESTOES.BTN_PROXIMO}    enabled  # //button[normalize-space()='Próximo']
    ${LBL_QTDE_TOTAL_QUESTOES_A_RESPONDER}    Browser.Get Text     ${SIMULADOS.LBL_QTDE_TOTAL_QUESTOES_A_RESOLVER}
    ${LBL_QTDE_TOTAL_QUESTOES_A_RESPONDER}    Funcao Remover Caracter    ${LBL_QTDE_TOTAL_QUESTOES_A_RESPONDER}    /
    ${LBL_QTDE_TOTAL_QUESTOES_A_RESPONDER}    Convert To Number    ${LBL_QTDE_TOTAL_QUESTOES_A_RESPONDER}
    Set Global Variable    ${LBL_QTDE_TOTAL_QUESTOES_A_RESPONDER}
    
    # Click    ${MENU_LATERAL_ESQUERDO.OPCAO_DASHBOARD}
    

Encerrar Respostas Simulados
    Click    ${SIMULADOS.BTN_ENCERRAR_PROVA}
    Wait For Elements State    ${SIMULADOS.LBL_NOTA_FINAL_SIMULADO}    enabled
    Click   ${SIMULADOS.LBL_ESTATISTICAS}
    Sleep    1
    Take Screenshot    ESTATISTICAS_FINAL_SIMULADO   fullPage=True

Responder Questões Simulados
    ${VALOR_OPCAO_RESPOSTA_A_SELECIONAR}    Set Variable    2    # Valor 1 para opção vdd e valor 2 para falso
    FOR    ${QTDE_QUE_RESPONDEU}    IN RANGE    1    ${LBL_QTDE_TOTAL_QUESTOES_A_RESPONDER} + 1 
        Wait For Load State    load 
        Sleep    0.5
        Wait For Elements State    ${ACESSAR_QUESTOES.LBL_VMQ}    enabled  #
        Wait For Elements State    ${ACESSAR_QUESTOES.BTN_PROXIMO}    enabled  
        ${NUMERO_DA_QUESTAO_NA_TELA}    Browser.Get Text  ${ACESSAR_QUESTOES.LBL_QTDE_DA_QUESTAO_NA_TELA}
        Log  \nNum LBL da questão na tela...:${NUMERO_DA_QUESTAO_NA_TELA}    console=${LOG_CONSOLE_1}
        Log  Essa é a execução de número....:${QTDE_QUE_RESPONDEU}           console=${LOG_CONSOLE_1}

        IF    ${NUMERO_DA_QUESTAO_NA_TELA} == ${QTDE_QUE_RESPONDEU}
            Log  Ok Num_da_questao_na_tela:${NUMERO_DA_QUESTAO_NA_TELA} igual Qtde_que_respondeu:${QTDE_QUE_RESPONDEU}   console=${LOG_CONSOLE_2}
        ELSE    
            FOR    ${counter}    IN RANGE   1    100  # era 400 mudei para 100
                IF    ${NUMERO_DA_QUESTAO_NA_TELA} == ${QTDE_QUE_RESPONDEU}
                    Log    Ok.. Num_da_questao_na_tela:${NUMERO_DA_QUESTAO_NA_TELA} igual Qtde_que_respondeu:${QTDE_QUE_RESPONDEU} counter:${counter}   console=${LOG_CONSOLE_2}
                    BREAK
                ELSE
                    Log    NOk Num_da_questao_na_tela:${NUMERO_DA_QUESTAO_NA_TELA} igual Qtde_que_respondeu:${QTDE_QUE_RESPONDEU} counter:${counter}   console=${LOG_CONSOLE_2}
                    Sleep    20
                    Click    ${ACESSAR_QUESTOES.BTN_PROXIMO}
                    ${NUMERO_DA_QUESTAO_NA_TELA}    Browser.Get Text    ${ACESSAR_QUESTOES.LBL_QTDE_DA_QUESTAO_NA_TELA}
                END              
            END
        END        
        
        ${QTDE_QUE_RESPONDEU}           Convert To Integer    ${QTDE_QUE_RESPONDEU}
        ${VALOR_OPCAO_BTN_RESPONDER}    Set Variable          ${QTDE_QUE_RESPONDEU}        
        Log    Qtde Respondidas:${QTDE_QUE_RESPONDEU}\n    console=${LOG_CONSOLE_0}        
        ${OPCAO_RESPOSTA_A_SELECIONAR_INTEIRO}  Set Variable    ${ACESSAR_QUESTOES.OPCAO_RESPOSTA_A_SELECIONAR_1}${VALOR_OPCAO_RESPOSTA_A_SELECIONAR}${ACESSAR_QUESTOES.OPCAO_RESPOSTA_A_SELECIONAR_2}
        ${BTN_RESPONDER_INTEIRO}                Set Variable    ${ACESSAR_QUESTOES.BTN_RESPONDER_1}${VALOR_OPCAO_BTN_RESPONDER}${ACESSAR_QUESTOES.BTN_RESPONDER_2}        
        Click    ${OPCAO_RESPOSTA_A_SELECIONAR_INTEIRO}    
        Wait For Load State    load 
        # Wait For Load State    networkidle
        Click    ${BTN_RESPONDER_INTEIRO}
        Click    ${ACESSAR_QUESTOES.BTN_PROXIMO}
        Obter data hora atual
        Wait For Load State    load 
        Sleep    0.5
        ${VALOR_OPCAO_RESPOSTA_A_SELECIONAR}    Evaluate    ${VALOR_OPCAO_RESPOSTA_A_SELECIONAR} + 2

        
        








        ####
        ## Retirar depois é só em DEV
        
        # Exit For Loop If    ${QTDE_QUE_RESPONDEU} >= 2
        







    END
    Log    QTDE_QUE_RESPONDEU: ${QTDE_QUE_RESPONDEU}    console=${LOG_CONSOLE_1}    
    ${QTDE_TOTAL_QUE_RESPONDEU}        Evaluate    ${QTDE_QUE_RESPONDEU} + ${QTDE_TOTAL_QUE_RESPONDEU}
    ${QTDE_TOTAL_RESPOSTA_CORRETAS}    Evaluate    ${RESPOSTA_CORRETAS} + ${QTDE_TOTAL_RESPOSTA_CORRETAS}
    ${QTDE_TOTAL_RESPOSTA_ERRADAS}     Evaluate    ${RESPOSTA_ERRADAS} + ${QTDE_TOTAL_RESPOSTA_ERRADAS}
    Set Global Variable    ${QTDE_TOTAL_QUE_RESPONDEU}
    Set Global Variable    ${QTDE_TOTAL_RESPOSTA_CORRETAS}
    Set Global Variable    ${QTDE_TOTAL_RESPOSTA_ERRADAS}

########################################################################################################
########################################################################################################

########################################################################################################

Funcao Remover Porcentagem
    [Arguments]    ${VALOR_COM_PORCENTAGEM}
    ${VALOR_SEM_PORCENTAGEM}    Remove String    ${VALOR_COM_PORCENTAGEM}    %
    RETURN    ${VALOR_SEM_PORCENTAGEM}
########################################################################################################
Funcao Remover Caracter
    [Arguments]    ${TEXTO_ORIGINAL}    ${CARACTERE}    
    ${TEXTO_TRATADO}    Remove String    ${TEXTO_ORIGINAL}    ${CARACTERE}
    RETURN    ${TEXTO_TRATADO}
########################################################################################################
pausar
    [Arguments]    ${msg_complementar}
    ${ID_PAUSAR}    Evaluate    ${ID_PAUSAR} + 1
    Log    \nIniciando pausar: ${ID_PAUSAR}      console=${LOG_CONSOLE_0}
    ${VALOR_DIGITADO_PAUSAR}    Get Value From User    Click OK para liberar e voltar o teste | ${msg_complementar}.
    Log    Finalizando pausar: ${ID_PAUSAR}\n    console=${LOG_CONSOLE_0}
    Set Global Variable   ${VALOR_DIGITADO_PAUSAR}    
    Set Global Variable   ${ID_PAUSAR}    
#######################################################################################################################################################
IDENTIFICA ID DO CASO DE TESTE
    ${ID_CASO_DE_TESTE}    Evaluate    ${ID_CASO_DE_TESTE} + 1
    Set Suite Variable    ${ID_CASO_DE_TESTE}    ${ID_CASO_DE_TESTE}
    RETURN    Caso-${ID_CASO_DE_TESTE}
#######################################################################################################################################################
Obter data hora atual
    ${DATA_HORA_MS}        Get Current Date    result_format=%Y-%m-%d_%H:%M:%S.%f
    ${DATA_HORA_ATUAL}     Get Current Date    result_format=%Y-%m-%d_%H:%M:%S
    ${DATA_HORA_ATUAL_2}   Convert Date    ${DATA_HORA_ATUAL}    result_format=%Y%m%d%H%M%S
    ${DATA_HORA_ATUAL_3}   Convert Date    ${DATA_HORA_ATUAL}    result_format=%Y-%m-%d_%H-%M-%S
    ${DATA_HORA_ATUAL_4}   Convert Date    ${DATA_HORA_MS}    result_format=%Y-%m-%d_%H-%M-%S.%f
    Set Global Variable    ${DATA_HORA_ATUAL}
    Set Global Variable    ${DATA_HORA_ATUAL_2}
    Set Global Variable    ${DATA_HORA_ATUAL_3}
    Set Global Variable    ${DATA_HORA_ATUAL_4}
    RETURN    ${DATA_HORA_ATUAL}
#######################################################################################################################################################
Funcao passar para minusculo
    [Arguments]    ${TEXTO_ORIGINAL}
    ${TEXTO_MINUSCULO}    Convert To Lowercase    ${TEXTO_ORIGINAL}
    RETURN    ${TEXTO_MINUSCULO}
#######################################################################################################################################################