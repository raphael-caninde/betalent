<?php

namespace App\Jobs\Features\Whatsapp\AppointmentNotifications\Confirmations;

use App\Enums\Features\Whatsapp\WhatsappMessageButtonsEnum;
use App\Enums\Features\Whatsapp\WhatsappMessageTemplatesEnum;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Services\WhatsappCloudApi\WhatsappCloudService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class SendPsiWasNotifiedAboutConfirmationJob implements ShouldQueue
{
    use Queueable;

    protected $appointment;
    protected $patient;
    protected $psi;
    /**
     * Create a new job instance.
     */
    public function __construct(AuraCalendarEvent $appointment)
    {
        $this->appointment = $appointment;
        $this->patient = $appointment->patient;
        $this->psi = $appointment->user;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        try {
            $this->processNotifiedPsiMessage();

            Log::channel("whatsapp_job_patient_messages")->info("Notificação enviada para o psi {$this->psi->name} sobre a confirmação do paciente {$this->patient->name}", [
                'patient_id' => $this->patient->id,
                'psi_id' => $this->psi->id
            ]);
        } catch (\Exception $e) {
            Log::channel("whatsapp_job_patient_messages")->error("Erro ao enviar notificação para o psi {$this->psi->name} sobre a confirmação do paciente {$this->patient->name}", [
                'patient_id' => $this->patient->id,
                'psi_id' => $this->psi->id,
                'error' => $e->getMessage()
            ]);
        }
    }

    protected function processNotifiedPsiMessage(): void
    {
        // Preparando pra enviar para o whatsapp
        $whatsapp_cloud_service = new WhatsappCloudService();

        $recipient = $this->patient->phone;
        $psiName = explode(' ', $this->psi->name)[0];
        $components = $this->buildNotifiedPsiMessageComponents(psiName: $psiName);
        $template_name = $this->appointment->shouldSyncWithGoogle() 
            ? WhatsappMessageTemplatesEnum::PSI_NOTIFIED_ABOUT_PATIENT_CONFIRMATION_WITH_MEET_LINK->value
            : WhatsappMessageTemplatesEnum::PSI_NOTIFIED_ABOUT_PATIENT_CONFIRMATION->value;
        
        // Envia pro zap
        $whatsapp_cloud_service->sendTemplate($recipient, 'template', $template_name, $components);
    }

    protected function buildNotifiedPsiMessageComponents(string $psiName = ''): array
    {
        return [
            // Body
            [
                'type' => 'body',
                'parameters' => [
                    [
                        'type' => 'text',
                        "parameter_name" => "1", // Psi name
                        "text" => $psiName
                    ],
                ]
            ],

            // Support Button
            WhatsappMessageButtonsEnum::SUPPORT_REQUEST->getButtonConfig(),
        ];
    }
}
