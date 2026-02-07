<?php

namespace App\Http\Controllers;

use App\Jobs\SendUserNotificationJob;
use App\Models\{Appointment, Finance, Notification};
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
//use Illuminate\Http\Request;
use App\Traits\CacheableTrait;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Auth};
use Inertia\Inertia;

class DashboardController extends Controller
{
    use CacheableTrait;

    public function index()
    {
        return Inertia::render('Dashboard/Index');
    }

    public function sendNotificationOnOnboarding(Request $request)
    {
        $validated = $request->validate([
            'name'  => 'required|string',
            'phone' => 'required|string',
        ]);

        $phone = $validated['phone'];
        $name  = $validated['name'];

        // Pegar a data de hoje e definir o horário para 14:00
        $date = now()->format('d/m/Y');
        $time = '14:00';

        // Formatar a data e o horário
        $dateTime = Carbon::createFromFormat('d/m/Y H:i', $date . ' ' . $time);

        $message = "Olá {$name}! Aqui é a Aura.\n\nPassando para confirmar sua sessão do dia {$dateTime->format('d/m/Y')} às {$dateTime->format('H:i')}.\n\nPor favor, confirme sua presença clicando em um dos botões abaixo.\n\nAtenciosamente,\nAura 💙";

        $buttons = [
            [
                'id'    => 1,
                'type'  => 'REPLY',
                'label' => 'Confirmar',
            ],
            [
                'id'    => 2,
                'type'  => 'REPLY',
                'label' => 'Reagendar',
            ],
            [
                'id'    => 3,
                'type'  => 'REPLY',
                'label' => 'Cancelar',
            ],
            [
                'id'    => 4,
                'type'  => 'REPLY',
                'label' => 'Suporte',
            ],
        ];

        SendUserNotificationJob::dispatch($phone, $message, $buttons);

    }

    public function sendNotificationOnFinance(Request $request)
    {
        $validated = $request->validate([
            'phone' => 'required|string',
            'name'  => 'required|string',
        ]);

        $phone = $validated['phone'];
        $name  = $validated['name'];

        // Pegar a data de hoje e definir o horário para 14:00
        $date = now()->format('d/m/Y');
        $time = '14:00';

        // Formatar a data e o horário
        $dateTime = Carbon::createFromFormat('d/m/Y H:i', $date . ' ' . $time);

        $message = "Olá, {$name}! Aqui é a Aura.\n\n"
        . "Passando para lembrar que o pagamento da sua sessão do dia *{$dateTime->format('d/m/Y')}* às *{$dateTime->format('H:i')}* está pendente.\n\n"
        . "*Valor: R$ 100,00*\n\n"
        . "*Chave PIX: 1234567890*\n\n"
        . "Atenciosamente,\n"
        . "Aura 💙";

        SendUserNotificationJob::dispatch($phone, $message);
    }
}
