<?php

namespace App\Jobs\Features\Whatsapp\AppointmentNotifications\StartingSoon;

use App\Enums\Features\Whatsapp\WhatsappMessageTemplatesEnum;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Services\WhatsappCloudApi\WhatsappCloudService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class SendPsiWasNotifiedThatPatientArivedJob implements ShouldQueue
{
    use Queueable;

    protected $appointment;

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
        try {
            $this->processPsiWasNotifiedMessage();
        } catch (\Exception $e) {
            Log::channel("whatsapp_job_reminders")->error("Erro ao devolver a mensagem de chegada ao paciente...", [
                "appointment_id" => $this->appointment->id,
                "error" => $e->getMessage()
            ]);
        }
    }

    protected function processPsiWasNotifiedMessage(): void
    {
        $patient = $this->appointment->patient;
        $psi = $this->appointment->user;

        // Preparando pra enviar para o whatsapp
        $recipient = $patient->phone;
        $template_name = WhatsappMessageTemplatesEnum::PSI_WAS_NOTIFIED_THAT_PATIENT_ARIVED->value;

        $components = $this->buildPsiWasNotifiedMessage(
            appointmentTime: Str::substr($this->appointment->time, 0, 5),
            psiName: explode(' ', $psi->name)[0]
        );

        $whatsapp_cloud_service = new WhatsappCloudService();
        $whatsapp_cloud_service->sendTemplate($recipient, 'template', $template_name, $components);
    }

    protected function buildPsiWasNotifiedMessage(string $appointmentTime, string $psiName): array
    {
        return [
            // Body
            [
                'type' => 'body',
                'parameters' => [
                    [
                        'type' => 'text',
                        "parameter_name" => "1", // Horário do agendamento
                        "text" => $appointmentTime
                    ],
                    [
                        'type' => 'text',
                        "parameter_name" => "2", // Psi name
                        "text" => $psiName
                    ],
                ]
            ],
        ];
    }
}
