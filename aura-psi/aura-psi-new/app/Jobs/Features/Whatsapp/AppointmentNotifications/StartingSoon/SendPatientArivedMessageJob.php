<?php

namespace App\Jobs\Features\Whatsapp\AppointmentNotifications\StartingSoon;

use App\Enums\Features\Whatsapp\WhatsappMessageButtonsEnum;
use App\Enums\Features\Whatsapp\WhatsappMessageTemplatesEnum;
use App\Models\Patients\Patient;
use App\Services\WhatsappCloudApi\WhatsappCloudService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class SendPatientArivedMessageJob implements ShouldQueue
{
    use Queueable;

    protected $patient;

    /**
     * Create a new job instance.
     */
    public function __construct(Patient $patient)
    {
        $this->patient = $patient;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        try {
            $this->processPatientArivedMessage();
        } catch (\Exception $e) {
            Log::channel("whatsapp_job_reminders")->error("Erro ao notificar o psi de que seu paciente chegou...", [
                "patient_id" => $this->patient->id,
                "error" => $e->getMessage()
            ]);
        }
    }

    protected function processPatientArivedMessage(): void
    {
        $psi = $this->patient->user;
        $patientName = $this->patient->name;

        // Preparando pra enviar para o whatsapp
        $recipient = $psi->phone;
        $template_name = WhatsappMessageTemplatesEnum::PATIENT_ARIVED->value;

        $components = $this->buildPatientArivedMessage(
            patientName: $patientName, 
            psiName: explode(' ', $psi->name)[0]
        );

        $whatsapp_cloud_service = new WhatsappCloudService();
        $whatsapp_cloud_service->sendTemplate($recipient, 'template', $template_name, $components);
    }

    protected function buildPatientArivedMessage(string $patientName = '', string $psiName = ''): array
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
                ]
            ],

            // Support Button
            WhatsappMessageButtonsEnum::SUPPORT_REQUEST->getButtonConfig(),
        ];
    }
}
