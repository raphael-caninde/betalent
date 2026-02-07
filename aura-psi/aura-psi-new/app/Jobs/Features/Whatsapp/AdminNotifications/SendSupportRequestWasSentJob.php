<?php

namespace App\Jobs\Features\Whatsapp\AdminNotifications;

use App\Enums\Features\Whatsapp\WhatsappMessageTemplatesEnum;
use App\Models\Patients\Patient;
use App\Services\WhatsappCloudApi\WhatsappCloudService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class SendSupportRequestWasSentJob implements ShouldQueue
{
    use Queueable;

    protected $patient;
    protected $psi;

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
            $this->processSupportIsComingMessage();
        } catch (\Exception $e) {
            Log::channel("whatsapp_job_support_requests")->error("Erro ao enviar solicitação de suporte pro time...", [
                "error" => $e->getMessage()
            ]);
        }
    }

    private function processSupportIsComingMessage(): void
    {
        $whatsapp_cloud_service = new WhatsappCloudService();
        $recipient = $this->patient->phone;
        $templateName = WhatsappMessageTemplatesEnum::SUPPORT_IS_COMING->value;
        $whatsapp_cloud_service->sendTemplate($recipient, 'template', $templateName);
    }
}
