<?php

namespace App\Jobs;

use App\Models\{Alert, Appointment, User};
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Services\Tools\GoogleCalendar\CalendarServiceInterface;
use App\Traits\CacheableTrait;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\{InteractsWithQueue, SerializesModels};
use Illuminate\Support\Facades\{Cache, Log};

class UpdateGoogleCalendarEventJob implements ShouldQueue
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
        protected AuraCalendarEvent $calendar_event,
        protected User $user,
    ) {
    }

    /**
     * Execute the job.
     */
    public function handle(CalendarServiceInterface $calendarService): void
    {
        // Verificar se o calendar event ainda existe no banco de dados
        if (!AuraCalendarEvent::where('id', $this->calendar_event->id)->exists()) {
            Log::channel('google_calendar')->error('Erro ao atualizar evento no Google Calendar: calendar event não encontrado', [
                'calendar_event_id' => $this->calendar_event->id,
                'user_id'        => $this->user->id,
            ]);

            Alert::updateOrCreate([
                'user_id' => $this->user->id,
                'title'   => 'Erro ao sincronizar!',
                'is_read' => false,
            ], [
                'title'   => 'Erro ao sincronizar!',
                'message' => 'Houve um erro ao atualizar o evento no Google Calendar. O compromisso não foi encontrado.',
                'type'    => 'error',
            ]);

            return;
        }

        // Verificar se o appointment tem um event_id válido
        if (empty($this->calendar_event->event_id)) {
            Log::channel('google_calendar')->error('Erro ao atualizar evento no Google Calendar: Event ID não encontrado', [
                'calendar_event_id' => $this->calendar_event->id,
                'user_id'        => $this->user->id,
            ]);

            Alert::updateOrCreate([
                'user_id' => $this->user->id,
                'title'   => 'Erro ao sincronizar!',
                'is_read' => false,
            ], [
                'title'   => 'Erro ao sincronizar!',
                'message' => 'Houve um erro ao atualizar o evento no Google Calendar. O ID do evento não foi encontrado.',
                'type'    => 'error',
            ]);

            return;
        }

        // Recarregar o appointment do banco de dados para garantir que temos os dados mais recentes
        $calendar_event = AuraCalendarEvent::with('patient')->find($this->calendar_event->id);

        if (!$calendar_event) {
            Log::channel('google_calendar')->error('Erro ao atualizar evento no Google Calendar: Appointment não encontrado após verificação', [
                'calendar_event_id' => $this->calendar_event->id,
                'user_id'        => $this->user->id,
            ]);

            Alert::updateOrCreate([
                'user_id' => $this->user->id,
                'title'   => 'Erro ao sincronizar!',
                'is_read' => false,
            ], [
                'title'   => 'Erro ao sincronizar!',
                'message' => 'Houve um erro ao atualizar o evento no Google Calendar. O compromisso não foi encontrado.',
                'type'    => 'error',
            ]);

            return;
        }

        try {
            $calendarService->updateEvent($calendar_event, $this->user);

            Log::channel('google_calendar')->info('Evento atualizado com sucesso no Google Calendar', [
                'calendar_event_id' => $calendar_event->id,
                'user_id'        => $this->user->id,
                'event_id'       => $calendar_event->event_id,
            ]);

        } catch (\Exception $e) {
            Log::channel('google_calendar')->error('Erro ao atualizar evento no Google Calendar', [
                'calendar_event_id' => $calendar_event->id,
                'user_id'        => $this->user->id,
                'event_id'       => $calendar_event->event_id,
                'error'          => $e->getMessage(),
                'trace'          => $e->getTraceAsString(),
            ]);

            Alert::updateOrCreate([
                'user_id' => $this->user->id,
                'title'   => 'Erro ao sincronizar!',
                'is_read' => false,
            ], [
                'title'   => 'Erro ao sincronizar!',
                'message' => 'Houve um erro ao atualizar o evento no Google Calendar. Por favor, tente novamente mais tarde.',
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
        Log::channel('google_calendar')->error('Falha definitiva ao atualizar evento no Google Calendar', [
            'user'        => $this->user->id,
            'appointment' => $this->calendar_event->id,
            'error'       => $exception->getMessage(),
            'trace'       => $exception->getTraceAsString(),
        ]);

        Alert::updateOrCreate([
            'user_id' => $this->user->id,
            'title'   => 'Erro ao sincronizar!',
            'is_read' => false,
        ], [
            'title'   => 'Erro ao sincronizar!',
            'message' => 'Não foi possível atualizar o evento no Google Calendar após várias tentativas. Por favor, verifique suas configurações.',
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
