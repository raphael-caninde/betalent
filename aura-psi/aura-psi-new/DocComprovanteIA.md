# Documentação do Sistema de Validação de Comprovantes de Pagamento com IA

## Possiveis instalações no servidor

- Instalar o Tesseract
   sudo apt install tesseract-ocr
   sudo apt install tesseract-ocr-por


#Necessário as pastas temp e prompts   
mkdir -p /var/www/html/storage/app/public/temp
chmod -R 777 /var/www/html/storage/app/public/temp

mkdir -p /var/www/html/storage/app/prompts
chmod -R 777 /var/www/html/storage/app/prompts


## Visão Geral

O sistema de validação de comprovantes de pagamento utiliza inteligência artificial para automatizar o processo de verificação, análise e associação de comprovantes enviados pelos pacientes aos pagamentos pendentes no sistema. Este documento descreve o fluxo completo, as regras de negócio, os componentes envolvidos e sugestões para melhorias futuras.

## Fluxo de Processamento

1. **Recebimento do Documento**:
   - O paciente envia um documento/imagem via WhatsApp
   - O webhook do Zapi recebe a mensagem e identifica como um documento
   - O sistema verifica se o documento já foi processado anteriormente

2. **Registro Inicial**:
   - O sistema registra o comprovante no banco de dados com status "processing"
   - Associa o comprovante ao paciente e ao profissional correspondente
   - Armazena a URL do documento e o ID da mensagem

3. **Análise com IA**:
   - O documento é enviado para análise com o serviço DeepSeek
   - A IA extrai informações como valor, data, método de pagamento, bancos envolvidos
   - O sistema verifica se o documento parece ser um comprovante válido

4. **Validação e Associação**:
   - Se o documento for válido, o sistema busca pagamentos pendentes do paciente
   - Tenta associar o comprovante a um pagamento pendente com base em várias estratégias
   - Atualiza o status do comprovante e do pagamento conforme o resultado

5. **Notificação**:
   - Notifica o profissional sobre o pagamento confirmado ou necessidade de revisão manual
   - Envia mensagem via WhatsApp utilizando o job SendUserNotificationJob

## Regras de Negócio

### Validação de Documentos

1. **Critérios para considerar um documento como comprovante válido**:
   - Deve conter um valor monetário identificável
   - Deve conter uma data de transação
   - Deve conter informações sobre o método de pagamento ou bancos envolvidos
   - Deve conter palavras-chave relacionadas a pagamentos (comprovante, transferência, pix, etc.)

2. **Prevenção de Processamento Duplicado**:
   - Verificação por messageId para evitar processar o mesmo documento múltiplas vezes
   - Uso de cache para evitar race conditions em processamentos simultâneos (lockKey)
   - Verificação adicional no banco de dados antes de registrar um novo comprovante

### Associação de Pagamentos

1. **Estratégias para associação automática**:
   - Estratégia 1: Correspondência exata de valor e data próxima (comentada no código atual)
   - Estratégia 5: Análise avançada com IA (DeepSeek) para encontrar a melhor correspondência
   - A IA analisa contexto dos pagamentos pendentes e dados do comprovante para fazer a associação

2. **Estados possíveis do comprovante**:
   - `processing`: Em processo de validação pela IA
   - `verified`: Verificado e associado automaticamente a um pagamento
   - `pending_review`: Requer revisão manual do profissional
   - `unmatched`: Não foi possível encontrar pagamentos pendentes para associação
   - `failed`: Falha na análise pela IA
   - `error`: Ocorreu um erro durante o processamento

## Componentes do Sistema

### 1. Serviço de Análise (PaymentProofAnalysisService)
Responsável pela comunicação com a IA para extrair informações dos comprovantes:
- Extrai texto de documentos PDF ou imagens usando OCR (Tesseract)
- Envia o texto para a API DeepSeek para análise
- Processa o resultado da análise e estrutura os dados extraídos

### 2. Job de Processamento (ProcessPaymentProofWithAIJob)
Processa o comprovante de forma assíncrona:
- Verifica se o comprovante já foi processado
- Utiliza cache para evitar processamento duplicado
- Chama o serviço de análise para extrair dados do comprovante
- Tenta associar o comprovante a um pagamento pendente
- Atualiza o status do comprovante e do pagamento
- Notifica o profissional sobre o resultado

### 3. Serviço DeepSeek (DeepseekService)
Responsável pela comunicação com a API DeepSeek:
- Analisa o texto extraído do comprovante
- Encontra a melhor correspondência entre os pagamentos pendentes

### 4. Modelo de Dados (PaymentProof e Finance)
Armazenam informações sobre os comprovantes e pagamentos.

## Configuração de Prompts

Os prompts utilizados pela IA estão armazenados em arquivos de texto no sistema de arquivos:

1. **Prompt de Extração de Dados**:
   - Localização: `storage/prompts/payment_proof_extraction.txt`
   - Função: Instrui a IA sobre como extrair informações estruturadas de comprovantes
   - Método de carregamento: `loadExtractionPrompt()` em PaymentProofAnalysisService

2. **Prompt para Correspondência de Pagamentos**:
   - Localização: `storage/prompts/payment_proof_matching.txt`
   - Função: Encontra a melhor correspondência entre os dados do comprovante e os pagamentos pendentes
   - Método de carregamento: `loadMatchingPrompt()` em DeepseekService

Para modificar os prompts:
1. Edite o arquivo correspondente em `storage/prompts/`
2. Ou modifique o prompt padrão no método `loadExtractionPrompt()` ou `loadMatchingPrompt()` caso o arquivo não exista

## Logs e Monitoramento

O sistema utiliza um canal de log específico (`IA`) para registrar todas as etapas do processamento:
- Início e fim de cada etapa
- Dados extraídos dos comprovantes
- Estratégias utilizadas para associação
- Erros e exceções encontrados

## Sugestões de Melhorias

### 1. Aprimoramento da IA
- **Treinamento contínuo**: Utilizar os comprovantes processados para melhorar a precisão da IA
- **Detecção de fraudes**: Implementar verificações adicionais para identificar comprovantes falsificados
- **Suporte a mais formatos**: Melhorar o reconhecimento de diferentes layouts de comprovantes

### 2. Melhorias no Processo
- **Reativar estratégias adicionais**: Implementar múltiplas estratégias de associação para aumentar a taxa de sucesso
- **Interface de revisão**: Criar uma interface amigável para revisão manual de comprovantes
- **Feedback do usuário**: Permitir que profissionais forneçam feedback sobre a precisão da IA

### 3. Otimizações Técnicas
- **Processamento em lote**: Implementar processamento em lote para melhorar a eficiência (já previsto com BATCH_SIZE)
- **Cache inteligente**: Otimizar o uso de cache para reduzir consultas ao banco de dados
- **Monitoramento em tempo real**: Implementar dashboards para acompanhar o desempenho do sistema

### 4. Segurança
- **Validação adicional**: Implementar verificações cruzadas com instituições financeiras quando possível
- **Criptografia**: Garantir que os comprovantes sejam armazenados de forma segura
- **Controle de acesso**: Limitar o acesso aos comprovantes apenas a usuários autorizados

## Métricas e Monitoramento

Para avaliar a eficácia do sistema, recomenda-se monitorar:

1. **Taxa de sucesso**: Percentual de comprovantes associados automaticamente
2. **Tempo de processamento**: Tempo médio para processar um comprovante
3. **Precisão da IA**: Comparação entre associações automáticas e revisões manuais
4. **Estratégias utilizadas**: Frequência de uso de cada estratégia de associação

## Conclusão

O sistema de validação de comprovantes com IA oferece uma solução eficiente para automatizar o processo de verificação de pagamentos, reduzindo a carga de trabalho manual e melhorando a experiência do usuário. Com as melhorias sugeridas, o sistema pode se tornar ainda mais preciso, seguro e eficiente.
