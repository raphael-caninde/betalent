<?php

namespace App\Jobs\Features\Whatsapp;

use Exception;
use Throwable;
use App\Enums\Features\Whatsapp\{WhatsappMessageButtonsEnum, WhatsappMessageStatusEnum};
use App\Enums\Tools\AuraCalendar\CalendarEventStatusEnum;
use App\Jobs\Features\Whatsapp\AdminNotifications\{SendSupportRequestMessageToAdminJob, SendSupportRequestWasSentJob};
use App\Jobs\Features\Whatsapp\AppointmentNotifications\Confirmations\{SendConfirmedPatientMessageJob, SendPsiWasNotifiedAboutConfirmationJob};
use App\Jobs\Features\Whatsapp\AppointmentNotifications\Reschedules\{SendPatientWhantsToRescheduleMessageJob, SendPsiWasNotifiedAboutRescheduleRequestJob};
use App\Jobs\Features\Whatsapp\AppointmentNotifications\StartingSoon\ScheduleTenMinuteFromStartRemindersJob;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\Tools\Notifications\WhatsappNotificationMessage;
use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\{InteractsWithQueue, SerializesModels};
use Illuminate\Support\Facades\{DB, Log};

class ProcessWhatsappButtonResponseJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public int $backoff = 60;

    public function __construct(
        private readonly string $waMessageId,
        private readonly string $sender,
        private readonly string $buttonPayload,
        private readonly int $timestamp,
        private readonly string $timezone = 'America/Sao_Paulo'
    ) {}

    /**
     * @throws Throwable
     */
    public function handle(): void
    {
        DB::transaction(function () {
            $message = WhatsappNotificationMessage::where('wa_message_id', $this->waMessageId)->first();

            if (! $message) {
                throw new Exception('404. Message not found');
            }

            switch ($this->buttonPayload) {
                case WhatsappMessageButtonsEnum::CONFIRM->value:
                    $this->handleConfirmButton($message);
                    break;
                case WhatsappMessageButtonsEnum::RESCHEDULE_REQUEST->value:
                    $this->handleRescheduleButton($message);
                    break;
                case WhatsappMessageButtonsEnum::SUPPORT_REQUEST->value:
                    $this->handleSupportButton($message);
                    break;
                default:
                    Log::channel('whatsapp_webhook')->warning('Botão não reconhecido', [
                        'message_id'     => $this->waMessageId,
                        'button_payload' => $this->buttonPayload,
                    ]);
                    break;
            }

            Log::channel('whatsapp_webhook')->info('Resposta por botão processada com sucesso', [
                'message_id'     => $this->waMessageId,
                'sender'         => $this->sender,
                'button_payload' => $this->buttonPayload,
            ]);
        });
    }

    /**
     * @throws Exception
     */
    private function handleConfirmButton(WhatsappNotificationMessage $message): void
    {
        // Muda a sessão para "confirmada"
        $appointment = AuraCalendarEvent::where('id', $message->related_id)->first();

        if (! $appointment) {
            throw new Exception("404. Appointment related to whatsapp message wasn't found");
        }

        $appointment->status     = CalendarEventStatusEnum::CONFIRMED->value;
        $appointment->updated_at = Carbon::now($this->timezone)->format('Y-m-d H:i:s');
        $appointment->save();

        // Muda a mensagem para "respondida"
        $this->updateMessageAsResponded($message);

        // Avisa o psi que o paciente confirmou e avisa o paciente que o psi foi avisado
        SendConfirmedPatientMessageJob::dispatch($appointment);
        SendPsiWasNotifiedAboutConfirmationJob::dispatch($appointment);

        // Agenda os lembretes de 10min antes da sessão (paciente e psi)
        ScheduleTenMinuteFromStartRemindersJob::dispatch($appointment);
    }

    private function handleRescheduleButton(WhatsappNotificationMessage $message): void
    {
        // Muda a sessão para "paciente solicitou reagendamento"
        $appointment = AuraCalendarEvent::where('id', $message->related_id)->first();

        if (! $appointment) {
            throw new Exception("404. Appointment related to whatsapp message wasn't found");
        }

        $appointment->status     = CalendarEventStatusEnum::PATIENT_WANTS_TO_RESCHEDULE->value;
        $appointment->updated_at = Carbon::now($this->timezone)->format('Y-m-d H:i:s');
        $appointment->save();

        // Muda a mensagem para "respondida"
        $this->updateMessageAsResponded($message);

        // Avisa o psi que o paciente solicitou reagendamento
        SendPatientWhantsToRescheduleMessageJob::dispatch($appointment);

        // Avisa o paciente que o psi foi avisado
        SendPsiWasNotifiedAboutRescheduleRequestJob::dispatch($appointment);
    }

    private function handleSupportButton(WhatsappNotificationMessage $message): void
    {
        // Muda a mensagem para "respondida"
        $this->updateMessageAsResponded($message);

        // Avisa a admin que foi solicitado suporte
        $patient = $message->patient;
        $psi     = $message->user;
        SendSupportRequestMessageToAdminJob::dispatch($patient, $psi);

        // Avisa o paciente que foi solicitado suporte
        SendSupportRequestWasSentJob::dispatch($patient);
    }

    private function updateMessageAsResponded(WhatsappNotificationMessage $message): void
    {
        $message->status       = WhatsappMessageStatusEnum::RESPONDED->value;
        $message->responded_at = Carbon::createFromTimestamp($this->timestamp, $this->timezone)
            ->format('Y-m-d H:i:s');
        $message->updated_at = Carbon::now($this->timezone)->format('Y-m-d H:i:s');
        $message->save();
    }

    public function failed(Throwable $exception): void
    {
        Log::channel('whatsapp_webhook')->error('Falha ao processar resposta por botão', [
            'message_id'     => $this->waMessageId,
            'sender'         => $this->sender,
            'button_payload' => $this->buttonPayload,
            'error'          => $exception->getMessage(),
            'trace'          => $exception->getTraceAsString(),
        ]);
    }
}
