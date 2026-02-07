<?php

namespace App\Services\Features\WhatsappNotifications;

use App\Enums\Features\Whatsapp\{WhatsappMessageRecipientTypesEnum, WhatsappMessageStatusEnum, WhatsappMessageTemplatesEnum, WhatsappMessageTypeEnum};
use App\Enums\Tools\AuraCalendar\CalendarEventReminderTimeEnum;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\Tools\Notifications\WhatsappNotificationMessage;
use Illuminate\Support\Facades\{Auth, DB, Log};
use Throwable;

class WhatsappNotificationService
{
    protected string $sender_phone;

    public function __construct()
    {
        $this->sender_phone = config('aura.whatsapp.phone');
    }

    public function setAppointmentConfirmation(AuraCalendarEvent $appointment): void
    {
        try {
            $this->createAppointmentConfirmationMessage($appointment);
        } catch (Throwable $e) {
            Log::channel('whatsapp_notifications')->error('Erro ao criar mensagem de confirmação de presença...', [
                'error'       => $e->getMessage(),
                'appointment' => $appointment->toArray(),
            ]);
        }
    }

    /**
     * @throws Throwable
     */
    public function createAppointmentConfirmationMessage(AuraCalendarEvent $appointment): void
    {
        DB::beginTransaction();

        try {
            // Conversão de categoria para milissegundos
            $reminderTimeMapper = [
                CalendarEventReminderTimeEnum::BEFORE_36H->value   => 36 * 60 * 60 * 1000,
                CalendarEventReminderTimeEnum::BEFORE_24H->value   => 24 * 60 * 60 * 1000,
                CalendarEventReminderTimeEnum::BEFORE_12H->value   => 12 * 60 * 60 * 1000,
                CalendarEventReminderTimeEnum::BEFORE_01H->value   => 1 * 60 * 60 * 1000,
                CalendarEventReminderTimeEnum::BEFORE_30MIN->value => 30 * 60 * 1000,
            ];

            $appointmentDatetime = $appointment->date->copy()->setTimeFromTimeString($appointment->time);
            $reminderDatetime    = $appointment->send_reminder_at;
            $offset              = $reminderTimeMapper[$reminderDatetime->value] ?? 0;

            // Se não houver offset, não cria a mensagem
            if ($offset === 0) {
                return;
            }

            $sendWhatsappReminderAt = $appointmentDatetime->copy()->subMilliseconds($offset);

            // Se for no passado, não cria
            if ($sendWhatsappReminderAt->isPast()) {
                return;
            }

            $patient = $appointment->patient;

            // Cria a mensagem de confirmação de presença
            WhatsappNotificationMessage::create([
                'related_type'    => AuraCalendarEvent::class,
                'related_id'      => $appointment->id,
                'user_id'         => $appointment->user_id ?? Auth::id(),
                'patient_id'      => $patient->id,
                'message_type'    => WhatsappMessageTypeEnum::APPOINTMENT_CONFIRMATION->value,
                'sender_phone'    => config('aura.whatsapp.phone'),
                'recipient_phone' => $patient->phone,
                'recipient_type'  => WhatsappMessageRecipientTypesEnum::PATIENT->value,
                'template_name'   => WhatsappMessageTemplatesEnum::APPOINTMENT_CONFIRMATION->value,
                'status'          => WhatsappMessageStatusEnum::PENDING->value,
                'send_at'         => $sendWhatsappReminderAt,
            ]);

            Log::channel('whatsapp_notifications')->info('[createAppointmentConfirmationMessage] Mensagem de confirmação de presença criada com sucesso', [
                'appointment_id' => $appointment->id,
                'patient_id'     => $appointment->patient_id,
                'user_id'        => $appointment->user_id ?? Auth::id(),
                'send_at'        => $sendWhatsappReminderAt,
            ]);

            DB::commit();

        } catch (\Exception $e) {
            DB::rollBack();

            Log::channel('whatsapp_notifications')->error('Erro ao criar confirmação de presença...', [
                'appointment_id' => $appointment->id,
                'patient_id'     => $appointment->patient_id,
                'user_id'        => $appointment->user_id ?? Auth::id(),
                'error'          => $e->getMessage(),
                'trace'          => $e->getTraceAsString(),
            ]);
        }
    }
}
