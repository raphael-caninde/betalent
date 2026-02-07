<?php

namespace App\Jobs;

use App\Models\Appointment;
use App\Services\Tools\Notification\NotificationService;
use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\{InteractsWithQueue, SerializesModels};
use Illuminate\Support\Facades\{Log, URL};

class SendRescheduleNotification implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    protected $appointment;

    protected $sender_data;

    /**
     * Create a new job instance.
     */
    public function __construct(Appointment $appointment, array $sender_data)
    {
        $this->appointment = $appointment;
        $this->sender_data = $sender_data;
    }

    /**
     * Execute the job.
     */
    public function handle()
    {
        try {
            $user = $this->appointment->user()->first();
            $this->logRescheduleNotification($user->name);

            $link_dashboard = URL::route('dashboard');
            $this->notifyUserOfReschedule($user, $this->appointment, $link_dashboard);
            $this->confirmRescheduleToSender($this->sender_data, $user->name);
        } catch (\Exception $e) {
            Log::channel('reschedule_request')->error("Erro ao enviar notificação de reagendamento: " . $e->getMessage(), [
                'appointment_id' => $this->appointment->id,
                'sender_data'    => $this->sender_data,
            ]);

            // Re-throw the exception to allow the job to be retried
            throw $e;
        }
    }

    private function logRescheduleNotification($userName)
    {
        Log::channel('reschedule_request')->info("Enviando aviso de reagendamento de sessão ao psi {$userName}");
    }

    private function notifyUserOfReschedule($user, $appointment, $link_dashboard)
    {
        try {
            $appointment_date = Carbon::parse($appointment->date)->format('d/m/Y');
            $message          = "Olá, *{$user->name}*!\n\n"
                . "Passando para avisar que *{$appointment->patient->name}* acabou de solicitar o *reagendamento* da sessão do dia: "
                . "*{$appointment_date}* às *{$appointment->start_time}*.\n\n"
                . "Você pode acessar sua conta para mais detalhes:\n\n"
                . "{$link_dashboard}\n\n"
                . "Atenciosamente,\nAura 💙";

            NotificationService::sendNotifyWhatsapp($user->phone, $message);
        } catch (\Exception $e) {
            Log::channel('reschedule_request')->error("Erro ao notificar usuário sobre reagendamento: " . $e->getMessage(), [
                'user_id'        => $user->id,
                'appointment_id' => $appointment->id,
            ]);

            // Re-throw the exception to allow the job to be retried
            throw $e;
        }
    }

    private function confirmRescheduleToSender($sender_data, $userName)
    {
        try {
            $message = "Obrigado, *{$sender_data['name']}*! \n\nJá notifiquei *{$userName}*  sobre a sua reposta ;) \n\nSe tiver alguma dúvida, é só clicar no botão *Suporte* abaixo para falar comigo! \n\nAtenciosamente,\nAura 💙";
            $buttons = [
                [
                    'id'    => 3,
                    'type'  => 'REPLY',
                    'label' => 'Suporte',
                ],
            ];
            NotificationService::sendNotifyWhatsapp($sender_data['phone'], $message, $buttons);
        } catch (\Exception $e) {
            Log::channel('reschedule_request')->error("Erro ao confirmar reagendamento para o remetente: " . $e->getMessage(), [
                'sender_data' => $sender_data,
            ]);

            // Re-throw the exception to allow the job to be retried
            throw $e;
        }
    }
}
