<?php

namespace App\Jobs\Tools\AuraCalendar;

use App\Enums\Features\Whatsapp\WhatsappMessageStatusEnum;
use App\Enums\Features\Whatsapp\WhatsappMessageTypeEnum;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\Tools\Notifications\WhatsappNotificationMessage;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class ProcessAppointmentConfirmationOnDeleteJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public int $timeout = 120;

    public int $backoff = 10;

    public function __construct(
        public int $appointmentId
    ) {
    }

    public function handle(): void
    {
        try {
            $deletedCount = WhatsappNotificationMessage::query()
                ->where('related_type', AuraCalendarEvent::class)
                ->where('related_id', $this->appointmentId)
                ->where('message_type', WhatsappMessageTypeEnum::APPOINTMENT_CONFIRMATION->value)
                ->where('status', WhatsappMessageStatusEnum::PENDING->value)
                ->delete();

            Log::channel('whatsapp_notifications')->info('[job.delete_confirmation] Evento removido: confirmações pendentes limpas', [
                'appointment_id' => $this->appointmentId,
                'deleted'        => $deletedCount,
            ]);
        } catch (\Throwable $e) {
            Log::channel('whatsapp_notifications')->warning('[job.delete_confirmation] Falha ao limpar confirmações pendentes', [
                'appointment_id' => $this->appointmentId,
                'error'          => $e->getMessage(),
            ]);

            throw $e; // permitir retry
        }
    }
}
