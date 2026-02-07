<?php

namespace App\Services\AI;

use Illuminate\Support\Facades\{Http, Log};
use Illuminate\Support\Facades\Storage;

class DeepseekService
{
    /**
     * Encontra a melhor correspondência entre um comprovante e pagamentos pendentes
     *
     * @param array $paymentsContext Informações dos pagamentos pendentes
     * @param array $proofContext Informações extraídas do comprovante
     * @return array|null Resultado da análise ou null em caso de erro
     */
    public function findBestPaymentMatch(array $paymentsContext, array $proofContext)
    {
        try {
            Log::channel('IA')->info('Solicitando análise para correspondência de pagamento', [
                'payments_count' => count($paymentsContext),
                'proof_data'     => $proofContext,
                'line'           => __LINE__,
                'file'           => __FILE__,
            ]);

            if (empty($paymentsContext)) {
                return null;
            }

            // Preparar o prompt para análise
            $prompt = $this->prepareMatchingPrompt($paymentsContext, $proofContext);

            // Fazer a chamada à API DeepSeek
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . config('aura.IA.deepseek-apiKey', 'sk-5c641d6268224484802524de3ccf02f1'),
                'Content-Type'  => 'application/json',
            ])->post('https://api.deepseek.com/v1/chat/completions', [
                'model'    => 'deepseek-chat',
                'messages' => [
                    [
                        'role'    => 'system',
                        'content' => $this->loadMatchingPrompt(),
                    ],
                    [
                        'role'    => 'user',
                        'content' => $prompt,
                    ],
                ],
                'temperature' => 0.2,
                'max_tokens'  => 1000,
            ]);

            if ($response->successful()) {
                $result = $response->json();
                Log::channel('IA')->info('Resposta da API DeepSeek recebida', [
                    'response' => $result,
                    'line'     => __LINE__,
                    'file'     => __FILE__,
                ]);

                return $this->parseDeepSeekResponse($result, $paymentsContext);
            } else {
                Log::channel('IA')->error('Falha na chamada à API DeepSeek', [
                    'status'   => $response->status(),
                    'response' => $response->body(),
                    'line'     => __LINE__,
                    'file'     => __FILE__,
                ]);

                // Fallback: implementar lógica de correspondência local
                return $this->localMatchingLogic($paymentsContext, $proofContext);
            }
        } catch (\Exception $e) {
            Log::channel('IA')->error('Erro ao analisar correspondência de pagamento', [
                'error' => $e->getMessage(),
                'line'  => __LINE__,
                'file'  => __FILE__,
            ]);

            return null;
        }
    }

    /**
     * Prepara um prompt para análise de correspondência
     */
    private function prepareMatchingPrompt(array $paymentsContext, array $proofContext): string
    {
        $paymentsJson = json_encode($paymentsContext, JSON_PRETTY_PRINT);
        $proofJson    = json_encode($proofContext, JSON_PRETTY_PRINT);

        return <<<EOT
        Analise o comprovante de pagamento e encontre a melhor correspondência entre os pagamentos pendentes.
        
        PAGAMENTOS PENDENTES:
        $paymentsJson
        
        DADOS DO COMPROVANTE:
        $proofJson
        
        Retorne sua análise em formato JSON com os seguintes campos:
        - payment_id: ID do pagamento que melhor corresponde ao comprovante
        - confidence: valor entre 0 e 1 indicando o nível de confiança na correspondência
        - reasoning: explicação detalhada do motivo da correspondência
        
        Se não houver correspondência confiável, retorne null para payment_id.
        EOT;
    }

    /**
     * Analisa a resposta da API DeepSeek
     */
    private function parseDeepSeekResponse(array $apiResponse, array $paymentsContext): ?array
    {
        try {
            $content = $apiResponse['choices'][0]['message']['content'] ?? '';

            // Extrair o JSON da resposta
            preg_match('/```json(.*?)```/s', $content, $matches);
            $jsonContent = $matches[1] ?? $content;

            $result = json_decode($jsonContent, true);

            if (json_last_error() !== JSON_ERROR_NONE) {
                // Tentar extrair sem os delimitadores de código
                $result = json_decode($content, true);
            }

            if (json_last_error() !== JSON_ERROR_NONE) {
                // Tentar extrair qualquer bloco que pareça JSON
                preg_match('/\{.*\}/s', $content, $matches);

                if (!empty($matches[0])) {
                    $result = json_decode($matches[0], true);
                }
            }

            if (json_last_error() !== JSON_ERROR_NONE || empty($result)) {
                Log::channel('IA')->error('Falha ao extrair JSON da resposta', [
                    'content' => $content,
                    'line'    => __LINE__,
                    'file'    => __FILE__,
                ]);

                return null;
            }

            // Validar o resultado
            if (!isset($result['payment_id']) && !isset($result['confidence'])) {
                Log::channel('IA')->error('Resposta não contém os campos esperados', [
                    'result' => $result,
                    'line'   => __LINE__,
                    'file'   => __FILE__,
                ]);

                return null;
            }

            // Verificar se o payment_id existe nos pagamentos fornecidos
            if ($result['payment_id']) {
                $paymentExists = false;

                foreach ($paymentsContext as $payment) {
                    if ($payment['id'] == $result['payment_id']) {
                        $paymentExists = true;

                        break;
                    }
                }

                if (!$paymentExists) {
                    Log::channel('IA')->error('ID de pagamento retornado não existe nos pagamentos fornecidos', [
                        'payment_id'     => $result['payment_id'],
                        'payments_count' => count($paymentsContext),
                        'line'           => __LINE__,
                        'file'           => __FILE__,
                    ]);

                    return null;
                }
            }

            return $result;
        } catch (\Exception $e) {
            Log::channel('IA')->error('Erro ao processar resposta da API', [
                'error' => $e->getMessage(),
                'line'  => __LINE__,
                'file'  => __FILE__,
            ]);

            return null;
        }
    }

    /**
     * Lógica de correspondência local (fallback)
     */
    private function localMatchingLogic(array $paymentsContext, array $proofContext): ?array
    {
        Log::channel('IA')->info('Usando lógica de correspondência local', [
            'line' => __LINE__,
            'file' => __FILE__,
        ]);

        // Se não temos valor no comprovante, não podemos fazer correspondência
        if (empty($proofContext['amount'])) {
            return null;
        }

        $bestMatch = null;
        $bestScore = 0;
        $reasoning = '';

        foreach ($paymentsContext as $payment) {
            $score        = 0;
            $matchReasons = [];

            // Correspondência de valor (critério mais importante)
            if (abs($payment['value'] - $proofContext['amount']) < 0.01) {
                $score += 0.6;
                $matchReasons[] = "Valor exato: R$ " . number_format($payment['value'], 2, ',', '.');
            } else {
                // Diferença de valor muito grande, pular este pagamento
                continue;
            }

            // Correspondência de data
            if (!empty($proofContext['date']) && !empty($payment['date'])) {
                $proofDate   = strtotime($proofContext['date']);
                $paymentDate = strtotime($payment['date']);

                // Considerar correspondência se a diferença for de até 5 dias
                if (abs($proofDate - $paymentDate) <= 5 * 86400) {
                    $score += 0.2;
                    $matchReasons[] = "Data próxima";
                }
            }

            // Correspondência de paciente/pagador
            if (!empty($proofContext['payer']) && !empty($payment['patient_name'])) {
                $payerName   = strtolower($proofContext['payer']);
                $patientName = strtolower($payment['patient_name']);

                if (strpos($payerName, $patientName) !== false || strpos($patientName, $payerName) !== false) {
                    $score += 0.2;
                    $matchReasons[] = "Nome do pagador corresponde ao paciente";
                }
            }

            // Atualizar melhor correspondência se necessário
            if ($score > $bestScore) {
                $bestScore = $score;
                $bestMatch = $payment['id'];
                $reasoning = implode(", ", $matchReasons);
            }
        }

        // Retornar apenas se tivermos uma correspondência com confiança razoável
        if ($bestScore >= 0.6) {
            return [
                'payment_id' => $bestMatch,
                'confidence' => $bestScore,
                'reasoning'  => $reasoning,
            ];
        }

        return null;
    }

    private function loadMatchingPrompt(): string
    {
        Log::channel('IA')->info('Carregando prompt de correspondência de pagamento', [
            'prompt' => Storage::get('prompts/payment_proof_matching.txt'),
            'line'   => __LINE__,
            'file'   => __FILE__,
        ]);

        return Storage::get('prompts/payment_proof_matching.txt');
    }

}
