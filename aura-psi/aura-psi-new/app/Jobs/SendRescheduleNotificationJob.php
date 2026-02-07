<?php

namespace App\Jobs;

use App\Services\Tools\Notification\NotificationService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\{InteractsWithQueue, SerializesModels};
use Illuminate\Support\Facades\Log;

class SendRescheduleNotificationJob implements ShouldQueue
{
    use Queueable;
    use InteractsWithQueue;
    use SerializesModels;

    // Número de tentativas máximas
    public $tries = 3;

    // Tempo de espera entre as tentativas (em segundos)
    public $backoff = [10, 60, 180];

    public function __construct(
        public string $patientName,
        public string $patientPhone,
        public string $userName,
        public string $userPhone,
        public string $oldDate,
        public string $oldTime,
        public string $newDate,
        public string $newTime,
        public bool $automaticReminder
    ) {
    }

    public function handle(): void
    {
        try {
            $confirmMessage = $this->automaticReminder
                ? "Não se preocupe! Antes da sessão, volto para confirmar sua presença ;)\n\n"
                : "";

            $message = sprintf(
                "Olá, *%s*! Aqui é a Aura.\n\n"
                . "*Aviso de Reagendamento*\n\n"
                . "*%s* alterou sua sessão:\n\n"
                . "• De: *%s* às *%s*\n"
                . "• Para: *%s* às *%s*\n\n"
                . "%s\n\n"
                . "Atenciosamente,\n"
                . "Aura 💙",
                $this->patientName,
                $this->userName,
                $this->oldDate,
                $this->oldTime,
                $this->newDate,
                $this->newTime,
                $confirmMessage
            );

            $messageToPsi = sprintf(
                "Olá, *%s*! Aqui é a Aura.\n\n"
                . "✅ *Reagendamento Enviado*\n\n"
                . "Já avisamos *%s* sobre a mudança de horário:\n\n"
                . "• De: *%s* às *%s*\n"
                . "• Para: *%s* às *%s*\n\n"
                . "Ah, e sua agenda foi atualizada automaticamente ;)\n\n"
                . "Atenciosamente,\n"
                . "Aura 💙",
                $this->userName,
                $this->patientName,
                $this->oldDate,
                $this->oldTime,
                $this->newDate,
                $this->newTime
            );

            SendUserNotificationJob::dispatch($this->patientPhone, $message);
            SendUserNotificationJob::dispatch($this->userPhone, $messageToPsi);

        } catch (\Exception $e) {
            Log::channel('reschedule_notifications')->error('Erro ao enviar notificação de reagendamento', [
                'patient'      => $this->patientName,
                'phone'        => $this->patientPhone,
                'old_datetime' => $this->oldDate . ' ' . $this->oldTime,
                'new_datetime' => $this->newDate . ' ' . $this->newTime,
                'error'        => $e->getMessage(),
                'trace'        => $e->getTraceAsString(),
            ]);

            $message = "❌ Falha no envio da mensagem de reagendamento\n\n" .
            "Detalhes:\n" .
            "- Nome do paciente: {$this->patientName}\n" .
            "- Telefone do paciente: {$this->patientPhone}\n" .
            "- Data/Hora antiga: {$this->oldDate} {$this->oldTime}\n" .
            "- Data/Hora nova: {$this->newDate} {$this->newTime}\n" .
            "- Automatic Reminder: {$this->automaticReminder}\n" .
            "- Data/Hora: " . now()->format('d/m/Y H:i:s');

            NotificationService::notifyAdmins($message);

            throw $e;
        }
    }

    /**
     * Handle a job failure.
     */
    public function failed(\Throwable $exception): void
    {
        Log::channel('reschedule_notifications')->critical('Falha permanente ao enviar notificação de reagendamento após todas as tentativas', [
            'patient'      => $this->patientName,
            'phone'        => $this->patientPhone,
            'old_datetime' => $this->oldDate . ' ' . $this->oldTime,
            'new_datetime' => $this->newDate . ' ' . $this->newTime,
            'error'        => $exception->getMessage(),
            'trace'        => $exception->getTraceAsString(),
        ]);

    }
}
