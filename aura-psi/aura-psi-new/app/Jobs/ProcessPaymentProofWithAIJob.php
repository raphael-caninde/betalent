<?php

namespace App\Jobs;

use App\Enums\Tools\Finance\ToolFinanceStatusEnum;
use App\Enums\Tools\Notifications\ToolNotificationStatusEnum;
use App\Enums\WhatsApp\WhatsAppButtonReplyEnum;
use App\Models\{Finance, PaymentProof};
use App\Models\Package;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Services\AI\{DeepseekService, PaymentProofAnalysisService};
use App\Traits\CacheableTrait;
use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\{InteractsWithQueue, SerializesModels};
use Illuminate\Support\Facades\{Cache, DB, Log, URL};

class ProcessPaymentProofWithAIJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;
    use CacheableTrait;

    protected $paymentProofId;

    protected $deepseekService;

    /**
     * Create a new job instance.
     */
    public function __construct($paymentProofId)
    {
        $this->paymentProofId  = $paymentProofId;
        $this->deepseekService = new DeepseekService();
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        Log::channel('IA')->info('Iniciando processamento de comprovante de pagamento', [
            'payment_proof_id' => $this->paymentProofId,
            'file'             => __FILE__,
            'line'             => __LINE__,
        ]);

        try {
            // Buscar o comprovante de pagamento
            $paymentProof = PaymentProof::with('user', 'patient')->findOrFail($this->paymentProofId);

            // Verificar se o comprovante já foi processado
            if ($paymentProof->status !== 'processing') {
                Log::channel('IA')->info('Comprovante já processado anteriormente', [
                    'payment_proof_id' => $this->paymentProofId,
                    'status'           => $paymentProof->status,
                    'file'             => __FILE__,
                    'line'             => __LINE__,
                ]);

                return;
            }

            // Usar cache para evitar processamento duplicado em caso de jobs simultâneos
            $lockKey = "processing_payment_proof_{$paymentProof->id}";

            if (!Cache::add($lockKey, true, 10)) { // Lock por 10 minutos
                Log::channel('IA')->info('Comprovante já está sendo processado por outro job', [
                    'payment_proof_id' => $this->paymentProofId,
                    'file'             => __FILE__,
                    'line'             => __LINE__,
                ]);

                return;
            }

            // Verificar se o comprovante já foi processado anteriormente
            if (Cache::has("payment_proof_{$paymentProof->id}")) {
                Log::channel('IA')->info('Comprovante já processado anteriormente', [
                    'payment_proof_id' => $this->paymentProofId,
                    'status'           => $paymentProof->status,
                    'file'             => __FILE__,
                    'line'             => __LINE__,
                ]);

                return;
            }

            // Analisar o comprovante com IA
            $analysisService = new PaymentProofAnalysisService();
            $result          = $analysisService->analyzePaymentProof($paymentProof->document_url, $paymentProof->patient->name, $paymentProof->user->name);

            if (!$result['success']) {
                Log::channel('IA')->error('Falha na análise do comprovante', [
                    'payment_proof_id' => $this->paymentProofId,
                    'error'            => $result['error'],
                    'file'             => __FILE__,
                    'line'             => __LINE__,
                ]);

                // Atualizar status do comprovante para falha
                $paymentProof->update([
                    'status' => 'failed',
                    'notes'  => 'Falha na análise: ' . $result['error'],
                ]);

                return;
            }

            // Dados extraídos do comprovante
            $extractedData = $result['data'];

            Log::channel('IA')->info('Dados extraídos do comprovante', [
                'payment_proof_id' => $this->paymentProofId,
                'extracted_data'   => $extractedData,
                'file'             => __FILE__,
                'line'             => __LINE__,
            ]);

            // Buscar pagamentos pendentes para este paciente
            $cacheKey        = $this->getCacheKeyPendingPaymentsForProof($paymentProof->id);
            $pendingPayments = $this->rememberCache($cacheKey, null, function () use ($paymentProof) {
                return AuraCalendarEvent::whereIn('id', $paymentProof->pending_payments)
                    ->with('user', 'patient')
                    ->where('status', ToolFinanceStatusEnum::PENDING->value)
                    ->get();
            });

            // Buscar pacotes pendentes para este paciente
            $cacheKeyPackages = $this->getCacheKeyPendingPackagesForProof($paymentProof->id);
            $pendingPackages  = $this->rememberCache($cacheKeyPackages, null, function () use ($paymentProof) {
                return Package::where('patient_id', $paymentProof->patient_id)
                    ->with('user', 'patient')
                    ->where('paid', false)
                    ->get();
            });

            // Combinar pagamentos pendentes de Finance e Packages
            $allPendingPayments = $pendingPayments->merge($pendingPackages);

            if ($allPendingPayments->isEmpty()) {
                Log::channel('IA')->warning('Nenhum pagamento pendente encontrado', [
                    'payment_proof_id' => $this->paymentProofId,
                    'patient_id'       => $paymentProof->patient_id,
                    'file'             => __FILE__,
                    'line'             => __LINE__,
                ]);

                // Atualizar status do comprovante
                $paymentProof->update([
                    'status' => 'unmatched',
                    'notes'  => 'Nenhum pagamento pendente encontrado para associação',
                ]);

                return;
            }

            // Tentar associar o comprovante a um pagamento pendente
            $matchedPayment = $this->matchPaymentProof($extractedData, $allPendingPayments);

            if ($matchedPayment) {

                Log::channel('IA')->info('Pagamento encontrado', [
                    'payment_id'      => $matchedPayment->id,
                    'matched_payment' => $matchedPayment,
                    'file'            => __FILE__,
                    'line'            => __LINE__,
                ]);

                DB::beginTransaction();

                //se as configurações do profissional estão ativas para aprovar automaticamente
                //então marca o pagamento como pago e notifica o profissional
                if ($matchedPayment->user->finance_auto_approve_payments) {

                    $this->notifyPaymentConfirmation($paymentProof, $matchedPayment);

                    // Verificar se é um objeto Finance ou Package
                    $isPackage = $matchedPayment instanceof Package;

                    if ($isPackage) {
                        // Atualizar o pacote para pago
                        $matchedPayment->update([
                            'paid'     => true,
                            'paid_at'  => Carbon::now(),
                            'notified' => ToolNotificationStatusEnum::DONE->value,
                        ]);
                    } else {
                        // Atualizar o pagamento para pago
                        $matchedPayment->update([
                            'status'        => ToolFinanceStatusEnum::PAID->value,
                            'paid_at'       => Carbon::now(),
                            'notify_status' => 'done',
                        ]);
                    }

                    Log::channel('IA')->info('Comprovante associado com sucesso ao pagamento', [
                        'payment_proof_id' => $this->paymentProofId,
                        'payment_id'       => $matchedPayment->id,
                        'payment_type'     => $isPackage ? 'package' : 'finance',
                        'value'            => $isPackage ? $matchedPayment->total_price : $matchedPayment->value,
                        'date'             => $isPackage ? ($matchedPayment->payment_date ?? $matchedPayment->created_at) : $matchedPayment->date,
                        'file'             => __FILE__,
                        'line'             => __LINE__,
                    ]);

                }

                Log::channel('IA')->info('Comprovante associado com sucesso ao pagamento', [
                    'user_id'          => $matchedPayment->user,
                    'auto_approve'     => $matchedPayment->user->finance_auto_approve_payments,
                    'payment_proof_id' => $this->paymentProofId,
                    'payment_id'       => $matchedPayment->id,
                    'file'             => __FILE__,
                    'line'             => __LINE__,
                ]);

                //se as configurações do profissional não estão ativas para aprovar automaticamente
                //então envia notificação para o profissional com um botão para atualizar o pagamento manualmente
                if (!$matchedPayment->user->finance_auto_approve_payments) {

                    //envia notificação para o profissional com um botão para atualizar o pagamento manualmente
                    $this->notifyManualSetPaymentPaid($paymentProof, $matchedPayment);

                    Log::channel('IA')->info('Notificação enviada para o profissional com um botão para atualizar o pagamento manualmente', [
                        'payment_proof_id' => $this->paymentProofId,
                        'payment_id'       => $matchedPayment->id,
                        'payment_type'     => $matchedPayment instanceof Package ? 'package' : 'finance',
                        'file'             => __FILE__,
                        'line'             => __LINE__,
                    ]);
                }

                // Atualizar o comprovante com o pagamento associado
                $isPackage = $matchedPayment instanceof Package;

                $paymentProof->update([
                    'status'     => 'verified',
                    'finance_id' => $isPackage ? null : $matchedPayment->id,
                    'package_id' => $isPackage ? $matchedPayment->id : null,
                    'notes'      => 'Comprovante verificado e associado automaticamente',
                ]);

                // Anexa o comprovante de pagamento ao pagamento
                $matchedPayment->update([
                    'payment_proof_url' => $paymentProof->document_url,
                ]);

            } else {
                // Não foi possível associar automaticamente
                $paymentProof->update([
                    'status' => 'pending_review',
                    'notes'  => 'Não foi possível associar automaticamente. Requer revisão manual.',
                ]);

                Log::channel('IA')->warning('Não foi possível associar o comprovante automaticamente', [
                    'payment_proof_id' => $this->paymentProofId,
                    'extracted_data'   => $extractedData,
                    'pending_payments' => $allPendingPayments->map(function ($payment) {
                        $isPackage = $payment instanceof Package;

                        return [
                            'id'    => $payment->id,
                            'type'  => $isPackage ? 'package' : 'finance',
                            'value' => $isPackage ? $payment->total_price : $payment->value,
                        ];
                    }),
                    'file' => __FILE__,
                    'line' => __LINE__,
                ]);

                // Notificar o profissional sobre a necessidade de revisão manual
                $this->notifyManualReviewNeeded($paymentProof, $extractedData);
            }

            DB::commit();

        } catch (\Exception $e) {

            DB::rollBack();

            Log::channel('IA')->error('Erro no processamento do comprovante', [
                'payment_proof_id' => $this->paymentProofId,
                'error'            => $e->getMessage(),
                'trace'            => $e->getTraceAsString(),
                'file'             => __FILE__,
                'line'             => __LINE__,
            ]);

            // Atualizar status do comprovante para erro
            if (isset($paymentProof)) {
                $paymentProof->update([
                    'status' => 'error',
                    'notes'  => 'Erro no processamento: ' . $e->getMessage(),
                ]);

                $url     = URL::route('dashboard');
                $message = "Oi! 😊\n\n"
                    . "Tivemos um pequeno problema técnico ao processar o comprovante de pagamento do seu paciente. 🤔\n\n"
                    . "Não se preocupe! O comprovante foi recebido e está seguro em nosso sistema. Você pode revisar manualmente quando tiver um tempinho. ✨\n\n"
                    . "Para facilitar, acesse sua conta através do link: \n{$url}\n\n"
                    . "Estamos à disposição se precisar de ajuda! \n"
                    . "Equipe Aura 💙";

                $buttons = [
                    [
                        'id'    => WhatsAppButtonReplyEnum::SUPPORT->value,
                        'type'  => 'REPLY',
                        'label' => 'Suporte',
                    ],
                ];

                SendUserNotificationJob::dispatch($paymentProof->user->phone, $message, $buttons);
            }

        } finally {
            // Liberar o lock mesmo em caso de erro
            if (isset($lockKey)) {
                Cache::forget($lockKey);
            }
        }
    }

    /**
     * Notifica o profissional para atualizar o pagamento manualmente
     */
    private function notifyManualSetPaymentPaid($paymentProof, $matchedPayment)
    {
        $user    = $paymentProof->user;
        $patient = $paymentProof->patient;
        $url     = URL::route('dashboard');

        // Verificar se é um objeto Finance ou Package
        $isPackage   = $matchedPayment instanceof Package;
        $description = $isPackage ? ($matchedPayment->title ?? 'ao Pacote de sessões') : "a {$matchedPayment->description}";

        $message = "Temos uma ótima notícia {$user->name}! 🎉 \n\n"
            . "Analisamos o comprovante de pagamento enviado pelo(a) paciente *{$patient->name}* \n"
            . " no valor de R$ *{$paymentProof->amount}* \n"
            . " e me parece ser um pagamento referente *{$description}*.\n\n"
            . "Posso marcar como pago? ✅\n\n"
            . "Você também pode revisar e marcar como pago manualmente acessando sua conta.\n\n"
            . "{$url}\n\n"
            . "Atenciosamente,\nEquipe Aura 💙";

        $buttons = [
            [
                'id'    => $matchedPayment->id,
                'type'  => 'REPLY',
                'label' => 'Marcar como pago',
            ],
            [
                'id'    => WhatsAppButtonReplyEnum::SUPPORT->value,
                'type'  => 'REPLY',
                'label' => 'Suporte',
            ],
        ];

        SendUserNotificationJob::dispatch($user->phone, $message, $buttons);
    }

    /**
     * Tenta associar o comprovante a um pagamento pendente
     */
    private function matchPaymentProof($extractedData, $pendingPayments)
    {
        Log::channel('IA')->debug('Tentando associar comprovante a pagamento pendente', [
            'extracted_amount'       => $extractedData['amount'],
            'extracted_date'         => $extractedData['date'],
            'pending_payments_count' => $pendingPayments->count(),
            'file'                   => __FILE__,
            'line'                   => __LINE__,
        ]);

        // Estratégia 5: Verificar na base de dados usando IA para encontrar correspondências
        if ($pendingPayments->count() > 0) {
            try {
                // Preparar contexto para a IA com informações dos pagamentos pendentes
                $paymentsContext = $pendingPayments->map(function ($payment) {
                    // Verificar se é um objeto Finance ou Package
                    $isPackage = $payment instanceof Package;

                    return [
                        'id'            => $payment->id,
                        'value'         => $isPackage ? $payment->total_price : $payment->value,
                        'date'          => $isPackage ? ($payment->payment_date ?? $payment->created_at) : $payment->date,
                        'description'   => $isPackage ? ($payment->title ?? 'Pacote de sessões') : $payment->description,
                        'status'        => $isPackage ? ($payment->paid ? 'paid' : 'pending') : $payment->status,
                        'notify_status' => $isPackage ? 'pending' : $payment->notify_status,
                        'user_id'       => $isPackage ? $payment->user_id : $payment->user_id,
                        'user_name'     => $isPackage ? ($payment->patient->user->name ?? 'Desconhecido') : ($payment->user->name ?? 'Desconhecido'),
                        'user_phone'    => $isPackage ? ($payment->patient->user->phone ?? 'Desconhecido') : ($payment->user->phone ?? 'Desconhecido'),
                        'patient_id'    => $payment->patient_id,
                        'patient_name'  => $payment->patient->name ?? 'Desconhecido',
                        'type'          => $isPackage ? 'package' : 'finance',
                    ];
                })->toArray();

                // Dados extraídos do comprovante
                $proofContext = [
                    'amount'           => $extractedData['amount'],
                    'payer'            => $extractedData['payer'],
                    'date'             => $extractedData['date'],
                    'transaction_date' => $extractedData['transaction_date'],
                    'bank_info'        => $extractedData['bank_info'] ?? null,
                    'additional_info'  => $extractedData['additional_info'] ?? null,
                ];

                // Solicitar à IA para encontrar a melhor correspondência
                $aiResponse = $this->deepseekService->findBestPaymentMatch($paymentsContext, $proofContext);

                if ($aiResponse && isset($aiResponse['payment_id'])) {
                    $matchedPayment = $pendingPayments->firstWhere('id', $aiResponse['payment_id']);

                    if ($matchedPayment) {
                        Log::channel('IA')->debug('Pagamento associado pela análise avançada de IA', [
                            'payment_id'   => $matchedPayment->id,
                            'payment_type' => $matchedPayment instanceof Package ? 'package' : 'finance',
                            'confidence'   => $aiResponse['confidence'] ?? 'não informado',
                            'reasoning'    => $aiResponse['reasoning'] ?? 'não informado',
                            'file'         => __FILE__,
                            'line'         => __LINE__,
                        ]);

                        Log::channel('IA')->info('Estratégia utilizada: Análise avançada com IA', [
                            'payment_id'   => $matchedPayment->id,
                            'payment_type' => $matchedPayment instanceof Package ? 'package' : 'finance',
                            'estrategia'   => 5,
                            'confidence'   => $aiResponse['confidence'] ?? 'não informado',
                            'file'         => __FILE__,
                            'line'         => __LINE__,
                        ]);

                        return $matchedPayment;
                    }
                }
            } catch (\Exception $e) {
                Log::channel('IA')->error('Erro ao usar IA para associar pagamento', [
                    'error' => $e->getMessage(),
                    'file'  => __FILE__,
                    'line'  => __LINE__,
                ]);
            }
        }

        // Não foi possível associar
        return null;
    }

    /**
     * Notifica o profissional sobre o pagamento confirmado
     */
    private function notifyPaymentConfirmation($paymentProof, $payment)
    {
        try {
            $user    = $paymentProof->user;
            $patient = $paymentProof->patient;
            $url     = URL::route('dashboard');
            $amount  = number_format($paymentProof->amount, 2, ',', '.');

            // Verificar se é um objeto Finance ou Package
            $isPackage   = $payment instanceof Package;
            $description = $isPackage ? ($payment->title ?? 'Pacote de sessões') : $payment->description;

            $message = "Temos uma ótima notícia para você {$user->name}! \n\n"
                . "Analisamos o comprovante enviado pelo(a) paciente *{$patient->name}* \n"
                . "e me parece ser um pagamento no valor de *R$ {$amount}* referente a *{$description}*.\n\n"
                . "Já marquei como pago, e anexei o comprovante! 📎\n\n"
                . "Você pode revisar o pagamento acessando sua conta.\n\n"
                . "{$url}\n\n"
                . "Qualquer dúvida, estamos à disposição. 🤗\n\n"
                . "Atenciosamente,\nEquipe Aura 💙";

            SendUserNotificationJob::dispatch($user->phone, $message);

            Log::channel('IA')->info('Notificação de confirmação de pagamento enviada', [
                'user_id'    => $user->id,
                'payment_id' => $payment->id,
                'file'       => __FILE__,
                'line'       => __LINE__,
            ]);
        } catch (\Exception $e) {
            Log::channel('IA')->error('Erro ao enviar notificação de confirmação', [
                'error' => $e->getMessage(),
                'file'  => __FILE__,
                'line'  => __LINE__,
            ]);
        }
    }

    /**
     * Notifica o profissional sobre a necessidade de revisão manual
     */
    private function notifyManualReviewNeeded($paymentProof, $extractedData)
    {
        try {

            $user    = $paymentProof->user;
            $patient = $paymentProof->patient;

            $valueText = $extractedData['amount']
                ? "R$ " . number_format($extractedData['amount'], 2, ',', '.')
                : "valor não identificado";

            $dateText = $extractedData['date']
                ? Carbon::parse($extractedData['date'])->format('d/m/Y')
                : "data não identificada";

            $payerText = $extractedData['payer']
                ? $extractedData['payer']
                : "pagador não identificado";

            $transactionDateText = $extractedData['transaction_date']
                ? Carbon::parse($extractedData['transaction_date'])->format('d/m/Y')
                : "data da transação não identificada";

            $url     = URL::route('dashboard');
            $message = "Olá, {$user->name}! 👋\n\n"
                . "Recebemos um comprovante de pagamento do(a) paciente {$patient->name}, "
                . "mas não conseguimos associá-lo automaticamente a um pagamento pendente. 😕\n\n"
                . "Aqui estão os dados que encontramos no comprovante:\n"
                . "- Pagador: {$payerText}\n"
                . "- Valor: {$valueText}\n"
                //. "- Data: {$dateText}\n"
                . "- Data da transação: {$transactionDateText}\n\n"
                . "Por favor, acesse sua conta para revisar o comprovante e confirmar o pagamento manualmente. 🧐\n\n"
                . "{$url}\n\n"
                . "Atenciosamente,\nEquipe Aura 💙";

            SendUserNotificationJob::dispatch($user->phone, $message);

            Log::channel('IA')->info('Notificação de revisão manual enviada', [
                'user_id'          => $user->id,
                'payment_proof_id' => $paymentProof->id,
                'file'             => __FILE__,
                'line'             => __LINE__,
            ]);
        } catch (\Exception $e) {
            Log::channel('IA')->error('Erro ao enviar notificação de revisão manual', [
                'error' => $e->getMessage(),
                'file'  => __FILE__,
                'line'  => __LINE__,
            ]);
        }
    }
}
