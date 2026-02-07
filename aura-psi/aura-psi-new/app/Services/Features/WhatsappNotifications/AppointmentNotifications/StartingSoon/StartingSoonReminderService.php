<?php

namespace App\Services\Features\WhatsappNotifications\AppointmentNotifications\StartingSoon;

use Throwable;
use App\Enums\Features\Whatsapp\{
    WhatsappMessageRecipientTypesEnum,
    WhatsappMessageStatusEnum,
    WhatsappMessageTemplatesEnum,
    WhatsappMessageTypeEnum
};
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\Tools\Notifications\WhatsappNotificationMessage;
use Illuminate\Support\Facades\{DB, Log};

class StartingSoonReminderService
{
    protected string $sender_phone;

    public function __construct()
    {
        $this->sender_phone = config('aura.whatsapp.phone');
    }

    /**
     * @throws Throwable
     */
    public function createReminders(AuraCalendarEvent $appointment): void
    {
        DB::beginTransaction();

        try {
            $psi     = $appointment->user;
            $patient = $appointment->patient;

            $appointmentDatetime     = $appointment->date->copy()->setTimeFromTimeString($appointment->time);
            $tenMinutesInMs          = 10 * 60 * 1000;
            $sendTenMinuteReminderAt = $appointmentDatetime->copy()->subMilliseconds($tenMinutesInMs);

            // Falta menos de 10 minutos para a sessão começar?
            if ($sendTenMinuteReminderAt->isPast()) {
                return;
            }

            // Verifica se a sessão está sincronizada com o google e se tem link do meet
            if ($appointment->shouldSyncWithGoogle() && $appointment->meet_url) {
                // Lembrete para o PACIENTE
                WhatsappNotificationMessage::create([
                    'related_type'    => AuraCalendarEvent::class,
                    'related_id'      => $appointment->id,
                    'user_id'         => $psi->id,
                    'patient_id'      => $patient->id,
                    'message_type'    => WhatsappMessageTypeEnum::APPOINTMENT_STARTS_IN_10MIN_WITH_MEET_LINK_PATIENT->value,
                    'sender_phone'    => config('aura.whatsapp.phone'),
                    'recipient_phone' => $patient->phone,
                    'recipient_type'  => WhatsappMessageRecipientTypesEnum::PATIENT->value,
                    'template_name'   => WhatsappMessageTemplatesEnum::APPOINTMENT_STARTS_IN_10MIN_WITH_MEET_LINK->value,
                    'status'          => WhatsappMessageStatusEnum::PENDING->value,
                    'send_at'         => $sendTenMinuteReminderAt,
                ]);

                // Lembrete para o PSI
                WhatsappNotificationMessage::create([
                    'related_type'    => AuraCalendarEvent::class,
                    'related_id'      => $appointment->id,
                    'user_id'         => $psi->id,
                    'patient_id'      => $patient->id,
                    'message_type'    => WhatsappMessageTypeEnum::APPOINTMENT_STARTS_IN_10MIN_WITH_MEET_LINK_PSI->value,
                    'sender_phone'    => config('aura.whatsapp.phone'),
                    'recipient_phone' => $psi->phone,
                    'recipient_type'  => WhatsappMessageRecipientTypesEnum::PSI->value,
                    'template_name'   => WhatsappMessageTemplatesEnum::APPOINTMENT_STARTS_IN_10MIN_WITH_MEET_LINK->value,
                    'status'          => WhatsappMessageStatusEnum::PENDING->value,
                    'send_at'         => $sendTenMinuteReminderAt,
                ]);

                DB::commit();

                return;
            }

            return;
        } catch (\Exception $e) {
            Log::channel('whatsapp_notifications')->error("Erro ao criar lembrete de ''sessão começando''...", [
                'error'       => $e->getMessage(),
                'appointment' => $appointment->toArray(),
            ]);

            DB::rollBack();
        }
    }
}
