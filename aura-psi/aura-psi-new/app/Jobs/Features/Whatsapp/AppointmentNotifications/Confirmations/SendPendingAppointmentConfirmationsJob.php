<?php

namespace App\Jobs\Features\Whatsapp\AppointmentNotifications\Confirmations;

use Exception;
use App\Enums\Features\Whatsapp\{WhatsappMessageButtonsEnum, WhatsappMessageStatusEnum, WhatsappMessageTypeEnum};
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\Tools\Notifications\WhatsappNotificationMessage;
use App\Services\WhatsappCloudApi\WhatsappCloudService;
use App\Traits\CacheableTrait;
use Carbon\Carbon;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\{DB, Log};
use Illuminate\Support\Str;
use Throwable;

class SendPendingAppointmentConfirmationsJob implements ShouldQueue
{
    use CacheableTrait;
    use Queueable;

    public int $tries = 3;

    public int $maxExceptions = 2;

    public int $timeout = 300;

    protected string $jobId;

    public function __construct()
    {
        $this->jobId = Str::uuid()->toString();
    }

    /**
     * Execute the job.
     *
     * @throws Throwable
     */
    public function handle(): void
    {
        try {
            DB::transaction(function () {
                $this->processAppointmentConfirmations();
            });
        } catch (Throwable $e) {
            Log::channel('whatsapp_job_appointment_confirmations')->error('Falha no processamento de confirmação de presença', [
                'job_id'        => $this->jobId,
                'timestamp'     => Carbon::now()->format('Y-m-d H:i:s'),
                'error_code'    => $e->getCode(),
                'error_message' => $e->getMessage(),
                'error_file'    => $e->getFile(),
                'error_line'    => $e->getLine(),
                'trace'         => $e->getTraceAsString(),
            ]);

            throw $e;
        }
    }

    protected function processAppointmentConfirmations(): void
    {
        $now = Carbon::now();

        $query = WhatsappNotificationMessage::query()
            ->with(['user:id,name', 'patient:id,name,phone'])
            ->where('message_type', WhatsappMessageTypeEnum::APPOINTMENT_CONFIRMATION->value)
            ->where('status', WhatsappMessageStatusEnum::PENDING->value)
            ->whereRaw("DATE_FORMAT(send_at, '%Y-%m-%d %H:%i') = ?", [$now->format('Y-m-d H:i')]);

        $processedCount = 0;
        $failedCount    = 0;

        $query->chunk(100, function ($messages) use (&$processedCount, &$failedCount) {
            foreach ($messages as $message) {
                try {
                    // Função de disparar mensagem em WhatsappService
                    $this->sendToWhastapp($message);
                    $processedCount++;
                } catch (Exception $e) {
                    $failedCount++;
                    Log::channel('whatsapp_job_appointment_confirmations')->error('Falha ao enviar confirmação de presença', [
                        'message_id'    => $message->id,
                        'error_code'    => $e->getCode(),
                        'error_message' => $e->getMessage(),
                        'error_file'    => $e->getFile(),
                        'error_line'    => $e->getLine(),
                        'trace'         => $e->getTraceAsString(),
                    ]);
                }
            }
        });
    }

    /**
     * @throws Throwable
     */
    protected function sendToWhastapp(WhatsappNotificationMessage $message): void
    {
        $whatsappCloudService = new WhatsappCloudService;
        $appointment          = AuraCalendarEvent::where('id', $message->related_id)->first();

        if (! $appointment) {
            Log::channel('whatsapp_job_appointment_confirmations')->error('Appointment not found for message', [
                'message_id' => $message->id,
                'related_id' => $message->related_id,
            ]);

            return;
        }

        $patient = $message->patient()->first();
        $psi     = $message->user()->first();

        if (! $patient) {
            Log::channel('whatsapp_job_appointment_confirmations')->error('Patient not found for message', [
                'message_id' => $message->id,
                'patient_id' => $message->patient_id,
            ]);

            return;
        }

        if (! $psi) {
            Log::channel('whatsapp_job_appointment_confirmations')->error('Psi not found for message', [
                'message_id' => $message->id,
                'user_id'    => $message->user_id,
            ]);

            return;
        }

        $components = $this->buildAppointmentConfirmationTemplateComponents(
            patientName: $patient->name,
            appointmentDate: $appointment->date,
            appointmentTime: Str::substr($appointment->time, 0, 5),
            psiName: $psi->name
        );

        // Função de disparar mensagem em WhatsappService
        Log::channel('whatsapp_job_appointment_confirmations')->info('Encaminhando confirmação de presença pro WhastappCloudService', [
            'message_id'             => $message->id,
            'user_id'                => $message->user_id,
            'patient_id'             => $message->patient_id,
            'send_at'                => $message->send_at,
            'aura_calendar_event_id' => $appointment->id,
        ]);

        // Manda pro despachante
        $response = $whatsappCloudService->sendTemplate(
            to: $message->recipient_phone,
            templateType: 'template',
            templateName: $message->template_name,
            components: $components
        );

        Log::channel('whatsapp_job_appointment_confirmations')->info('Resposta do WhastappCloudService', [
            'response' => $response,
        ]);

        if ($response['success']) {
            $response_data = $response['data'];
            $waMessageId   = $response_data['messages'][0]['id'] ?? null;
            $this->updateMessageStatus($message, $waMessageId);
        }
    }

    /**
     * @throws Throwable
     */
    private function updateMessageStatus(WhatsappNotificationMessage $message, ?string $waMessageId): void
    {
        try {
            DB::transaction(function () use ($message, $waMessageId) {
                WhatsappNotificationMessage::where('id', $message->id)->update([
                    'status'        => WhatsappMessageStatusEnum::ACCEPTED->value,
                    'wa_message_id' => $waMessageId,
                ]);

                Log::channel('whatsapp_job_appointment_confirmations')->info('Mensagem atualizada com sucesso', [
                    'message_id'    => $message->id,
                    'new_status'    => WhatsappMessageStatusEnum::ACCEPTED->value,
                    'wa_message_id' => $waMessageId,
                ]);
            });
        } catch (Throwable $e) {
            Log::channel('whatsapp_job_appointment_confirmations')->error('Falha ao atualizar mensagem', [
                'message_id'    => $message->id,
                'error_code'    => $e->getCode(),
                'error_message' => $e->getMessage(),
                'error_file'    => $e->getFile(),
                'error_line'    => $e->getLine(),
                'trace'         => $e->getTraceAsString(),
            ]);

            throw $e;
        }
    }

    protected function buildAppointmentConfirmationTemplateComponents(
        string $patientName,
        Carbon $appointmentDate,
        string $appointmentTime = '',
        string $psiName = ''
    ): array {
        return [
            // Body
            [
                'type'       => 'body',
                'parameters' => [
                    [
                        'type'           => 'text',
                        'parameter_name' => 'patient_name',
                        'text'           => $patientName,
                    ],
                    [
                        'type'           => 'text',
                        'parameter_name' => 'appointment_date',
                        'text'           => $this->formatAppointmentDate($appointmentDate),
                    ],
                    [
                        'type'           => 'text',
                        'parameter_name' => 'appointment_time',
                        'text'           => $appointmentTime,
                    ],
                    [
                        'type'           => 'text',
                        'parameter_name' => 'psi_name',
                        'text'           => $psiName,
                    ],
                ],
            ],
            // Buttons
            WhatsappMessageButtonsEnum::CONFIRM->getButtonConfig(),
            WhatsappMessageButtonsEnum::RESCHEDULE_REQUEST->getButtonConfig(),
            WhatsappMessageButtonsEnum::SUPPORT_REQUEST->getButtonConfig(),
        ];
    }

    /**
     * Format appointment date as "hoje", "amanhã", "depois de amanhã" or dd/mm/yyyy.
     */
    protected function formatAppointmentDate(Carbon $date): string
    {
        $today      = Carbon::today();
        $diffInDays = $today->diffInDays($date, false);

        return match (true) {
            $date->isToday()    => 'hoje',
            $date->isTomorrow() => 'amanhã',
            $diffInDays === 2   => 'depois de amanhã',
            default             => $date->format('d/m/Y')
        };
    }
}
