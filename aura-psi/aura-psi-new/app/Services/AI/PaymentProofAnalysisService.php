<?php

namespace App\Services\AI;

use Illuminate\Support\Facades\{Cache, Http, Log, Storage};
use Illuminate\Support\Str;
use Smalot\PdfParser\Parser;
use thiagoalessio\TesseractOCR\TesseractOCR;

class PaymentProofAnalysisService
{
    // Constantes para configuração de cache
    public const CACHE_PREFIX = 'payment_proof_analysis_';
    public const CACHE_TTL    = 86400; // 24 horas
    public const BATCH_SIZE   = 5; // Tamanho do lote para processamento

    /**
     * Analisa um comprovante de pagamento
     *
     * @param string $documentUrl URL do documento a ser analisado
     * @return array Resultado da análise
     */
    public function analyzePaymentProof($documentUrl, $patientName, $userName)
    {
        // Remove espaços e caracteres especiais do patientName
        $patientName = strtolower(preg_replace('/[^A-Za-z0-9\-]/', '', str_replace(' ', '-', $patientName)));
        $userName    = strtolower(preg_replace('/[^A-Za-z0-9\-]/', '', str_replace(' ', '-', $userName)));

        // Criar nome de arquivo temporário
        $tempFileName = 'payment_proof_' . time() . '_' . Str::random(8);

        // Verificar se já temos análise em cache
        $cacheKey = $this->getCacheKey($documentUrl);

        if (Cache::has($cacheKey)) {
            Log::channel('IA')->info('Usando resultado de análise em cache', [
                'document_url' => $documentUrl,
            ]);

            return Cache::get($cacheKey);
        }

        try {
            // Baixar o documento para análise local
            Log::channel('IA')->debug('Baixando documento para análise local');
            $tempPath = $this->downloadDocument($documentUrl, $tempFileName, $patientName, $userName);

            if (!$tempPath) {
                Log::channel('IA')->error('Falha ao baixar o documento', [
                    'document_url' => $documentUrl,
                    'patient_name' => $patientName,
                    'user_name'    => $userName,
                    'temp_path'    => $tempPath,
                ]);

                return [
                    'success' => false,
                    'error'   => 'Falha ao baixar o documento',
                ];
            }

            // Verificar se o arquivo temporário existe antes de tentar obter o tamanho
            if (!file_exists($tempPath)) {
                Log::channel('IA')->error('Arquivo temporário não encontrado', [
                    'temp_path'    => $tempPath,
                    'patient_name' => $patientName,
                    'user_name'    => $userName,
                ]);

                return [
                    'success' => false,
                    'error'   => 'Arquivo temporário não encontrado',
                ];
            }

            Log::channel('IA')->debug('Documento baixado com sucesso', [
                'temp_path'    => $tempPath,
                'file_size'    => filesize($tempPath),
                'patient_name' => $patientName,
                'user_name'    => $userName,
            ]);

            // Extrair texto do documento
            Log::channel('IA')->debug('Iniciando extração de texto do documento');
            $extractedText = $this->extractTextFromDocument($tempPath);

            if (empty($extractedText)) {
                Log::channel('IA')->error('Não foi possível extrair texto do documento', [
                    'temp_path'    => $tempPath,
                    'patient_name' => $patientName,
                    'user_name'    => $userName,
                ]);

                return [
                    'success' => false,
                    'error'   => 'Não foi possível extrair texto do documento',
                ];
            }

            Log::channel('IA')->debug('Texto extraído com sucesso', [
                'text_length'  => strlen($extractedText),
                'text_preview' => mb_substr($extractedText, 0, 200) . '...',
                'patient_name' => $patientName,
                'user_name'    => $userName,
            ]);

            // Analisar o texto extraído com DeepSeek
            Log::channel('IA')->debug('Iniciando análise do texto com DeepSeek');
            $analysisResult = $this->analyzeWithDeepSeek($extractedText);

            if (!$analysisResult) {
                Log::channel('IA')->warning('Análise com DeepSeek não retornou resultados');
            }

            // Processar o resultado da análise
            Log::channel('IA')->debug('Processando resultado da análise');
            $extractedData = $this->processAnalysisResult($analysisResult, $extractedText);

            Log::channel('IA')->debug('Arquivo temporário removido');

            $result = [
                'success'        => true,
                'data'           => $extractedData,
                'temp_path'      => $tempPath,
                'temp_file_name' => $tempFileName,
                'patient_name'   => $patientName,
                'user_name'      => $userName,
            ];

            // Armazenar resultado em cache
            Cache::put($cacheKey, $result, self::CACHE_TTL);

            // Registrar chave de cache para limpeza futura
            $this->registerCacheKey($cacheKey);

            return $result;
        } catch (\Exception $e) {
            Log::channel('IA')->error('Erro ao analisar comprovante de pagamento', [
                'document_url' => $documentUrl,
                'error'        => $e->getMessage(),
            ]);

            return [
                'success' => false,
                'error'   => 'Erro ao analisar comprovante: ' . $e->getMessage(),
            ];
        }
    }

    /**
     * Baixa um documento para análise local
     *
     * @param string $url URL do documento
     * @return string|null Caminho do arquivo temporário ou null em caso de erro
     */
    private function downloadDocument($url, $tempFileName, $patientName, $userName)
    {
        try {

            // Adicionar extensão apropriada
            $extension = pathinfo(parse_url($url, PHP_URL_PATH), PATHINFO_EXTENSION);

            if ($extension) {
                $tempFileName .= '.' . $extension;
            }

            // Criar diretório temporário se não existir
            if (!Storage::exists('temp')) {
                Storage::makeDirectory('temp');
            }

            // Baixar o arquivo usando o Http do Laravel
            $response = Http::timeout(30)->get($url);

            if (!$response->successful()) {
                Log::channel('IA')->error('Falha ao baixar documento', [
                    'url'         => $url,
                    'status_code' => $response->status(),
                ]);

                return null;
            }

            // Salvar o conteúdo no arquivo temporário usando o Storage do Laravel
            $tempFilePath = "temp/{$userName}/{$patientName}/{$tempFileName}";
            Storage::put($tempFilePath, $response->body());
            $tempPath = storage_path("app/{$tempFilePath}");

            return $tempPath;
        } catch (\Exception $e) {
            Log::channel('IA')->error('Erro ao baixar documento', [
                'url'   => $url,
                'error' => $e->getMessage(),
            ]);

            return null;
        }
    }

    /**
     * Extrai texto de um documento
     *
     * @param string $filePath Caminho do arquivo
     * @return string Texto extraído
     */
    private function extractTextFromDocument($filePath)
    {
        $extension = pathinfo($filePath, PATHINFO_EXTENSION);
        $extension = strtolower($extension);

        try {
            switch ($extension) {
                case 'pdf':
                    return $this->extractTextFromPdf($filePath);
                case 'jpg':
                case 'jpeg':
                case 'png':
                    return $this->extractTextFromImage($filePath);
                default:
                    Log::channel('IA')->warning('Formato de arquivo não suportado para extração de texto', [
                        'file_path' => $filePath,
                        'extension' => $extension,
                        'line'      => __LINE__,
                        'file'      => __FILE__,
                    ]);

                    return '';
            }
        } catch (\Exception $e) {
            Log::channel('IA')->error('Erro ao extrair texto do documento', [
                'file_path' => $filePath,
                'error'     => $e->getMessage(),
            ]);

            return '';
        }
    }

    /**
     * Extrai texto de um arquivo PDF
     *
     * @param string $filePath Caminho do arquivo PDF
     * @return string Texto extraído
     */
    private function extractTextFromPdf($filePath)
    {
        try {
            $parser = new Parser();
            $pdf    = $parser->parseFile($filePath);
            $text   = $pdf->getText();

            // Se o texto extraído for muito curto, pode ser um PDF escaneado
            if (strlen($text) < 100) {
                Log::channel('IA')->info('PDF com pouco texto, tentando OCR', [
                    'file_path'   => $filePath,
                    'text_length' => strlen($text),
                ]);

                // Converter PDF para imagem e usar OCR
                $imagePath = $this->convertPdfToImage($filePath);

                if ($imagePath) {
                    $ocrText = $this->extractTextFromImage($imagePath);
                    @unlink($imagePath); // Limpar imagem temporária

                    if (strlen($ocrText) > strlen($text)) {
                        return $ocrText;
                    }
                }
            }

            return $text;
        } catch (\Exception $e) {
            Log::channel('IA')->error('Erro ao extrair texto do PDF', [
                'file_path' => $filePath,
                'error'     => $e->getMessage(),
            ]);

            return '';
        }
    }

    /**
     * Converte um PDF para imagem
     *
     * @param string $pdfPath Caminho do arquivo PDF
     * @return string|null Caminho da imagem gerada ou null em caso de erro
     */
    private function convertPdfToImage($pdfPath)
    {
        try {
            $imagePath = tempnam(sys_get_temp_dir(), 'pdf_img_') . '.png';

            // Usar Imagick ou outra biblioteca para converter
            $command = "convert -density 300 '{$pdfPath}[0]' -quality 100 '{$imagePath}'";
            exec($command, $output, $returnCode);

            if ($returnCode !== 0) {
                Log::channel('IA')->error('Falha ao converter PDF para imagem', [
                    'pdf_path'    => $pdfPath,
                    'return_code' => $returnCode,
                    'output'      => $output,
                ]);

                return null;
            }

            return $imagePath;
        } catch (\Exception $e) {
            Log::channel('IA')->error('Erro ao converter PDF para imagem', [
                'pdf_path' => $pdfPath,
                'error'    => $e->getMessage(),
            ]);

            return null;
        }
    }

    /**
     * Extrai texto de uma imagem usando OCR
     *
     * @param string $imagePath Caminho da imagem
     * @return string Texto extraído
     */
    private function extractTextFromImage($imagePath)
    {
        try {
            $tesseract = new TesseractOCR($imagePath);
            $tesseract->lang('por'); /**@phpstan-ignore-line */
            $text = $tesseract->run();

            Log::channel('IA')->debug('Texto extraído da imagem com OCR', [
                'image_path'  => $imagePath,
                'text_length' => strlen($text),
            ]);

            return $text;
        } catch (\Exception $e) {
            Log::channel('IA')->error('Erro ao extrair texto da imagem com OCR', [
                'image_path' => $imagePath,
                'error'      => $e->getMessage(),
            ]);

            return '';
        }
    }

    /**
     * Analisa o texto extraído usando a API DeepSeek
     *
     * @param string $text Texto a ser analisado
     * @return string|null Resultado da análise ou null em caso de erro
     */
    private function analyzeWithDeepSeek($text)
    {
        Log::channel('IA')->debug('Iniciando análise com DeepSeek');

        try {
            // Limitar o tamanho do texto para evitar exceder limites da API
            $truncatedText = mb_substr($text, 0, 15000);

            if (strlen($text) > 15000) {
                Log::channel('IA')->warning('Texto truncado para análise com DeepSeek', [
                    'original_length'  => strlen($text),
                    'truncated_length' => strlen($truncatedText),
                ]);
            }

            // Usar API key do .env ou configuração
            $apiKey = config('aura.IA.deepseek-apiKey', 'sk-5c641d6268224484802524de3ccf02f1');

            // Carregar prompt do arquivo
            $systemPrompt = $this->loadExtractionPrompt();

            Log::channel('IA')->debug('Enviando requisição para DeepSeek API');

            $startTime = microtime(true);
            $response  = Http::timeout(60)->withHeaders([
                'Authorization' => "Bearer $apiKey",
                'Content-Type'  => 'application/json',
            ])->post('https://api.deepseek.com/v1/chat/completions', [
                'model'    => 'deepseek-chat',
                'messages' => [
                    [
                        'role'    => 'system',
                        'content' => $systemPrompt,
                    ],
                    [
                        'role'    => 'user',
                        'content' => $truncatedText,
                    ],
                ],
                'temperature' => 0.2,
                'max_tokens'  => 1000,
            ]);
            $endTime = microtime(true);

            Log::channel('IA')->debug('Resposta recebida da DeepSeek API', [
                'execution_time' => round($endTime - $startTime, 2) . 's',
                'status_code'    => $response->status(),
            ]);

            if (!$response->successful()) {
                Log::channel('IA')->error('Falha na API DeepSeek', [
                    'status_code' => $response->status(),
                    'response'    => $response->body(),
                ]);

                throw new \Exception('Falha na API DeepSeek: ' . $response->body());
            }

            $result = $response->json()['choices'][0]['message']['content'] ?? null;

            Log::channel('IA')->info('Resposta da DeepSeek', [
                'response' => $result,
            ]);

            return $result;
        } catch (\Exception $e) {
            Log::channel('IA')->error('Erro ao analisar com DeepSeek', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return null;
        }
    }

    /**
     * Carrega o prompt de extração de dados
     *
     * @return string Prompt para extração de dados
     */
    private function loadExtractionPrompt(): string
    {
        $promptPath = Storage::path('prompts/payment_proof_extraction.txt');

        if (file_exists($promptPath)) {
            Log::channel('IA')->debug('Prompt de extração de dados encontrado', [
                'prompt_path' => $promptPath,
            ]);

            return file_get_contents($promptPath);
        } else {
            Log::channel('IA')->error('Prompt de extração de dados não encontrado', [
                'prompt_path' => $promptPath,
            ]);

            // Fallback para prompt padrão caso o arquivo não exista
            return "Você é um assistente especializado em extrair informações de comprovantes de pagamento brasileiros. Analise cuidadosamente o texto fornecido e extraia dados estruturados em formato JSON com os seguintes campos:\n\n- amount: valor numérico da transação (apenas números, sem símbolos)\n- total: valor total numérico (apenas números, sem símbolos)\n- date: data do comprovante no formato ISO (YYYY-MM-DD)\n- transaction_date: data da transação no formato ISO (YYYY-MM-DD)\n- payer: nome completo de quem realizou o pagamento\n- payee: nome completo de quem recebeu o pagamento\n- payment_method: método de pagamento (PIX, TED, DOC, boleto, etc.)\n- bank_info: informações bancárias (banco de origem e/ou destino)\n- additional_info: quaisquer informações adicionais relevantes";
        }
    }

    /**
     * Processa o resultado da análise
     *
     * @param string|null $analysisResult Resultado da análise
     * @param string $rawText Texto bruto extraído do documento
     * @return array Dados estruturados extraídos
     */
    private function processAnalysisResult($analysisResult, $rawText)
    {
        $data = [
            'amount'           => null,
            'date'             => null,
            'transaction_date' => null,
            'payer'            => null,
            'payee'            => null,
            'payment_method'   => null,
            'bank_info'        => null,
            'additional_info'  => null,
            'raw_text'         => $rawText,
        ];

        if (!empty($analysisResult)) {
            try {
                // Tentar extrair JSON da resposta
                $jsonData = null;

                // Verificar se a resposta já é um JSON válido
                $decoded = json_decode($analysisResult, true);

                if (json_last_error() === JSON_ERROR_NONE) {
                    $jsonData = $decoded;
                } else {
                    // Tentar extrair JSON de dentro do texto
                    preg_match('/```json(.*?)```/s', $analysisResult, $matches);

                    if (!empty($matches[1])) {
                        $jsonData = json_decode($matches[1], true);
                    } else {
                        // Tentar extrair qualquer bloco que pareça JSON
                        preg_match('/\{.*\}/s', $analysisResult, $matches);

                        if (!empty($matches[0])) {
                            $jsonData = json_decode($matches[0], true);
                        }
                    }
                }

                if ($jsonData) {
                    Log::channel('IA')->debug('JSON extraído da resposta da IA', [
                        'json_data' => $jsonData,
                    ]);

                    // Mapear campos do JSON para o formato esperado
                    $data['amount']           = $this->cleanData('amount', $jsonData['amount'] ?? null);
                    $data['date']             = $this->cleanData('date', $jsonData['date'] ?? null);
                    $data['transaction_date'] = $jsonData['transaction_date'] ?? null;
                    $data['payer']            = $jsonData['payer'] ?? null;
                    $data['payee']            = $jsonData['payee'] ?? null;
                    $data['payment_method']   = $jsonData['payment_method'] ?? null;
                    $data['bank_info']        = $jsonData['bank_info'] ?? null;
                    $data['additional_info']  = $jsonData['additional_info'] ?? null;

                    // Verificar campos alternativos se os principais estiverem vazios
                    if (empty($data['amount']) && isset($jsonData['total'])) {
                        $data['amount'] = $this->cleanData('amount', $jsonData['total']);
                    }

                    if (empty($data['payer'])) {
                        $alternatives = ['quem_pagou', 'dados_do_pagador', 'origem', 'de', 'remetente'];

                        foreach ($alternatives as $alt) {
                            if (!empty($jsonData[$alt])) {
                                $data['payer'] = $jsonData[$alt];

                                break;
                            }
                        }
                    }

                    if (empty($data['payee'])) {
                        $alternatives = ['beneficiario', 'quem_recebeu', 'destinatario', 'para', 'pago_para', 'dados_do_recebedor', 'favorecido'];

                        foreach ($alternatives as $alt) {
                            if (!empty($jsonData[$alt])) {
                                $data['payee'] = $jsonData[$alt];

                                break;
                            }
                        }
                    }

                    // Formatar datas
                    if (!empty($data['date']) && !$this->validateDate($data['date'])) {
                        $data['date'] = $this->formatDate($data['date']);
                    }

                    if (!empty($data['transaction_date']) && !$this->validateDate($data['transaction_date'])) {
                        $data['transaction_date'] = $this->formatDate($data['transaction_date']);
                    }
                }
            } catch (\Exception $e) {
                Log::channel('IA')->error('Erro ao processar JSON da resposta da IA', [
                    'error'    => $e->getMessage(),
                    'response' => $analysisResult,
                ]);
            }
        }

        // Se não conseguimos extrair dados via IA, tentar extração por regex
        if (empty($data['amount']) && empty($data['date'])) {
            $extractedInfo = $this->extractPaymentInfo($rawText);

            // Preencher campos vazios com dados extraídos por regex
            foreach ($extractedInfo as $key => $value) {
                if (empty($data[$key]) && !empty($value)) {
                    $data[$key] = $value;
                }
            }
        }

        return $data;
    }

    /**
     * Limpa e formata dados extraídos
     *
     * @param string $type Tipo de dado
     * @param mixed $value Valor a ser limpo
     * @return mixed Valor limpo e formatado
     */
    private function cleanData($type, $value)
    {
        if (empty($value)) {
            return null;
        }

        switch ($type) {
            case 'amount':
                // Remover símbolos de moeda e formatar como número
                $value = preg_replace('/[^\d.,]/', '', $value);
                $value = str_replace(',', '.', $value);
                // Remover pontos de milhar
                $value = preg_replace('/(\d)\.(\d{3})\./', '$1$2.', $value);
                $value = preg_replace('/(\d)\.(\d{3})$/', '$1$2', $value);

                return (float) $value;

            case 'date':
                return $this->formatDate($value);

            default:
                return $value;
        }
    }

    /**
     * Formata uma data para o formato ISO (YYYY-MM-DD)
     *
     * @param string $date Data em formato variado
     * @return string|null Data formatada ou null se inválida
     */
    private function formatDate($date)
    {
        if (empty($date)) {
            return null;
        }

        // Remover horas se presentes
        if (strpos($date, ' ') !== false) {
            $date = explode(' ', $date)[0];
        }

        // Já está no formato ISO?
        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
            return $date;
        }

        // Formato DD/MM/YYYY ou DD-MM-YYYY ou DD.MM.YYYY
        if (preg_match('/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/', $date, $matches)) {
            $day   = str_pad($matches[1], 2, '0', STR_PAD_LEFT);
            $month = str_pad($matches[2], 2, '0', STR_PAD_LEFT);
            $year  = $matches[3];

            return "$year-$month-$day";
        }

        // Formato MM/DD/YYYY (menos comum no Brasil, mas possível)
        if (preg_match('/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/', $date, $matches)) {
            $month = str_pad($matches[1], 2, '0', STR_PAD_LEFT);
            $day   = str_pad($matches[2], 2, '0', STR_PAD_LEFT);
            $year  = $matches[3];

            // Validar mês e dia
            if ((int) $month <= 12 && (int) $day <= 31) {
                return "$year-$month-$day";
            }
        }

        return null;
    }

    /**
     * Valida se uma string está no formato de data ISO (YYYY-MM-DD)
     *
     * @param string $date Data a ser validada
     * @return bool Verdadeiro se for uma data ISO válida
     */
    private function validateDate($date)
    {
        if (empty($date)) {
            return false;
        }

        return preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) === 1;
    }

    /**
     * Extrai informações de pagamento usando expressões regulares
     *
     * @param string $text Texto do comprovante
     * @return array Informações extraídas
     */
    private function extractPaymentInfo($text)
    {
        // Padrões melhorados para captura de dados
        $patterns = [
            'amount'           => '/\b(R\$\s*|USD\s*)([\d.,]+)\b/u',
            'date'             => '/\b(\d{2}[\/\-.]\d{2}[\/\-.]\d{4})\b/u',
            'transaction_date' => '/(?:Data\s+(?:da)?\s*Transação|Data\s+(?:do)?\s*Pagamento):?\s*(\d{2}[\/\-.]\d{2}[\/\-.]\d{4})/ui',
            'payer'            => '/(?:Pagador|Remetente|De|Origem):?\s*([^\n]+)/ui',
            'payee'            => '/(?:Beneficiário|Destinatário|Para|Favorecido):?\s*([^\n]+)/ui',
            'payment_method'   => '/(?:Método|Forma|Tipo)\s+(?:de)?\s*(?:Pagamento|Transação):?\s*([^\n]+)/ui',
            'bank_info'        => '/(?:Banco\s+(?:de)?\s*(?:Origem|Destino)|Instituição):?\s*([^\n]+)/ui',
        ];

        $data = [
            'amount'           => null,
            'date'             => null,
            'transaction_date' => null,
            'payer'            => null,
            'payee'            => null,
            'payment_method'   => null,
            'bank_info'        => null,
            'additional_info'  => null,
            'raw_text'         => $text,
        ];

        foreach ($patterns as $key => $pattern) {
            preg_match($pattern, $text, $matches);

            if (!empty($matches[1])) {
                $data[$key] = $this->cleanData($key, $matches[1]);
            }
        }

        // Validação adicional
        if ($data['date'] && !$this->validateDate($data['date'])) {
            $data['date'] = $this->formatDate($data['date']);
        }

        if ($data['transaction_date'] && !$this->validateDate($data['transaction_date'])) {
            $data['transaction_date'] = $this->formatDate($data['transaction_date']);
        }

        Log::channel('IA')->debug('Dados extraídos por regex', $data);

        return $data;
    }

    /**
     * Gera uma chave de cache para um documento
     *
     * @param string $documentUrl URL do documento
     * @return string Chave de cache
     */
    private function getCacheKey($documentUrl)
    {
        return self::CACHE_PREFIX . md5($documentUrl);
    }

    /**
     * Registra uma chave de cache para limpeza futura
     *
     * @param string $key Chave de cache
     */
    private function registerCacheKey($key)
    {
        $keys   = Cache::get('payment_proof_analysis_keys', []);
        $keys[] = [
            'key'       => $key,
            'timestamp' => time(),
        ];
        Cache::put('payment_proof_analysis_keys', $keys, self::CACHE_TTL);
    }

    /**
     * Limpa o cache de análises antigas
     */
    public function clearOldCache()
    {
        $keys    = Cache::get('payment_proof_analysis_keys', []);
        $now     = time();
        $cleared = 0;

        foreach ($keys as $index => $item) {
            if ($now - $item['timestamp'] > self::CACHE_TTL) {
                Cache::forget($item['key']);
                unset($keys[$index]);
                $cleared++;
            }
        }

        $keys = array_values($keys); // Reindexar array
        Cache::put('payment_proof_analysis_keys', $keys, self::CACHE_TTL);

        Log::channel('IA')->info('Cache antigo limpo', [
            'cleared_items'   => $cleared,
            'remaining_items' => count($keys),
        ]);

        return $cleared;
    }

    /**
     * Baixa um lote de documentos
     *
     * @param array $urls URLs dos documentos
     * @return array Mapeamento de URL para caminho local
     */
    private function downloadBatch(array $urls, $tempFileName, $patientName, $userName)
    {
        $results = [];

        foreach ($urls as $url) {
            $results[$url] = $this->downloadDocument($url, $tempFileName, $patientName, $userName);
        }

        return $results;
    }

    /**
     * Pré-processa documentos em segundo plano
     *
     * @param array $documentUrls URLs de documentos para pré-processar
     */
    public function preProcessDocuments(array $documentUrls, $tempFileName, $patientName, $userName)
    {
        Log::channel('IA')->info('Iniciando pré-processamento de documentos', [
            'count' => count($documentUrls),
        ]);

        // Processar em lotes para não sobrecarregar o sistema
        $batches = array_chunk($documentUrls, self::BATCH_SIZE);

        foreach ($batches as $batch) {
            // Baixar documentos
            $tempPaths = $this->downloadBatch($batch, $tempFileName, $patientName, $userName);

            // Extrair texto em paralelo
            foreach ($tempPaths as $url => $path) {
                if ($path) {
                    $this->extractTextFromDocument($path);
                }
            }
        }

        Log::channel('IA')->info('Pré-processamento concluído');
    }
}
