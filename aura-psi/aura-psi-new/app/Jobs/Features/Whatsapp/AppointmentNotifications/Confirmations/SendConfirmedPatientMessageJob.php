<?php

namespace App\Jobs\Features\Whatsapp\AppointmentNotifications\Confirmations;

use App\Enums\Features\Whatsapp\WhatsappMessageButtonsEnum;
use App\Enums\Features\Whatsapp\WhatsappMessageTemplatesEnum;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Services\WhatsappCloudApi\WhatsappCloudService;
use Carbon\Carbon;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class SendConfirmedPatientMessageJob implements ShouldQueue
{
    use Queueable;

    private AuraCalendarEvent $appointment;

    /**
     * Create a new job instance.
     */
    public function __construct(AuraCalendarEvent $appointment)
    {
        $this->appointment = $appointment;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        DB::beginTransaction();

        try {
            $this->processConfirmedPatientMessage();

            Log::channel("whatsapp_job_patient_messages")->info("Notificação sobre paciente confirmado enviada com sucesso", [
                'aura_calendar_event_id' => $this->appointment->id
            ]);

            DB::commit();

        } catch (\Exception $exception) {
            DB::rollBack();

            Log::channel("whatsapp_job_patient_messages")->error("Erro ao notificar o psi sobre paciente confirmado", [
                'aura_calendar_event_id' => $this->appointment->id,
                'exception' => $exception->getMessage()
            ]);
        }
    }

    protected function processConfirmedPatientMessage(): void
    {
        $patientName = $this->appointment->patient->name;
        $appointmentDate = Carbon::parse($this->appointment->date);
        $appointmentTime = Carbon::parse($this->appointment->time)->format('H:i');
        $psiName = $this->appointment->user->name;

        // Preparando pra enviar para o whatsapp
        $recipient = $this->appointment->user->phone;
        $template_name = $this->appointment->shouldSyncWithGoogle()
            ? WhatsappMessageTemplatesEnum::PATIENT_CONFIRMED_APPOINTMENT_WITH_MEET_LINK->value
            : WhatsappMessageTemplatesEnum::PATIENT_CONFIRMED_APPOINTMENT_DEFAULT->value;

        $components = $this->buildConfirmedPatientMessageComponents(
            patientName: $patientName, 
            appointmentDate: $appointmentDate, 
            appointmentTime: $appointmentTime, 
            psiName: $psiName
        );

        $whatsapp_cloud_service = new WhatsappCloudService();
        $whatsapp_cloud_service->sendTemplate($recipient, 'template', $template_name, $components);
    }

    protected function buildConfirmedPatientMessageComponents(
        string $patientName = '', Carbon $appointmentDate, string $appointmentTime = '', string $psiName = ''
    ): array
    {
        return [
            // Header
            [
                "type" => "header",
                "parameters" => [
                    [
                        "type" => "text",
                        "parameter_name" => "1", // Patient name
                        "text" => $patientName
                    ]
                ]
            ],

            // Body
            [
                'type' => 'body',
                'parameters' => [
                    [
                        'type' => 'text',
                        "parameter_name" => "1", // Psi name
                        "text" => $psiName
                    ],
                    [
                        'type' => 'text',
                        "parameter_name" => "2", // Patient name
                        "text" => $patientName
                    ],
                    [
                        'type' => 'text',
                        "parameter_name" => "2", // Appointment date
                        "text" => $this->formatAppointmentDate($appointmentDate)
                    ],
                    [
                        'type' => 'text',
                        "parameter_name" => "2", // Appointment time
                        "text" => $appointmentTime
                    ]
                ]
            ],

            // Support Button
            WhatsappMessageButtonsEnum::SUPPORT_REQUEST->getButtonConfig(),
        ];
    }

    /**
     * Format appointment date as "hoje", "amanhã", "depois de amanhã" or dd/mm/yyyy.
     */
    protected function formatAppointmentDate(Carbon $date): string
    {
        $today = Carbon::today();
        $diffInDays = $today->diffInDays($date, false);

        return match (true) {
            $date->isToday() => 'hoje',
            $date->isTomorrow() => 'amanhã',
            $diffInDays === 2 => 'depois de amanhã',
            default => $date->format('d/m/Y')
        };
    }
}
