<?php

namespace App\Jobs;

use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Services\Tools\Notification\NotificationService;
use Carbon\Carbon;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\{Log, URL};

class SendWhatsAppMessageOnSessionCancelled implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public AuraCalendarEvent $calendarEvent
    ) {
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        try {
            $this->calendarEvent->load(['user', 'patient']);

            if (!is_null($this->calendarEvent->user->phone) && !empty($this->calendarEvent->user->phone)) {

                $link_dashboard = URL::route('dashboard');

                $eventDate = Carbon::parse($this->calendarEvent->date)->format('d/m/Y');
                $eventTime = Carbon::parse($this->calendarEvent->time)->format('H:i');

                $message = "Olá, {$this->calendarEvent->user->name}! 👋\n\n"
                    . "Informamos que *{$this->calendarEvent->patient->name}* acabou de *cancelar* a sessão agendada para:\n\n"
                    . "📅 *{$eventDate}*\n"
                    . "⏰ *{$eventTime}*\n\n"
                    . "Você pode acessar sua conta para visualizar mais detalhes:\n"
                    . "{$link_dashboard}\n\n"
                    . "Atenciosamente,\nAura 💙";

                NotificationService::sendNotifyWhatsapp($this->calendarEvent->user->phone, $message);

            } else {
                Log::error("Não é possível enviar o alerta de cancelamento de sessão se o telefone do usuário for null ou vazio");
            }

        } catch (\Exception $exception) {
            Log::error($exception->getMessage(), ['exception' => $exception]);
        }
    }
}
