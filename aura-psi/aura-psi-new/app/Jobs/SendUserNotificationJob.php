<?php

namespace App\Jobs;

use App\Services\Tools\Notification\NotificationService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\{InteractsWithQueue, SerializesModels};
use Illuminate\Support\Facades\Log;

class SendUserNotificationJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    protected $userPhone;

    protected $message;

    protected $buttons;

    /**
     * Create a new job instance.
     *
     * @return void
     */
    public function __construct($userPhone, $message, $buttons = [])
    {
        $this->userPhone = $userPhone;
        $this->message   = $message;
        $this->buttons   = $buttons;
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle()
    {
        try {

            $result = NotificationService::sendNotifyWhatsapp($this->userPhone, $this->message, $this->buttons);

            if (!$result) {
                Log::channel('whatsapp')->warning('Falha ao enviar notificação via WhatsApp', [
                    'userPhone' => $this->userPhone,
                    'message'   => $this->message,

                ]);
            }

        } catch (\Exception $exception) {
            Log::channel('whatsapp')->error('Erro ao enviar notificação via WhatsApp', [
                'userPhone' => $this->userPhone,
                'message'   => $this->message,
                'exception' => $exception->getMessage(),
                'file'      => $exception->getFile(),
                'line'      => $exception->getLine(),
            ]);
        }
    }

    public function failed(\Throwable $exception): void
    {

        $message = "❌ Falha ao enviar notificação via WhatsApp\n\n" .
        "Detalhes:\n" .
        "- Telefone do destinatário: {$this->userPhone}\n" .
        "- Mensagem: {$this->message}\n" .
        "- Data/Hora: " . now()->format('d/m/Y H:i:s');

        NotificationService::notifyAdmins($message);

        Log::channel('whatsapp')->error('Erro ao enviar notificação via WhatsApp', [
            'userPhone' => $this->userPhone,
            'message'   => $this->message,
            'error'     => 'API Whatsapp retornou erro (false)',
        ]);

    }

}
