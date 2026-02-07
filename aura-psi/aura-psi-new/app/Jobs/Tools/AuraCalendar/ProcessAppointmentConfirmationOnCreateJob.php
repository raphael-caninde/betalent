<?php

namespace App\Jobs\Tools\AuraCalendar;

use App\Enums\Features\Whatsapp\{WhatsappMessageStatusEnum, WhatsappMessageTypeEnum};
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\Tools\Notifications\WhatsappNotificationMessage;
use App\Services\Features\WhatsappNotifications\WhatsappNotificationService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Throwable;

class ProcessAppointmentConfirmationOnCreateJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;
    public int $timeout = 120;
    public int $backoff = 10;
    protected object $appointment;

    public function __construct(AuraCalendarEvent $appointment)
    {
        $this->appointment = $appointment;
    }

    /**
     * @throws Throwable
     */
    public function handle(WhatsappNotificationService $whatsappNotificationService): void
    {
        if (! $this->appointment) {
            Log::channel('whatsapp_notifications')->warning('[job.create_confirmation] Evento não encontrado', [
                'appointment_id' => $this->appointment,
            ]);

            return;
        }

        try {
            // Auto confirm habilitado?
            $appointmentAutoConfirmEnabled = (bool) $this->appointment->send_reminder;
            $patientAutoConfirmEnabled     = (bool) ($this->appointment->patient?->appointmentSetting?->send_reminder ?? false);

            if (! ($appointmentAutoConfirmEnabled && $patientAutoConfirmEnabled)) {
                Log::channel('whatsapp_notifications')->info('[job.create_confirmation] Confirmação desabilitada, nada a fazer', [
                    'appointment_id'           => $this->appointment->id,
                    'appointment_auto_confirm' => $appointmentAutoConfirmEnabled,
                    'patient_auto_confirm'     => $patientAutoConfirmEnabled,
                ]);

                // Como segurança, remove mensagens pendentes pré-existentes (se houver)
                $deleted = $this->deletePendingConfirmations($this->appointment->id);

                if ($deleted > 0) {
                    Log::channel('whatsapp_notifications')->info('[job.create_confirmation] pendentes removidas por desabilitação', [
                        'appointment_id' => $this->appointment->id,
                        'deleted'        => $deleted,
                    ]);
                }

                return;
            }

            // Evitar duplicidade: se já existir pendente, não recriar
            $messageExists = WhatsappNotificationMessage::query()
                ->where('related_type', AuraCalendarEvent::class)
                ->where('related_id', $this->appointment->id)
                ->where('message_type', WhatsappMessageTypeEnum::APPOINTMENT_CONFIRMATION->value)
                ->where('status', WhatsappMessageStatusEnum::PENDING->value)
                ->exists();

            if ($messageExists) {
                return;
            }

            // Cria a mensagem através do serviço (faz cálculos e valida horário)
            $whatsappNotificationService->setAppointmentConfirmation($this->appointment);

            Log::channel('whatsapp_notifications')->info('[job.create_confirmation] Processamento concluído', [
                'appointment_id' => $this->appointment->id,
            ]);
        } catch (Throwable $e) {
            Log::channel('whatsapp_notifications')->error('[job.create_confirmation] Falha ao processar criação de confirmação', [
                'appointment_id' => $this->appointment->id,
                'error'          => $e->getMessage(),
            ]);

            throw $e; // permitir retry
        }
    }

    private function deletePendingConfirmations(int $appointmentId): int
    {
        return WhatsappNotificationMessage::query()
            ->where('related_type', AuraCalendarEvent::class)
            ->where('related_id', $appointmentId)
            ->where('message_type', WhatsappMessageTypeEnum::APPOINTMENT_CONFIRMATION->value)
            ->where('status', WhatsappMessageStatusEnum::PENDING->value)
            ->delete();
    }
}
