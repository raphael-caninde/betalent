<?php

namespace App\Jobs\Features\Whatsapp\AdminNotifications;

use App\Enums\Features\Whatsapp\WhatsappMessageTemplatesEnum;
use App\Models\Patients\Patient;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\Tools\Notifications\WhatsappNotificationMessage;
use App\Models\User;
use App\Services\WhatsappCloudApi\WhatsappCloudService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class SendSupportRequestMessageToAdminJob implements ShouldQueue
{
    use Queueable;

    protected $patient;
    protected $psi;

    /**
     * Create a new job instance.
     */
    public function __construct(Patient $patient, User $user)
    {
        $this->patient = $patient;
        $this->psi = $user;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        try {
            $this->processSupportRequestMessage();
        } catch (\Exception $e) {
            Log::channel("whatsapp_job_support_requests")->error("Erro ao enviar solicitação de suporte pro time...", [
                "error" => $e->getMessage()
            ]);
        }
    }

    private function processSupportRequestMessage(): void
    {
        // Preparando pra enviar para o whatsapp
        $whatsapp_cloud_service = new WhatsappCloudService();

        // Admin Phone
        $templateName = WhatsappMessageTemplatesEnum::SUPPORT_REQUEST->value;
        $recipient = "5543988371337";
        $patientName = $this->patient->name;
        $patientContactLink = "https://wa.me/" . $this->patient->phone;
        $psiName = $this->psi->name;

        $components = $this->buildNotifiedPsiMessageComponents(
            patientName: $patientName,
            patientContactLink: $patientContactLink,
            psiName: $psiName
        );
        
        // Envia pro zap
        $whatsapp_cloud_service->sendTemplate($recipient, 'template', $templateName, $components);
    }

    protected function buildNotifiedPsiMessageComponents(string $patientName, string $patientContactLink, string $psiName): array
    {
        return [
            // Body
            [
                'type' => 'body',
                'parameters' => [
                    [
                        'type' => 'text',
                        "parameter_name" => "1", // Patient name
                        "text" => $patientName
                    ],
                    [
                        'type' => 'text',
                        "parameter_name" => "2", // Psi name
                        "text" => $psiName
                    ],
                    [
                        'type' => 'text',
                        "parameter_name" => "3", // Patient name again
                        "text" => $patientName
                    ],
                    [
                        'type' => 'text',
                        "parameter_name" => "4", // Patient contact link
                        "text" => $patientContactLink
                    ],
                ]
            ],
        ];
    }
}
