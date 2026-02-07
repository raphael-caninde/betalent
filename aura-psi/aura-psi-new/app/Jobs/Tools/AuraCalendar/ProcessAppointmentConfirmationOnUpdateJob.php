<?php

namespace App\Jobs\Tools\AuraCalendar;

use App\Enums\Features\Whatsapp\{WhatsappMessageStatusEnum, WhatsappMessageTypeEnum};
use App\Enums\Tools\AuraCalendar\CalendarEventReminderTimeEnum;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\Tools\Notifications\WhatsappNotificationMessage;
use App\Services\Features\WhatsappNotifications\WhatsappNotificationService;
use Carbon\Carbon;
use Illuminate\Bus\{Queueable as BusQueueable};
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\{InteractsWithQueue, SerializesModels};
use Illuminate\Support\Facades\Log;
use Throwable;

class ProcessAppointmentConfirmationOnUpdateJob implements ShouldQueue
{
    use BusQueueable, Dispatchable, InteractsWithQueue, SerializesModels;

    public int $tries = 3;
    public int $timeout = 120;
    public int $backoff = 10;

    public function __construct(public int $appointmentId) {}

    /**
     * @throws Throwable
     */
    public function handle(WhatsappNotificationService $whatsappNotificationService): void
    {
        $appointment = AuraCalendarEvent::with(['patient.appointmentSetting', 'user'])->find($this->appointmentId);

        if (! $appointment) {
            Log::channel('whatsapp_notifications')->warning('[job.update_confirmation] Evento não encontrado', [
                'appointment_id' => $this->appointmentId,
            ]);
            return;
        }

        try {
            // Se a confirmação automática da consulta estiver desabilitada, remover pendentes e sair
            if (! $appointment->send_reminder) {
                $deleted = $this->deletePendingConfirmations($appointment->id);

                Log::channel('whatsapp_notifications')->info('[job.update_confirmation] send_reminder=false: pendentes removidas', [
                    'appointment_id' => $appointment->id,
                    'deleted'        => $deleted,
                ]);

                return;
            }

            // Se o paciente não permite lembrete, remova e saia
            if (! ($appointment->patient && $appointment->patient->appointmentSetting?->send_reminder)) {
                $deleted = $this->deletePendingConfirmations($appointment->id);

                Log::channel('whatsapp_notifications')->info('[job.update_confirmation] paciente sem lembrete: pendentes removidas', [
                    'appointment_id' => $appointment->id,
                    'deleted'        => $deleted,
                ]);

                return;
            }

            // Calcula novo horário
            $sendAt = $this->calculateConfirmationSendAt($appointment);

            if ($sendAt === null) {
                $deleted = $this->deletePendingConfirmations($appointment->id);

                Log::channel('whatsapp_notifications')->info('[job.update_confirmation] novo horário inválido/passado: pendentes removidas', [
                    'appointment_id' => $appointment->id,
                    'deleted'        => $deleted,
                ]);

                return;
            }

            // Atualiza mensagens pendentes existentes; se não houver, criar
            $updated = WhatsappNotificationMessage::query()
                ->where('related_type', AuraCalendarEvent::class)
                ->where('related_id', $appointment->id)
                ->where('message_type', WhatsappMessageTypeEnum::APPOINTMENT_CONFIRMATION->value)
                ->where('status', WhatsappMessageStatusEnum::PENDING->value)
                ->update(['send_at' => $sendAt]);

            if ($updated === 0) {
                $whatsappNotificationService->setAppointmentConfirmation($appointment);

                Log::channel('whatsapp_notifications')->info('[job.update_confirmation] nenhuma pendente encontrada, criada nova', [
                    'appointment_id' => $appointment->id,
                    'send_at'        => $sendAt,
                ]);
            } else {
                Log::channel('whatsapp_notifications')->info('[job.update_confirmation] mensagens atualizadas', [
                    'appointment_id' => $appointment->id,
                    'updated'        => $updated,
                    'send_at'        => $sendAt,
                ]);
            }
        } catch (Throwable $e) {
            Log::channel('whatsapp_notifications')->error('[job.update_confirmation] Falha ao processar atualização de confirmação', [
                'appointment_id' => $appointment->id ?? $this->appointmentId,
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

    private function calculateConfirmationSendAt(AuraCalendarEvent $appointment): ?Carbon
    {
        $reminderTimeMapper = [
            CalendarEventReminderTimeEnum::BEFORE_36H->value   => 36 * 60 * 60 * 1000,
            CalendarEventReminderTimeEnum::BEFORE_24H->value   => 24 * 60 * 60 * 1000,
            CalendarEventReminderTimeEnum::BEFORE_12H->value   => 12 * 60 * 60 * 1000,
            CalendarEventReminderTimeEnum::BEFORE_01H->value   => 1 * 60 * 60 * 1000,
            CalendarEventReminderTimeEnum::BEFORE_30MIN->value => 30 * 60 * 1000,
        ];

        $date = $appointment->date instanceof Carbon
            ? $appointment->date->copy()
            : Carbon::parse($appointment->date);

        $appointmentDatetime = $date->setTimeFromTimeString($appointment->time);
        $reminderEnum        = $appointment->send_reminder_at;

        if (! $reminderEnum instanceof CalendarEventReminderTimeEnum) {
            $reminderEnum = CalendarEventReminderTimeEnum::tryFrom((string) $reminderEnum);
        }

        if (! $reminderEnum) {
            return null;
        }

        $offset = $reminderTimeMapper[$reminderEnum->value] ?? 0;

        if ($offset === 0) {
            return null;
        }

        $sendAt = $appointmentDatetime->copy()->subMilliseconds($offset);

        return $sendAt->isPast() ? null : $sendAt;
    }
}
