<?php

namespace App\Jobs;

use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use Carbon\Carbon;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\{Log, URL};

class SendWhatsAppMessageOnSessionConfirmation implements ShouldQueue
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
            if (!is_null($this->calendarEvent->user->phone) && !empty($this->calendarEvent->user->phone)) {

                $link_dashboard = URL::route('dashboard');
                $formatted_date = Carbon::parse($this->calendarEvent->date)->format('d/m/Y');

                $meet_url = $this->calendarEvent->meet_url;
                $event_id = $this->calendarEvent->event_id;

                if ($meet_url && $event_id) {
                    $link_meet = "🔗 Link do meet: {$this->calendarEvent->meet_url}\n\n";
                } else {
                    $link_meet = "";
                }

                $message = "Olá, *{$this->calendarEvent->user->name}*! 👋 Aqui é a Aura.\n\n"
                . "Passando para avisar que *{$this->calendarEvent->patient->name}* acabou de *confirmar* a sessão agendada para:\n\n"
                . "📅 *{$formatted_date}*\n"
                . "⏰ *{$this->calendarEvent->time}*\n\n"
                . "{$link_meet}"
                . "Você pode acessar sua conta para visualizar mais detalhes:\n"
                . "{$link_dashboard}\n\n"
                . "Atenciosamente,\nAura 💙";

                SendUserNotificationJob::dispatch($this->calendarEvent->user->phone, $message);

            } else {
                Log::error("Não é possível enviar o alerta de confirmação de sessão se o telefone do usuário for null ou vazio");
            }

        } catch (\Exception $exception) {
            Log::error($exception->getMessage(), ['exception' => $exception]);
        }
    }
}
