<?php

namespace App\Jobs\Features\Whatsapp\AppointmentNotifications\Reschedules;

use App\Enums\Features\Whatsapp\WhatsappMessageButtonsEnum;
use App\Enums\Features\Whatsapp\WhatsappMessageTemplatesEnum;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Services\WhatsappCloudApi\WhatsappCloudService;
use Carbon\Carbon;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class SendPsiWasNotifiedAboutRescheduleRequestJob implements ShouldQueue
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
            $this->processPsiWasNotifiedAboutRescheduleRequest();

            Log::channel("whatsapp_job_reschedule_requests")->info("Notificação enviada para o psi {$this->psi->name} sobre a remarcação do paciente {$this->patient->name}", [
                'patient_id' => $this->patient->id,
                'psi_id' => $this->psi->id
            ]);
        } catch (\Exception $e) {
            Log::channel("whatsapp_job_reschedule_requests")->error("Erro ao enviar notificação para o psi {$this->psi->name} sobre a remarcação do paciente {$this->patient->name}", [
                'patient_id' => $this->patient->id,
                'psi_id' => $this->psi->id,
                'error' => $e->getMessage()
            ]);
        }
    }

    private function processPsiWasNotifiedAboutRescheduleRequest(): void
    {
        // Preparando pra enviar para o whatsapp
        $whatsapp_cloud_service = new WhatsappCloudService();

        $recipient = $this->patient->phone;
        $psiName = explode(' ', $this->psi->name)[0];
        $components = $this->buildRescheduleRequestMessageComponents(
            psiName: $psiName,
            appointmentDate: $this->appointment->date,
            appointmentTime: Str::substr($this->appointment->time, 0, 5),
        );
        $template_name = WhatsappMessageTemplatesEnum::PSI_NOTIFIED_ABOUT_PATIENT_RESCHEDULE->value;
        
        // Envia pro zap
        $whatsapp_cloud_service->sendTemplate($recipient, 'template', $template_name, $components);
    }

    private function buildRescheduleRequestMessageComponents(string $psiName, Carbon $appointmentDate, string $appointmentTime): array
    {
        return [
            [
                'type' => 'body',
                'parameters' => [
                    [
                        'type' => 'text',
                        'parameter_name' => '1',
                        'text' => $psiName
                    ],
                    [
                        'type' => 'text',
                        'parameter_name' => '2',
                        'text' => $this->formatAppointmentDate($appointmentDate)
                    ],
                    [
                        'type' => 'text',
                        'parameter_name' => '3',
                        'text' => $appointmentTime
                    ],
                    [
                        'type' => 'text',
                        'parameter_name' => '4',
                        'text' => $psiName
                    ],
                ]
            ],
            // SUPPORT BUTTON
            WhatsappMessageButtonsEnum::SUPPORT_REQUEST->getButtonConfig()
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
