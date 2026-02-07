<?php

namespace App\Jobs\Features\Whatsapp;

use App\Enums\Features\Whatsapp\WhatsappMessageStatusEnum;
use App\Models\Tools\Notifications\WhatsappNotificationMessage;
use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\{InteractsWithQueue, SerializesModels};
use Illuminate\Support\Facades\{DB, Log};
use Throwable;

class UpdateWhatsappMessageStatusJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;
    public int $backoff = 60;

    public function __construct(
        private readonly string $messageId,
        private readonly string $recipientId,
        private readonly string $statusType,
        private readonly int $timestamp,
        private readonly string $timezone = 'America/Sao_Paulo'
    ) {}

    /**
     * @throws Throwable
     */
    public function handle(): void
    {
        if ($this->messageStatusShouldBeUpdated() === false) {
            return;
        }

        DB::transaction(function () {
            $message = WhatsappNotificationMessage::where('wa_message_id', $this->messageId)->first();

            $carbonTime = Carbon::createFromTimestamp($this->timestamp, $this->timezone)->format('Y-m-d H:i:s');

            // Atualização de status
            switch ($this->statusType) {
                case WhatsappMessageStatusEnum::ACCEPTED->value:
                    $message->status = WhatsappMessageStatusEnum::ACCEPTED->value;
                    break;
                case WhatsappMessageStatusEnum::SENT->value:
                    $message->status  = WhatsappMessageStatusEnum::SENT->value;
                    $message->sent_at = $carbonTime;
                    break;
                case WhatsappMessageStatusEnum::DELIVERED->value:
                    $message->status       = WhatsappMessageStatusEnum::DELIVERED->value;
                    $message->delivered_at = $carbonTime;
                    break;
                case WhatsappMessageStatusEnum::READ->value:
                    $message->status  = WhatsappMessageStatusEnum::READ->value;
                    $message->read_at = $carbonTime;
                    break;
                case WhatsappMessageStatusEnum::FAILED->value:
                    $message->status = WhatsappMessageStatusEnum::FAILED->value;
                    break;
            }

            $message->updated_at = $carbonTime;
            $message->save();

            Log::channel('whatsapp_webhook')->info('Status da mensagem foi atualizado no banco', [
                'wa_message_id' => $this->messageId,
                'recipient_id'  => $this->recipientId,
                'status'        => $this->statusType,
                'timestamp'     => $this->timestamp,
            ]);
        });
    }

    public function messageStatusShouldBeUpdated(): bool
    {
        return WhatsappNotificationMessage::where('wa_message_id', $this->messageId)->exists();
    }

    public function failed(Throwable $exception): void
    {
        Log::channel('whatsapp_webhook')->error('Falha ao atualizar status da mensagem WhatsApp', [
            'wa_message_id' => $this->messageId,
            'recipient_id'  => $this->recipientId,
            'status'        => $this->statusType,
            'error'         => $exception->getMessage(),
            'trace'         => $exception->getTraceAsString(),
        ]);
    }
}
