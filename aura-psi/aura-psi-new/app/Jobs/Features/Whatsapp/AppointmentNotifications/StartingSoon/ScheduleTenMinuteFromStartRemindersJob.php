<?php

namespace App\Jobs\Features\Whatsapp\AppointmentNotifications\StartingSoon;

use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Services\Features\WhatsappNotifications\AppointmentNotifications\StartingSoon\StartingSoonReminderService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Throwable;

class ScheduleTenMinuteFromStartRemindersJob implements ShouldQueue
{
    use Queueable;

    protected AuraCalendarEvent $appointment;
    protected mixed $patient;
    protected mixed $psi;
    protected StartingSoonReminderService $reminderService;

    /**
     * Create a new job instance.
     */
    public function __construct(AuraCalendarEvent $appointment)
    {
        $this->appointment     = $appointment;
        $this->patient         = $appointment->patient;
        $this->psi             = $appointment->user;
        $this->reminderService = new StartingSoonReminderService;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        try {
            $this->reminderService->createReminders($this->appointment);

            Log::channel('whatsapp_job_reminders')->info('Lembrete de 10 minutos criado', [
                'patient_id' => $this->patient->id,
                'psi_id'     => $this->psi->id,
            ]);
        } catch (Throwable $e) {
            Log::channel('whatsapp_job_reminders')->error("Erro ao enviar notificação para o psi {$this->psi->name} sobre a confirmação do paciente {$this->patient->name}", [
                'patient_id' => $this->patient->id,
                'psi_id'     => $this->psi->id,
                'error'      => $e->getMessage(),
            ]);
        }
    }
}
