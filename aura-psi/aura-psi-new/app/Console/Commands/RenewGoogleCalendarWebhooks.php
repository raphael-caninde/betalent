<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Services\Tools\GoogleCalendar\CalendarService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class RenewGoogleCalendarWebhooks extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'google:renew-webhooks';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Renova os webhooks do Google Calendar que estão próximos de expirar';

    /**
     * Create a new command instance.
     *
     * @return void
     */
    public function __construct()
    {
        parent::__construct();
    }

    /**
     * Execute the console command.
     *
     * @param CalendarService $calendarService
     * @return int
     */
    public function handle(CalendarService $calendarService)
    {
        Log::channel('google_calendar')->info('Iniciando renovação de webhooks do Google Calendar...');
        
        $this->info('Iniciando renovação de webhooks do Google Calendar...');

        // Buscar usuários com webhooks configurados
        $users = User::whereNotNull('google_calendar_channel_id')
            ->whereNotNull('google_calendar_channel_expiration')
            ->get();

        if ($users->isEmpty()) {
            $this->info('Nenhum usuário com webhooks do Google Calendar encontrado.');

            return 0;
        }

        $this->info("Encontrados {$users->count()} usuários com webhooks configurados.");

        $webhookUrl   = route('webhooks.google-calendar');
        $renewedCount = 0;

        foreach ($users as $user) {
            $this->info("Verificando webhooks para usuário {$user->name} (ID: {$user->id})...");

            try {
                // Verificar se precisa renovar
                $expirationDate = new \DateTime($user->google_calendar_channel_expiration);
                $now            = new \DateTime();
                $interval       = $now->diff($expirationDate);

                if ($interval->days <= 5) {
                    $this->info("Webhook para o usuário {$user->id} expira em {$interval->days} dias. Renovando...");

                    // Renovar o webhook
                    $result = $calendarService->renewPushNotifications($user, $webhookUrl);

                    if ($result) {
                        $this->info("Webhook renovado com sucesso para o usuário {$user->id}.");
                        $renewedCount++;
                    } else {
                        $this->error("Falha ao renovar webhook para o usuário {$user->id}.");
                    }
                } else {
                    $this->info("Webhook para o usuário {$user->id} expira em {$interval->days} dias. Não precisa renovar ainda.");
                }
            } catch (\Exception $e) {
                $this->error("Erro ao processar usuário {$user->id}: " . $e->getMessage());
                Log::channel('google_calendar')->error('Erro ao renovar webhook do Google Calendar: ', [
                    'user_id' => $user->id,
                    'error'   => $e->getMessage(),
                    'trace'   => $e->getTraceAsString(),
                ]);
            }
        }

        $this->info("Renovação de webhooks concluída. {$renewedCount} webhooks renovados.");

        return 0;
    }
}
