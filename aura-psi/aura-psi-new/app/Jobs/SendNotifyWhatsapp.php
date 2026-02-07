<?php

namespace App\Jobs;

use App\Enums\Tools\Notifications\ToolNotificationStatusEnum;
use App\Enums\WhatsApp\WhatsAppButtonReplyEnum;
use App\Events\ProcessedNotifyWhatsapp;
use App\Models\Finance;
use App\Services\Tools\Notification\NotificationService;
use App\Traits\CacheableTrait;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\{InteractsWithQueue, SerializesModels};
use Illuminate\Support\Facades\{DB, Log};

class SendNotifyWhatsapp implements ShouldQueue
{
    use CacheableTrait;
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    public function __construct(
        protected int|string $user_id,
        protected int|string|null $appointment_id,
        protected int|string|null $finance_id,
        protected string $phone,
        protected string $message,
        protected null|int|string $patient_id
    ) {}

    public function handle(): void
    {

        try {
            $buttons = null;

            // Verificar se a notificação está relacionada a um agendamento de sessão.
            if ($this->appointment_id && ! $this->finance_id) {
                $buttons = [
                    [
                        'id'    => $this->appointment_id,
                        'type'  => 'REPLY',
                        'label' => 'Confirmar',
                    ],
                    [
                        'id'    => $this->appointment_id,
                        'type'  => 'REPLY',
                        'label' => 'Reagendar',
                    ],
                    [
                        'id'    => $this->appointment_id,
                        'type'  => 'REPLY',
                        'label' => 'Cancelar',
                    ],
                    [
                        'id'    => WhatsAppButtonReplyEnum::SUPPORT->value,
                        'type'  => 'REPLY',
                        'label' => 'Suporte',
                    ],
                ];
            }

            // Enviar notificação via WhatsApp
            $result = NotificationService::sendNotifyWhatsapp($this->phone, $this->message, $buttons);

            $finance = Finance::find($this->finance_id);

            if ($finance && $result) {
                $finance->update(['notify_status' => ToolNotificationStatusEnum::DONE]);

                Log::info('Cobrança individual enviada', [
                    'finance_id' => $finance->id,
                    'status'     => $finance->notify_status,
                ]);
            }

            if (! $result) {

                $finance->update(['notify_status' => ToolNotificationStatusEnum::FAILED]);

                Log::channel('whatsapp')->error('Falha no envio da mensagem WhatsApp', [
                    'user_id'        => $this->user_id,
                    'appointment_id' => $this->appointment_id,
                    'finance_id'     => $this->finance_id,
                    'phone'          => $this->phone,
                ]);

                $message = "❌ Falha no envio da mensagem WhatsApp\n\n" .
                    "Detalhes:\n" .
                    "- ID do Usuário: {$this->user_id}\n" .
                    '- ID da Sessão: ' . ($this->appointment_id ?? 'N/A') . "\n" .
                    '- ID da Finança: ' . ($this->finance_id ?? 'N/A') . "\n" .
                    "- Telefone: {$this->phone}\n" .
                    '- Data/Hora: ' . now()->format('d/m/Y H:i:s');
                NotificationService::notifyAdmins($message);
            }

            // emite o evente para o reverb
            ProcessedNotifyWhatsapp::dispatch($this->user_id, $this->appointment_id, $this->finance_id, $result);

            // Logs de sucesso
            Log::channel('whatsapp')->info('NotificationService::sendNotifyWhatsapp', ['result' => $result]);

        } catch (\Exception $exception) {

            // emite o evente para o reverb
            // ProcessedNotifyWhatsapp::dispatch($this->user_id, $this->appointment_id, $this->finance_id, false);

            // Reverte a transação em caso de falha
            DB::rollBack();

            throw $exception; // Para garantir que o job falhe
        }
    }

    public function failed(\Throwable $exception): void
    {
        // Emitir o evento em caso de falha
        ProcessedNotifyWhatsapp::dispatch($this->user_id, $this->appointment_id, $this->finance_id, false);

        // Log da falha
        Log::channel('whatsapp')->error('Job de confirmação de sessão e pagamento falhou:', [
            'user_id'        => $this->user_id,
            'appointment_id' => $this->appointment_id,
            'finance_id'     => $this->finance_id,
            'exception'      => $exception->getMessage(),
        ]);

        $message = "❌ Falha no Job de Notificação WhatsApp\n\n" .
            "Detalhes:\n" .
            "- ID do Usuário: {$this->user_id}\n" .
            '- ID da Sessão: ' . ($this->appointment_id ?? 'N/A') . "\n" .
            '- ID da Finança: ' . ($this->finance_id ?? 'N/A') . "\n" .
            "- Telefone: {$this->phone}\n" .
            '- Data/Hora: ' . now()->format('d/m/Y H:i:s') . "\n\n" .
            "Erro: {$exception->getMessage()}";
        NotificationService::notifyAdmins($message);
    }
}
