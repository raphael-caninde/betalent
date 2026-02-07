<?php

namespace App\Jobs\Features\Whatsapp\AppointmentNotifications\StartingSoon;

use App\Enums\Features\Whatsapp\{WhatsappMessageButtonsEnum, WhatsappMessageRecipientTypesEnum, WhatsappMessageStatusEnum, WhatsappMessageTypeEnum};
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\Tools\Notifications\WhatsappNotificationMessage;
use App\Services\WhatsappCloudApi\WhatsappCloudService;
use Carbon\Carbon;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class SendTenMinuteRemindersJob implements ShouldQueue
{
    use Queueable;

    public $tries = 3;

    public $maxExceptions = 2;

    public $timeout = 300;

    protected string $jobId;

    public function __construct()
    {
        $this->jobId = Str::uuid()->toString();
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        try {
            $this->processTenMinuteReminders();

        } catch (\Exception $e) {

            Log::channel('whatsapp_job_reminders')->error('Falha no processamento dos lembretes do tipo "starting soon"', [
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

    protected function processTenMinuteReminders(): void
    {
        $now         = Carbon::now();
        $targetTypes = [
            WhatsappMessageTypeEnum::APPOINTMENT_STARTS_IN_10MIN_DEFAULT_PATIENT->value,
            WhatsappMessageTypeEnum::APPOINTMENT_STARTS_IN_10MIN_DEFAULT_PSI->value,
            WhatsappMessageTypeEnum::APPOINTMENT_STARTS_IN_10MIN_WITH_MEET_LINK_PATIENT->value,
            WhatsappMessageTypeEnum::APPOINTMENT_STARTS_IN_10MIN_WITH_MEET_LINK_PSI->value,
        ];

        $processedCount = 0;
        $failedCount    = 0;

        $query = WhatsappNotificationMessage::query()
            ->with(['user:id,name', 'patient:id,name,phone'])
            ->whereIn('message_type', $targetTypes)
            ->where('status', WhatsappMessageStatusEnum::PENDING->value)
            ->whereRaw("DATE_FORMAT(send_at, '%Y-%m-%d %H:%i') = ?", [$now->format('Y-m-d H:i')]);

        $query->chunk(100, function ($messages) use (&$processedCount, &$failedCount) {
            foreach ($messages as $message) {
                try {
                    // Busca a sessão relacionada
                    $appointment = AuraCalendarEvent::where('id', $message->related_id)->first();

                    if (! $appointment) {
                        $message->update([
                            'status'        => WhatsappMessageStatusEnum::FAILED->value,
                            'response_data' => 'Sessão não encontrada',
                        ]);

                        Log::channel('whatsapp_job_reminders')->error('Sessão não encontrada', [
                            'message_id' => $message->id,
                            'related_id' => $message->related_id,
                        ]);

                        throw new \Exception('Sessão não encontrada', 404);
                    }

                    $reminder_type = $appointment->shouldSyncWithGoogle() ? 'with_meet_link' : 'default';
                    $meet_link     = $appointment->shouldSyncWithGoogle() ? $appointment->meet_url : '';

                    $this->sendToWhastapp($message, $message->recipient_phone, $reminder_type, $meet_link);
                    $processedCount++;

                } catch (\Exception $e) {
                    $failedCount++;
                    Log::channel('whatsapp_job_reminders')->error('Falha ao enviar o lembrete de sessão iniciando em breve', [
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

    protected function sendToWhastapp(WhatsappNotificationMessage $message, string $to, string $reminder_type = 'default', string $meet_link = ''): void
    {
        Log::channel('whatsapp_job_reminders')->info('Enviando lembrete de sessão iniciando em breve', [
            'message_id'    => $message->id,
            'to'            => $to,
            'reminder_type' => $reminder_type,
        ]);

        $whatsappCloudService = new WhatsappCloudService;

        // Determina se a mensagem é para o paciente ou psicólogo
        $isForPatient  = $message->recipient_type === WhatsappMessageRecipientTypesEnum::PATIENT->value;
        $recipientName = $isForPatient ? $message->user->name : $message->patient->name;

        if ($meet_link !== '') {
            $meet_code  = Str::afterLast($meet_link, '/');
            $components = $this->buildReminderComponents($recipientName, $reminder_type, $meet_code);

            $response = $whatsappCloudService->sendTemplate(
                to: $message->recipient_phone,
                templateType: 'template',
                templateName: $message->template_name,
                components: $components
            );
        } else {
            $psiName    = explode(' ', $message->user->name)[0];
            $components = $this->buildReminderComponents($psiName, $reminder_type);

            $response = $whatsappCloudService->sendTemplate(
                to: $message->recipient_phone,
                templateType: 'template',
                templateName: $message->template_name,
                components: $components
            );
        }

        if ($response['success'] === true) {
            $response_data = $response['data'];

            try {
                $message->update([
                    'status'        => WhatsappMessageStatusEnum::ACCEPTED->value,
                    'wa_message_id' => $response_data['messages'][0]['id'] ?? null,
                ]);

                Log::channel('whatsapp_job_reminders')->info('Mensagem atualizada com sucesso', [
                    'message_id'    => $message->id,
                    'new_status'    => $message->status,
                    'wa_message_id' => $message->wa_message_id,
                ]);

            } catch (\Exception $e) {
                Log::channel('whatsapp_job_reminders')->error('Falha ao atualizar mensagem', [
                    'message_id'    => $message->id,
                    'error_code'    => $e->getCode(),
                    'error_message' => $e->getMessage(),
                    'error_file'    => $e->getFile(),
                    'error_line'    => $e->getLine(),
                    'trace'         => $e->getTraceAsString(),
                ]);
            }

        } else {
            Log::channel('whatsapp_job_reminders')->error('Falha ao enviar mensagem', [
                'message_id'    => $message->id,
                'error_code'    => $response['data']['error_code'] ?? '',
                'error_message' => $response['data']['error_message'] ?? '',
                'error_file'    => $response['data']['error_file'] ?? '',
                'error_line'    => $response['data']['error_line'] ?? '',
                'trace'         => $response['data']['trace'] ?? '',
            ]);
        }
    }

    protected function buildReminderComponents(
        string $nameAttached = '',
        string $reminderType = 'default',
        string $meetCode = ''
    ): array {
        if ($reminderType === 'default') {
            return [
                [
                    'type'       => 'body',
                    'parameters' => [
                        [
                            'type'           => 'text',
                            'parameter_name' => '1',
                            'text'           => $nameAttached,
                        ],
                    ],
                ],
                WhatsappMessageButtonsEnum::PATIENT_ARIVED->getButtonConfig(),
                WhatsappMessageButtonsEnum::PATIENT_ARIVING->getButtonConfig(),
                WhatsappMessageButtonsEnum::SUPPORT_REQUEST->getButtonConfig(),
            ];
        }

        return [
            [
                'type'       => 'body',
                'parameters' => [
                    [
                        'type'           => 'text',
                        'parameter_name' => '1',
                        'text'           => $nameAttached,
                    ],
                ],
            ],
            WhatsappMessageButtonsEnum::JOIN_MEET->getUrlButtonConfig($meetCode),
            WhatsappMessageButtonsEnum::SUPPORT_REQUEST->getButtonConfig(),
        ];
    }

    // /**
    //  * Format appointment date as "hoje", "amanhã", "depois de amanhã" or dd/mm/yyyy.
    //  */
    // protected function formatAppointmentDate(Carbon $date): string
    // {
    //     $today = Carbon::today();
    //     $diffInDays = $today->diffInDays($date, false);

    //     return match (true) {
    //         $date->isToday() => 'hoje',
    //         $date->isTomorrow() => 'amanhã',
    //         $diffInDays === 2 => 'depois de amanhã',
    //         default => $date->format('d/m/Y')
    //     };
    // }
}
