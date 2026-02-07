*** Settings ***
Resource           ./Codigo/Codigo.resource
Suite Setup        Run Keywords   Obter data hora atual        AND  Carregar Variáveis do ENV     
Test Teardown      Run Keyword If Test Failed    Take Screenshot    Screenshot-final-tela-de-erro   fullPage=True
Suite Teardown     Run Keywords   Limpar Arquivos Temporários  AND  Browser.Close Browser


*** Test Cases *** 
Validar Login
    [Tags]  Todos_testes   Login   Regressao
    Abrir o navegador
    Ir para o site
    Validar Login

Respondendo Questões pelo Acessar Questões
    [Tags]  Todos_testes  Responder_Questoes_Acessar_Questões  Regressao
    Abrir o navegador
    Ir para o site
    Tentar logar Usuario Senha Ok
    Registrar valores do Dashboard INICIO_FIM
    Conferir valores do Dashboard
    Escolher Questao para Responder  'Código de Ética da Magistratura Nacional'
    Responder Questoes
    Registrar valores do Dashboard INICIO_FIM
    Conferir valores do Dashboard


Fazer Download do Material de Cursos   # Ajustar os conteudos qdo em Producao
    [Tags]  Todos_testes  Download_Cursos  Regressao
    Abrir o navegador
    Ir para o site
    Tentar logar Usuario Senha Ok
    Acessar Cursos
    Fazer Download do Curso  'Projeto Carreiras Policiais'  '1ª Semana'  '1ª Semana - Dia 10 - Teste'

Respondendo Questões pelo Simulados Prova
    [Tags]  Todos_testes  Responder_Questoes_Simulados_Prova  Regressao
    Abrir o navegador
    Ir para o site
    Tentar logar Usuario Senha Ok
    Registrar valores do Dashboard INICIO_FIM
    Conferir valores do Dashboard
    # Responder Simulados   0   (Amostra) Projeto Decorando a Lei Seca - 1ª Semana   Código Civil - Arts. 1º - 103  # teste  USER GRATUITO
    # Responder Simulados   1   Simulados Gratuitos - OAB   Simulado OAB - 80 Questões   # teste  USER GRATUITO
    # Responder Simulados   0   Projeto Carreiras Jurídicas   1ª Semana   # 11ª Semana  # teste  # USER AUTO
    Responder Simulados   0   '(Amostra) Projeto Decorando a Lei Seca - 1ª Semana'   'Código Civil - Arts. 1º - 103'   # 11ª Semana  # teste  # USER AUTO

        # ::INSTRUÇÕES DE PREENCHIMENTO PARA TESTE::
        # Flag Loop, 0 Desativado = vai passar pelo Simulado e Sub Simulado de nomes especificado;
        # Flag Loop, 1 Ativado = vai passar por todos os Sub Simulados do Simulados passado = Ignora Sub Nomes especificado;
        # Nome do Simulado (Disciplina); 
        # Nome do Sub Simulado > Essa config fica obsoleta qdo a Flag Loop estiver ativada (= 1); 

  



Medir Tempo de carregamento Simulados
    [Tags]   Medir_Simulados
    Abrir o navegador
    Ir para o site
    Tentar logar Usuario Senha Ok
    Sleep    2
    Acessar Simulados
    Medir Todos Simulados por descoberta Pegando Tempo Network
    # Medir Todos Simulados por descoberta    # Só precisa definir em qual ambiente vai testar
    # Medir Simulado por Nome e Sub_Nome      Simulados para Cartórios    Simulado para o 12º Concurso para Cartórios (TJ-SP)
    # Medir tempo carregamento Acessar Questoes


Registrar Body Conteúdo dos Simulados
    [Tags]  Registrar_Body_Simulados
    Abrir o navegador
    Ir para o site
    Tentar logar Usuario Senha Ok
    Sleep    2
    Acessar Simulados
    Registrar Conteúdo dos Simulados pelo Network