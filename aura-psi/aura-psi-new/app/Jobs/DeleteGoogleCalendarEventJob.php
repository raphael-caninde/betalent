<?php

namespace App\Jobs;

use App\Models\{Alert, User};
use App\Services\Tools\GoogleCalendar\CalendarServiceInterface;
use App\Traits\CacheableTrait;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\{InteractsWithQueue, SerializesModels};
use Illuminate\Support\Facades\{Cache, Log};

class DeleteGoogleCalendarEventJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use SerializesModels;
    use Queueable;
    use CacheableTrait;

    /**
     * O número de vezes que o job pode ser tentado.
     *
     * @var int
     */
    public $tries = 3;

    /**
     * O número de segundos para esperar antes de tentar novamente o job.
     *
     * @var int
     */
    public $backoff = 60;

    /**
     * Cria uma nova instância do job.
     */
    public function __construct(
        protected string $eventId,
        protected User $user,
    ) {
    }

    /**
     * Execute the job.
     */
    public function handle(CalendarServiceInterface $calendarService): void
    {
        // Verificar se o eventId é válido
        if (empty($this->eventId)) {
            Log::channel('google_calendar')->error('Erro ao deletar evento no Google Calendar: Event ID vazio', [
                'user_id' => $this->user->id,
            ]);

            Alert::updateOrCreate([
                'user_id' => $this->user->id,
                'title'   => 'Erro ao sincronizar!',
                'is_read' => false,
            ], [
                'title'   => 'Erro ao sincronizar!',
                'message' => 'Houve um erro ao deletar o evento no Google Calendar. O ID do evento não foi encontrado.',
                'type'    => 'error',
            ]);

            return;
        }

        try {
            Log::channel('google_calendar')->info('Tentando deletar evento no Google Calendar', [
                'event_id' => $this->eventId,
                'user_id'  => $this->user->id,
            ]);

            $result = $calendarService->deleteEvent($this->eventId, $this->user);

            if ($result) {
                Log::channel('google_calendar')->info('Evento deletado com sucesso no Google Calendar', [
                    'event_id' => $this->eventId,
                    'user_id'  => $this->user->id,
                ]);
            } else {
                Log::channel('google_calendar')->warning('Falha ao deletar evento no Google Calendar', [
                    'event_id' => $this->eventId,
                    'user_id'  => $this->user->id,
                ]);

                Alert::updateOrCreate([
                    'user_id' => $this->user->id,
                    'title'   => 'Aviso de sincronização',
                    'is_read' => false,
                ], [
                    'title'   => 'Aviso de sincronização',
                    'message' => 'Houve um problema ao deletar o evento no Google Calendar. O evento pode já ter sido removido.',
                    'type'    => 'warning',
                ]);
            }
        } catch (\Exception $e) {
            Log::channel('google_calendar')->error('Erro ao deletar evento no Google Calendar', [
                'event_id' => $this->eventId,
                'user_id'  => $this->user->id,
                'error'    => $e->getMessage(),
                'trace'    => $e->getTraceAsString(),
            ]);

            Alert::updateOrCreate([
                'user_id' => $this->user->id,
                'title'   => 'Erro ao sincronizar!',
                'is_read' => false,
            ], [
                'title'   => 'Erro ao sincronizar!',
                'message' => 'Houve um erro ao deletar o evento no Google Calendar. Por favor, tente novamente mais tarde.',
                'type'    => 'error',
            ]);

            // Relançar a exceção para que o job possa ser tentado novamente
            throw $e;
        }
    }

    /**
     * Manipula uma falha no job.
     */
    public function failed(\Throwable $exception): void
    {
        Log::channel('google_calendar')->error('Falha definitiva ao deletar evento no Google Calendar', [
            'user'    => $this->user->id,
            'eventId' => $this->eventId,
            'error'   => $exception->getMessage(),
            'trace'   => $exception->getTraceAsString(),
        ]);

        Alert::updateOrCreate([
            'user_id' => $this->user->id,
            'title'   => 'Erro ao sincronizar!',
            'is_read' => false,
        ], [
            'title'   => 'Erro ao sincronizar!',
            'message' => 'Não foi possível deletar o evento no Google Calendar após várias tentativas. Por favor, verifique suas configurações.',
            'type'    => 'error',
        ]);

        $this->cleanCache();
    }

    /**
     * Limpa o cache relacionado ao usuário.
     */
    public function cleanCache()
    {
        $cacheKey = $this->getCacheKeyAlerts($this->user->id);
        Cache::forget($cacheKey);
    }
}
