<?php

namespace App\Jobs\Tools\AuraCalendar;

use App\Enums\Features\Whatsapp\{WhatsappMessageRecipientTypesEnum, WhatsappMessageStatusEnum, WhatsappMessageTemplatesEnum, WhatsappMessageTypeEnum};
use App\Enums\Tools\AuraCalendar\{CalendarEventReminderTimeEnum, CalendarEventStatusEnum};
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\Tools\Notifications\WhatsappNotificationMessage;
use Carbon\Carbon;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class GenerateAppointmentConfirmationJob implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct()
    {
        //
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $startDate = Carbon::createFromFormat('Y-m-d', '2025-10-28');

        Log::info('Iniciando geração de confirmações de consulta', [
            'start_date' => $startDate->format('Y-m-d'),
        ]);

        // Busca todas as sessões agendadas a partir de 28/10/2025
        $appointments = AuraCalendarEvent::where('date', '>=', $startDate)
            ->with(['patient.appointmentSetting', 'user'])
            ->where('send_reminder', true)
            ->where('status', 'pending')
            ->get();

        $created           = 0;
        $skipped           = 0;
        $totalAppointments = $appointments->count();

        foreach ($appointments as $appointment) {
            $patient = $appointment->patient;
            $psi     = $appointment->user;

            // Verifica se já existe uma notificação de confirmação para esta consulta
            $existingNotification = WhatsappNotificationMessage::where('related_type', AuraCalendarEvent::class)
                ->where('related_id', $appointment->id)
                ->where('message_type', WhatsappMessageTypeEnum::APPOINTMENT_CONFIRMATION->value)
                ->exists();

            if ($existingNotification) {
                $skipped++;
                continue;
            }

            // Verifica se o paciente tem telefone
            if (! $appointment->patient || ! $appointment->patient->phone) {
                $skipped++;
                continue;
            }

            // Verifica se a confirmação automática está ativada para o paciente
            if (! $patient->appointmentSetting || ! $patient->appointmentSetting->send_reminder) {
                $skipped++;
                continue;
            }

            // Verifica se a confirmação automática está ativada para a sessão
            if (! $appointment->send_reminder) {
                $skipped++;
                continue;
            }

            // Se a sessão estiver com status PENDING, cria a confirmação de presença
            if ($appointment->status === CalendarEventStatusEnum::PENDING->value) {
                // Calcula horário de envio com base na data/hora da sessão e no offset configurado
                $sendAt = $this->calculateSendTime($appointment);

                // Cria o registro de notificação WhatsApp
                WhatsappNotificationMessage::create([
                    'related_type'    => AuraCalendarEvent::class,
                    'related_id'      => $appointment->id,
                    'user_id'         => $psi->id,
                    'patient_id'      => $patient->id,
                    'message_type'    => WhatsappMessageTypeEnum::APPOINTMENT_CONFIRMATION->value,
                    'sender_phone'    => config('aura.whatsapp.phone'),
                    'recipient_phone' => $patient->phone,
                    'recipient_type'  => WhatsappMessageRecipientTypesEnum::PATIENT->value,
                    'template_name'   => WhatsappMessageTemplatesEnum::APPOINTMENT_CONFIRMATION->value,
                    'status'          => WhatsappMessageStatusEnum::PENDING->value,
                    'send_at'         => $sendAt,
                ]);

                $created++;
                continue;
            }

            // Se a sessão estiver com status CONFIRMED, cria a confirmação de presença como respondida
            if ($appointment->status === CalendarEventStatusEnum::CONFIRMED->value) {
                // Calcula horário de envio com base na data/hora da sessão e no offset configurado
                $sendAt = $this->calculateSendTime($appointment);

                // Cria o registro de notificação WhatsApp
                WhatsappNotificationMessage::create([
                    'related_type'    => AuraCalendarEvent::class,
                    'related_id'      => $appointment->id,
                    'user_id'         => $psi->id,
                    'patient_id'      => $patient->id,
                    'message_type'    => WhatsappMessageTypeEnum::APPOINTMENT_CONFIRMATION->value,
                    'sender_phone'    => config('aura.whatsapp.phone'),
                    'recipient_phone' => $patient->phone,
                    'recipient_type'  => WhatsappMessageRecipientTypesEnum::PATIENT->value,
                    'template_name'   => WhatsappMessageTemplatesEnum::APPOINTMENT_CONFIRMATION->value,
                    'status'          => WhatsappMessageStatusEnum::RESPONDED->value,
                    'send_at'         => $sendAt,
                    'sent_at'         => $appointment->updated_at,
                    'delivered_at'    => $appointment->updated_at,
                    'read_at'         => $appointment->updated_at,
                    'responded_at'    => $appointment->updated_at,
                ]);

                // Sessão tem link do meet?
                if ($appointment->meet_url) {

                }
            }
            $created++;
        }

        Log::info('Geração de confirmações de consulta finalizada', [
            'start_date'            => $startDate->format('Y-m-d'),
            'appointments_found'    => $totalAppointments,
            'notifications_created' => $created,
            'notifications_skipped' => $skipped,
        ]);
    }

    /**
     * Calcula a data/hora de envio com base na data/hora da sessão
     * e no tempo de antecedência configurado em send_reminder_at.
     */
    private function calculateSendTime(AuraCalendarEvent $appointment): Carbon
    {
        // Monta o DateTime completo da sessão
        $date = $appointment->date instanceof Carbon
            ? $appointment->date->format('Y-m-d')
            : (string) $appointment->date;

        $eventDateTime = Carbon::parse(trim($date . ' ' . $appointment->time));

        // Obtém o enum de antecedência; se vier string, normaliza
        $reminderEnum = $appointment->send_reminder_at;

        if (! $reminderEnum instanceof CalendarEventReminderTimeEnum) {
            $reminderEnum = CalendarEventReminderTimeEnum::tryFrom((string) $reminderEnum) ?? CalendarEventReminderTimeEnum::BEFORE_24H;
        }

        // Subtrai o offset conforme a configuração
        return match ($reminderEnum) {
            CalendarEventReminderTimeEnum::BEFORE_36H   => $eventDateTime->copy()->subHours(36),
            CalendarEventReminderTimeEnum::BEFORE_24H   => $eventDateTime->copy()->subHours(24),
            CalendarEventReminderTimeEnum::BEFORE_12H   => $eventDateTime->copy()->subHours(12),
            CalendarEventReminderTimeEnum::BEFORE_01H   => $eventDateTime->copy()->subHour(),
            CalendarEventReminderTimeEnum::BEFORE_30MIN => $eventDateTime->copy()->subMinutes(30),
        };
    }
}
