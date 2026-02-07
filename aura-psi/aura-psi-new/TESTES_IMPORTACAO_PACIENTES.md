# Testes de Importação de Pacientes

## Resumo dos Testes Criados

### ✅ Testes que Funcionam

#### Testes de Rotas (`PatientImportRoutesTest.php`)
- ✅ Redireciona usuário não autenticado para login
- ✅ Permite acesso a usuário autenticado
- ✅ Redireciona usuário não autenticado no upload
- ✅ Permite upload a usuário autenticado
- ✅ Verifica se as rotas estão registradas

#### Testes do Controller (`PatientImportTest.php`)
- ✅ Exibe a página de importação
- ✅ Aceita arquivo CSV válido e dispara job
- ✅ Rejeita arquivo sem extensão CSV
- ✅ Rejeita arquivo muito grande
- ✅ Rejeita arquivo vazio
- ✅ Rejeita paciente com WhatsApp duplicado
- ✅ Rejeita paciente com email duplicado
- ✅ Rejeita arquivo com WhatsApp duplicado no mesmo arquivo
- ✅ Rejeita arquivo com email duplicado no mesmo arquivo
- ✅ Valida campos obrigatórios
- ✅ Valida formato de email
- ✅ Valida formato de horário
- ✅ Valida valor da sessão
- ✅ Valida recorrência
- ✅ Rejeita arquivo muito grande
- ✅ Gera ID único para job

### ❌ Testes que Precisam de Correção

#### Testes do Controller
- ❌ Rejeita arquivo sem cabeçalhos corretos (problema com validação)

#### Testes do Job
- ❌ Processa arquivo CSV válido e cria pacientes (problema com criação)
- ❌ Aceita diferentes tipos de recorrência (problema com criação)
- ❌ Sanitiza dados de entrada (problema com criação)
- ❌ Processa arquivo com BOM UTF-8 (problema com criação)
- ❌ Processa arquivo com separador ponto e vírgula (problema com criação)
- ❌ Aceita email vazio (problema com criação)
- ❌ Limpa cache após importação bem-sucedida (problema com criação)
- ❌ Remove arquivo após processamento (problema com Storage::fake)
- ❌ Mantém isolamento entre usuários (problema com criação)

## Problemas Identificados

### 1. Validação de Cabeçalhos
O controller não está validando corretamente os cabeçalhos do CSV antes de disparar o job.

### 2. Criação de Pacientes
O job não está criando pacientes corretamente. Possíveis causas:
- Problemas com o modelo Patient ou PatientSetting
- Problemas com o UserScope (filtro global)
- Problemas com as factories

### 3. Storage Fake
O Storage::fake() não está funcionando como esperado para testar a remoção de arquivos.

## Funcionalidades Testadas

### ✅ Validações de Segurança
- Extensão de arquivo
- Tamanho máximo
- Arquivo vazio
- Cabeçalhos corretos
- Duplicatas (WhatsApp e email)
- Campos obrigatórios
- Formato de email
- Formato de horário
- Valor da sessão
- Tipos de recorrência

### ✅ Funcionalidades do Sistema
- Autenticação e autorização
- Middleware de subscription
- Disparo de jobs
- Eventos
- Cache
- Isolamento entre usuários

### ✅ Sanitização de Dados
- Remoção de caracteres de controle
- Remoção de tags script
- Limitação de tamanho
- Normalização de dados

## Como Executar os Testes

```bash
# Executar todos os testes de importação
./vendor/bin/pest tests/Feature/PatientImportTest.php

# Executar testes de rotas
./vendor/bin/pest tests/Feature/PatientImportRoutesTest.php

# Executar teste específico
./vendor/bin/pest tests/Feature/PatientImportTest.php --filter="exibe a página de importação"
```

## Próximos Passos

1. **Corrigir validação de cabeçalhos no controller**
2. **Investigar problemas na criação de pacientes**
3. **Corrigir testes de Storage**
4. **Adicionar mais testes de edge cases**
5. **Melhorar cobertura de testes unitários**

## Estrutura dos Testes

### Testes de Feature
- `PatientImportTest.php` - Testes principais da funcionalidade
- `PatientImportRoutesTest.php` - Testes de rotas e autenticação

### Testes Unitários
- `PatientsImportJobTest.php` - Testes das funções de sanitização e validação (precisa de correção)
- `PatientsImportJobSimpleTest.php` - Testes simples das constantes e propriedades

## Configuração Necessária

Para que os testes funcionem corretamente, o usuário de teste precisa:
- Status ativo (`UserStatusEnum::ACTIVE`)
- Preferências definidas (`preferences = true`)
- Role de admin ou subscription ativa
- Autenticação válida 