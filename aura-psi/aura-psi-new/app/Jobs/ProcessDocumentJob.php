<?php

namespace App\Jobs;

use App\Enums\Tools\Finance\ToolFinanceStatusEnum;
use App\Enums\WhatsApp\WhatsAppButtonReplyEnum;
use App\Models\{Finance, PaymentProof};
use App\Models\Patients\Patient;
use App\Models\Package;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Services\AI\PaymentProofAnalysisService;
use App\Traits\CacheableTrait;
use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\{InteractsWithQueue, SerializesModels};
use Illuminate\Support\Facades\{Cache, Log, URL};

class ProcessDocumentJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;
    use CacheableTrait;

    // Número máximo de tentativas
    public $tries = 3;

    // Tempo de espera entre tentativas (em segundos)
    public $backoff = [30, 60, 120];

    // Timeout do job em segundos
    public $timeout = 180;

    protected $documentUrl;

    protected $patientId;

    protected $messageId;

    protected $receivedMessage;

    /**
     * Create a new job instance.
     *
     * @return void
     */
    public function __construct($documentUrl, $patientId, $messageId, $receivedMessage)
    {
        $this->documentUrl     = $documentUrl;
        $this->patientId       = $patientId;
        $this->messageId       = $messageId;
        $this->receivedMessage = $receivedMessage;
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle()
    {
        try {
            $patient = Patient::findOrFail($this->patientId);
            $user    = $patient->user;

            // Analisar o documento
            $result = $this->analyzeDocument($this->documentUrl, $patient->name, $user->name);

            if ($result['success']) {

                //extrair os dados do documento
                $extractedData = $result['data'];

                // Verificar se o documento parece ser um comprovante de pagamento
                if ($this->isValidPaymentProof($extractedData, $extractedData['raw_text'])) {

                    // Notificar o paciente sobre o recebimento
                    $this->notifyPatientAboutReceivedProof($patient);

                    // Envia mensagem para o profissional avisando que tem um comprovante pendente
                    $this->notifyProfessionalAboutPendingPayment($patient, $user->finance_auto_approve_payments);

                    $mimeType = $this->getDocumentMimeType($this->receivedMessage);
                    $dateNow  = Carbon::now()->format('d/m/Y');
                    $fileName = "Comprovante de Pagamento - {$patient->name} - Enviado em {$dateNow}";

                    //envia o documento para o profissional
                    $this->sendDocumentToProfessional($patient, $this->documentUrl, $fileName, $mimeType);

                    if ($user->finance_auto_approve_payments) {

                        // Notificar o profissional sobre o processamento do comprovante
                        $this->notifyProfessionalAboutProcessingPaymentProof($patient);

                        // Criar registro de comprovante
                        $paymentProof = $this->createPaymentProofRecord($patient, $this->documentUrl, $extractedData, $this->messageId);

                        Log::channel('IA')->info('Comprovante enviado para processamento', [
                            'payment_proof_id' => $paymentProof->id,
                            'line'             => __LINE__,
                            'file'             => __FILE__,
                        ]);

                        // Processar o comprovante em background
                        ProcessPaymentProofWithAIJob::dispatch($paymentProof->id);

                        //envia o arquivo para cloud storage
                        UploadToCloudStorageJob::dispatch(
                            $result['temp_path'],
                            $result['temp_file_name'],
                            $result['patient_name'],
                            $result['user_name'],
                            $paymentProof->id
                        );
                    }
                } else {
                    // Documento não é um comprovante de pagamento válido
                    Log::channel('IA')->info('Documento não parece ser um comprovante de pagamento', [
                        'patient_id'     => $patient->id,
                        'extracted_data' => $extractedData,
                        'line'           => __LINE__,
                        'file'           => __FILE__,
                    ]);

                    // Notificar o paciente
                    $this->notifyPatientAboutInvalidDocument($patient);
                }
            } else {
                // Falha na análise do documento
                Log::channel('IA')->error('Falha ao analisar documento', [
                    'error' => $result['error'] ?? 'Erro desconhecido',
                    'line'  => __LINE__,
                    'file'  => __FILE__,
                ]);

                // Notificar o paciente
                $this->notifyPatientAboutError($patient);
            }
        } catch (\Exception $e) {
            Log::channel('IA')->error('Erro ao processar documento', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'line'  => __LINE__,
                'file'  => __FILE__,
            ]);

            // Tentar notificar o paciente sobre o erro
            try {
                $patient = Patient::find($this->patientId);

                if ($patient) {
                    $this->notifyPatientAboutError($patient);
                }
            } catch (\Exception $notifyException) {
                Log::channel('IA')->error('Erro ao notificar paciente sobre falha', [
                    'error' => $notifyException->getMessage(),
                    'line'  => __LINE__,
                    'file'  => __FILE__,
                ]);
            }
        }
    }

    /**
     * Analisa o documento usando o serviço de análise
     */
    private function analyzeDocument($documentUrl, $patientName, $userName)
    {
        $analysisService = new PaymentProofAnalysisService();

        return $analysisService->analyzePaymentProof($documentUrl, $patientName, $userName);
    }

    /**
     * Obtém o tipo de mídia do documento
     */
    private function getDocumentMimeType($received_message)
    {
        if (isset($received_message['document'])) {
            return $received_message['document']['mimeType'] ?? null;
        }

        if (isset($received_message['image'])) {
            return $received_message['image']['mimeType'] ?? null;
        }

        return null;
    }

    /**
     * Verifica se o texto extraído parece ser um comprovante de pagamento válido
     */
    private function isValidPaymentProof($extractedData, $rawText)
    {
        Log::channel('IA')->debug('Verificando se o documento é um comprovante de pagamento válido', [
            'extracted_data' => $extractedData,
            'text_length'    => strlen($rawText),
            'line'           => __LINE__,
            'file'           => __FILE__,
        ]);

        // Verificar se temos valor
        $hasAmount = !empty($extractedData['amount']) || $extractedData['total'];

        // Verificar se temos data
        $hasDate = !empty($extractedData['date']) || !empty($extractedData['transaction_date']);

        // Verificar se temos informações de pagamento
        $hasPaymentInfo = !empty($extractedData['payer']) ||
                          !empty($extractedData['payee']) ||
                          !empty($extractedData['payment_method']) ||
                          !empty($extractedData['bank_info']);

        // Verificar se o texto contém palavras-chave relacionadas a pagamentos
        $containsKeywords = false;
        $rawText          = mb_strtolower($rawText);

        $paymentKeywords = [
            'comprovante', 'pagamento', 'transferência', 'pix', 'ted', 'doc',
            'recibo', 'transação', 'depósito', 'boleto', 'fatura', 'transação', 'quem pagou',
            'quem recebeu', 'beneficiário', 'pagador', 'pagou para', 'recebido de', 'banco de origem',
            'banco de destino', 'agência', 'conta', 'chave pix', 'código de barras', 'código pix',
            'código de transferência', 'código de depósito', 'código de boleto', 'código de fatura',
        ];

        // Verificar cada palavra-chave e registrar quais foram encontradas
        $foundKeywords = [];

        foreach ($paymentKeywords as $keyword) {
            if (mb_strpos($rawText, $keyword) !== false) {
                $containsKeywords = true;
                $foundKeywords[]  = $keyword;
            }
        }

        $isValid = $hasAmount && ($hasDate || $hasPaymentInfo) && $containsKeywords;

        Log::channel('IA')->info('Resultado da verificação de comprovante', [
            'is_valid'          => $isValid,
            'has_amount'        => $hasAmount,
            'amount'            => $extractedData['amount'] ?? null,
            'has_date'          => $hasDate,
            'date'              => $extractedData['date'] ?? null,
            'transaction_date'  => $extractedData['transaction_date'] ?? null,
            'has_payment_info'  => $hasPaymentInfo,
            'payer'             => $extractedData['payer'] ?? null,
            'payee'             => $extractedData['payee'] ?? null,
            'payment_method'    => $extractedData['payment_method'] ?? null,
            'bank_info'         => $extractedData['bank_info'] ?? null,
            'contains_keywords' => $containsKeywords,
            'found_keywords'    => $foundKeywords,
            'line'              => __LINE__,
            'file'              => __FILE__,
        ]);

        return $isValid;
    }

    /**
     * Cria um registro de comprovante de pagamento
     */
    private function createPaymentProofRecord($patient, $documentUrl, $extractedData, $messageId)
    {
        // Usar cache para evitar consultas repetidas ao banco de dados
        $cacheKey = $this->getCacheKeyPendingPaymentsPatientProcessPaymentProof($patient->id);

        $financePayments = $this->rememberCache($cacheKey, null, function () use ($patient) {
            return AuraCalendarEvent::where('patient_id', $patient->id)
                ->where('status', ToolFinanceStatusEnum::PENDING->value)
                ->pluck('id');
        });

        Log::channel('IA')->info('Finance payments', [
            'finance_payments' => $financePayments,
            'line'             => __LINE__,
            'file'             => __FILE__,
        ]);

        $cacheKeyPackages = $this->getCacheKeyPendingPackagesForProof($patient->id);
        $pendingPackages  = $this->rememberCache($cacheKeyPackages, null, function () use ($patient) {
            return Package::where('patient_id', $patient->id)
                ->where('paid', false)
                ->pluck('id');
        });

        Log::channel('IA')->info('Pending packages', [
            'pending_packages' => $pendingPackages,
            'line'             => __LINE__,
            'file'             => __FILE__,
        ]);

        $pendingPayments = $financePayments->merge($pendingPackages);

        Log::channel('IA')->info('Pending payments', [
            'pending_payments' => $pendingPayments,
            'line'             => __LINE__,
            'file'             => __FILE__,
        ]);

        $amount = number_format($extractedData['amount'], 2, '.', '');

        return PaymentProof::create([
            'user_id'          => $patient->user_id,
            'patient_id'       => $patient->id,
            'document_url'     => $documentUrl,
            'status'           => 'processing',
            'pending_payments' => $pendingPayments,
            'message_id'       => $messageId,
            'amount'           => $amount,
            'date'             => $extractedData['date'],
            'payer'            => $extractedData['payer'],
            'notes'            => 'Comprovante enviado via WhatsApp',
        ]);
    }

    /**
     * Notifica o paciente sobre o recebimento do comprovante
     */
    private function notifyPatientAboutReceivedProof($patient)
    {
        $firstName = explode(' ', trim($patient->name))[0];
        $message   = "Oii {$firstName}! 😊\n\n"
            . "Obrigado por enviar o comprovante de pagamento.\n\n"
            . "Já encaminhamos para o seu(a) psi {$patient->user->name}. 🧑‍⚕️\n\n"
            . "Abraços,\nAura 💙";

        SendUserNotificationJob::dispatch($patient->phone, $message);

        Log::channel('IA')->info('Paciente notificado sobre recebimento do comprovante', [
            'patient_id' => $patient->id,
            'line'       => __LINE__,
            'file'       => __FILE__,
        ]);
    }

    /**
     * Notifica o paciente que o documento enviado não é um comprovante válido
     */
    private function notifyPatientAboutInvalidDocument($patient)
    {
        $message = "O documento enviado não parece ser um comprovante de pagamento válido. 📄❌ Se precisar de ajuda, clique no botão *Suporte* abaixo. 👇";
        $buttons = [
            [
                'id'    => 3,
                'type'  => 'REPLY',
                'label' => 'Suporte',
            ],
        ];
        SendUserNotificationJob::dispatch($patient->phone, $message, $buttons);
        Log::channel('IA')->info('Paciente notificado sobre documento inválido', [
            'patient_id' => $patient->id,
            'line'       => __LINE__,
            'file'       => __FILE__,
        ]);
    }

    /**
     * Notifica o paciente sobre um erro no processamento
     */
    private function notifyPatientAboutError($patient)
    {
        $message = "Não foi possível processar o documento enviado. 📄❌ Se precisar de ajuda, clique no botão *Suporte* abaixo. 👇";

        $buttons = [
            [
                'id'    => 3,
                'type'  => 'REPLY',
                'label' => 'Suporte',
            ],
        ];

        SendUserNotificationJob::dispatch($patient->phone, $message, $buttons);

        Log::channel('IA')->info('Paciente notificado sobre erro no processamento', [
            'patient_id' => $patient->id,
            'line'       => __LINE__,
            'file'       => __FILE__,
        ]);
    }

    /**
     * Notifica o profissional sobre um comprovante pendente
     */
    private function notifyProfessionalAboutPendingPayment($patient, $useIA = false)
    {
        $message = "Olá! {$patient->user->name} 👋 \n\n"
            . "O paciente *{$patient->name}* acabou de enviar um comprovante de pagamento. 📄💰\n\n"
            . (!$useIA ? "Você pode anexar o comprovante ao editar o pagamento.\n\n" : "")
            . "Atenciosamente,\nEquipe Aura 💙";

        SendUserNotificationJob::dispatch($patient->user->phone, $message);
    }

    /**
     * Notifica o profissional sobre um comprovante pendente que está sendo processado pela IA
     */
    private function notifyProfessionalAboutProcessingPaymentProof($patient)
    {
        $message = "Olá! 😊\n\n"
            . "Informamos que o comprovante de pagamento enviado pelo paciente *{$patient->name}* está sendo analisado pela *Aura Intelligence*.\n\n"
            . "Em breve, retornaremos com os resultados da análise. Agradecemos pela sua paciência.\n\n"
            . "Atenciosamente,\nEquipe Aura 💙";

        SendUserNotificationJob::dispatch($patient->user->phone, $message);
    }

    /**
     * Envia o documento para o profissional
     */
    private function sendDocumentToProfessional($patient, $documentUrl, $fileName, $mimeType)
    {

        Log::channel('whatsapp')->info('Enviando documento para o profissional', [
            'patient_id'   => $patient->id,
            'document_url' => $documentUrl,
            'file_name'    => $fileName,
            'mime_type'    => $mimeType,
            'line'         => __LINE__,
            'file'         => __FILE__,
        ]);

        SendDocumentJob::dispatch($patient->user->phone, $documentUrl, $fileName, $mimeType);
    }

    /**
     * Manipula falha do job
     *
     * @param \Throwable $exception
     * @return void
     */
    public function failed(\Throwable $exception)
    {
        Log::channel('IA')->error('Falha definitiva no processamento do documento', [
            'patient_id' => $this->patientId,
            'message_id' => $this->messageId,
            'error'      => $exception->getMessage(),
            'trace'      => $exception->getTraceAsString(),
            'line'       => __LINE__,
            'file'       => __FILE__,
        ]);

        try {
            // Notificar o paciente sobre a falha
            $patient = Patient::with('user:id,name,phone')->find($this->patientId);

            if ($patient) {
                //$this->notifyPatientAboutPermanentError($patient);

                // Notificar o profissional sobre a falha
                $this->notifyProfessionalAboutError($patient, $exception->getMessage());
            }

            // Registrar a falha no banco de dados para análise posterior
            $this->notifyAdmins($patient, $exception);

        } catch (\Exception $e) {
            Log::channel('IA')->error('Erro ao processar falha do job', [
                'original_error'     => $exception->getMessage(),
                'notification_error' => $e->getMessage(),
                'line'               => __LINE__,
                'file'               => __FILE__,
            ]);
        }
    }

    /**
     * Notifica o paciente sobre um erro permanente no processamento
     */
    // private function notifyPatientAboutPermanentError($patient)
    // {
    //     $firstName = explode(' ', trim($patient->name))[0];
    //     $message   = "Oii {$firstName}! 😔\n\n"
    //         . "Infelizmente não conseguimos processar o documento que você enviou após várias tentativas.\n\n"
    //         . "Por favor, tente enviar novamente ou entre em contato com o suporte clicando no botão abaixo.\n\n"
    //         . "Pedimos desculpas pelo inconveniente.\n\n"
    //         . "Abraços,\nAura 💙";

    //     $buttons = [
    //         [
    //             'id'    => 3,
    //             'type'  => 'REPLY',
    //             'label' => 'Suporte',
    //         ],
    //     ];

    //     SendUserNotificationJob::dispatch($patient->phone, $message, $buttons);

    //     Log::channel('IA')->info('Paciente notificado sobre erro permanente no processamento', [
    //         'patient_id' => $patient->id,
    //         'line'       => __LINE__,
    //         'file'       => __FILE__,
    //     ]);
    // }

    /**
     * Notifica o profissional sobre um erro no processamento do documento
     */
    private function notifyProfessionalAboutError($patient, $errorMessage)
    {
        $url = URL::to('/dashboard');

        $message = "Olá {$patient->user->name},\n\n"
            . "Houve um problema ao processar o comprovante de pagamento enviado pelo paciente *{$patient->name}*.\n\n"
            . "Nossa equipe técnica foi notificada e está trabalhando para resolver o problema.\n\n"
            . "Você pode atualizar o pagamento manualmente acessando a dashboard da Aura.\n\n"
            . "{$url}\n\n"
            . "Caso precise de ajuda, clique no botão abaixo para entrar em contato com o suporte.\n\n"
            . "Abraços,\nEquipe Aura 💙";

        $buttons = [
            [
                'id'    => WhatsAppButtonReplyEnum::SUPPORT->value,
                'type'  => 'REPLY',
                'label' => 'Suporte',
            ],
        ];

        SendUserNotificationJob::dispatch($patient->user->phone, $message, $buttons);

        Log::channel('IA')->info('Profissional notificado sobre erro no processamento', [
            'patient_id' => $patient->id,
            'user_id'    => $patient->user_id,
            'error'      => $errorMessage,
            'line'       => __LINE__,
            'file'       => __FILE__,
        ]);
    }

    public function notifyAdmins($patient, $exception = null, $messag = null): void
    {
        $admins = config('aura.staff');

        if (is_null($messag)) {

            $message = "⚠️ *Erro Crítico: Falha no Processamento do Comprovante de Pagamento* ⚠️\n\n";
            $message .= "Usuário: {$patient->user->name}\n";
            $message .= "Paciente: {$patient->name}\n";
            $message .= "*Detalhes do Erro:*\n";
            $message .= "• Mensagem: {$exception->getMessage()}\n";
            $message .= "• Data/Hora: " . now()->format('d/m/Y H:i:s') . "\n\n";
            $message .= "Por favor, verifique os logs para mais detalhes e tome as ações necessárias.";

        } else {
            $message = $messag;
        }

        foreach ($admins as $admin) {
            SendUserNotificationJob::dispatch($admin['phone'], $message);
        }
    }

    /**
     * Registra a falha no processamento para análise posterior
     */
    // private function recordFailedProcessing(\Throwable $exception)
    // {
    //     try {
    //         // Aqui você pode criar um registro em uma tabela de falhas
    //         // ou enviar uma notificação para a equipe de suporte
    //         // Exemplo:
    //         // FailedJob::create([
    //         //     'job_type' => 'ProcessDocumentJob',
    //         //     'patient_id' => $this->patientId,
    //         //     'message_id' => $this->messageId,
    //         //     'error' => $exception->getMessage(),
    //         //     'trace' => json_encode($exception->getTrace()),
    //         // ]);

    //         // Ou enviar um e-mail para a equipe de suporte
    //         // Mail::to('suporte@seudominio.com')->send(new JobFailedNotification('ProcessDocumentJob', $this->patientId, $exception));
    //     } catch (\Exception $e) {
    //         Log::channel('IA')->error('Erro ao registrar falha do job', [
    //             'error' => $e->getMessage(),
    //             'line'  => __LINE__,
    //             'file'  => __FILE__,
    //         ]);
    //     }
    // }
}
