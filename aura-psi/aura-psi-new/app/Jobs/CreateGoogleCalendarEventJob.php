<?php

namespace App\Jobs;

use App\Models\{Alert, User};
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Services\Tools\GoogleCalendar\{CalendarServiceInterface};
use App\Traits\CacheableTrait;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\{ShouldQueue};
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\{InteractsWithQueue, SerializesModels};
use Illuminate\Support\Facades\{Cache, Log};

class CreateGoogleCalendarEventJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;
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
        protected AuraCalendarEvent $calendarEvent,
        protected User $user,
        protected bool $meetConference
    ) {
    }

    /**
     * Executa o job.
     */
    public function handle(CalendarServiceInterface $calendarService): void
    {
        Log::channel('google_calendar')->info('Iniciando criação de evento no Google Calendar', [
            'calendar_event_id' => $this->calendarEvent->id,
            'user_id'           => $this->user->id,
            'meet_conference'   => $this->meetConference,
        ]);

        // Verificar se o calendar event ainda existe no banco de dados
        if (!AuraCalendarEvent::where('id', $this->calendarEvent->id)->exists()) {
            Log::channel('google_calendar')->error('Erro ao criar evento no Google Calendar: AuraCalendarEvent não encontrado', [
                'calendar_event_id' => $this->calendarEvent->id,
                'user_id'           => $this->user->id,
            ]);

            Alert::updateOrCreate([
                'user_id' => $this->user->id,
                'title'   => 'Erro ao sincronizar!',
                'is_read' => false,
            ], [
                'title'   => 'Erro ao sincronizar!',
                'message' => 'Houve um erro ao sincronizar suas sessões com o Google Calendar. O evento não foi encontrado.',
                'type'    => 'error',
            ]);

            return;
        }

        // Verificar se o calendar event já tem um event_id (já foi sincronizado)
        if (!empty($this->calendarEvent->event_id)) {
            Log::channel('google_calendar')->warning('Tentativa de criar evento duplicado no Google Calendar', [
                'calendar_event_id' => $this->calendarEvent->id,
                'user_id'           => $this->user->id,
                'event_id'          => $this->calendarEvent->event_id,
            ]);

            // Não criar um alerta para o usuário, apenas registrar no log
            return;
        }

        // Recarregar o calendar event do banco de dados para garantir que temos os dados mais recentes
        $calendarEvent = AuraCalendarEvent::with('patient')->find($this->calendarEvent->id);

        if (!$calendarEvent) {
            Log::channel('google_calendar')->error('Erro ao criar evento no Google Calendar: AuraCalendarEvent não encontrado após verificação', [
                'calendar_event_id' => $this->calendarEvent->id,
                'user_id'           => $this->user->id,
            ]);

            Alert::updateOrCreate([
                'user_id' => $this->user->id,
                'title'   => 'Erro ao sincronizar!',
                'is_read' => false,
            ], [
                'title'   => 'Erro ao sincronizar!',
                'message' => 'Houve um erro ao sincronizar suas sessões com o Google Calendar. O evento não foi encontrado.',
                'type'    => 'error',
            ]);

            return;
        }

        // Verificar se o calendar event tem um paciente associado
        if (!$calendarEvent->patient) {
            Log::channel('google_calendar')->error('Erro ao criar evento no Google Calendar: Paciente não encontrado', [
                'calendar_event_id' => $calendarEvent->id,
                'user_id'           => $this->user->id,
            ]);

            Alert::updateOrCreate([
                'user_id' => $this->user->id,
                'title'   => 'Erro ao sincronizar!',
                'is_read' => false,
            ], [
                'title'   => 'Erro ao sincronizar!',
                'message' => 'Houve um erro ao sincronizar suas sessões com o Google Calendar. O paciente não foi encontrado.',
                'type'    => 'error',
            ]);

            return;
        }

        try {
            $result = $calendarService->createEvent($calendarEvent, $this->user, $this->meetConference);

            if ($result) {
                Log::channel('google_calendar')->info('Evento criado com sucesso no Google Calendar', [
                    'calendar_event_id' => $calendarEvent->id,
                    'user_id'           => $this->user->id,
                    'event_id'          => $calendarEvent->event_id,
                    'meet_url'          => $calendarEvent->meet_url,
                ]);
            } else {
                Log::channel('google_calendar')->warning('Falha ao criar evento no Google Calendar', [
                    'calendar_event_id' => $calendarEvent->id,
                    'user_id'           => $this->user->id,
                ]);

                Alert::updateOrCreate([
                    'user_id' => $this->user->id,
                    'title'   => 'Erro ao sincronizar!',
                    'is_read' => false,
                ], [
                    'title'   => 'Erro ao sincronizar!',
                    'message' => 'Houve um erro ao sincronizar suas sessões com o Google Calendar. Por favor, verifique suas configurações.',
                    'type'    => 'error',
                ]);
            }
        } catch (\Exception $e) {
            Log::channel('google_calendar')->error('Erro ao criar evento no Google Calendar', [
                'calendar_event_id' => $calendarEvent->id,
                'user_id'           => $this->user->id,
                'error'             => $e->getMessage(),
                'trace'             => $e->getTraceAsString(),
            ]);

            Alert::updateOrCreate([
                'user_id' => $this->user->id,
                'title'   => 'Erro ao sincronizar!',
                'is_read' => false,
            ], [
                'title'   => 'Erro ao sincronizar!',
                'message' => 'Houve um erro ao sincronizar suas sessões com o Google Calendar. Por favor, tente novamente mais tarde.',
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
        Log::channel('google_calendar')->error('Falha definitiva ao criar evento no Google Calendar', [
            'calendar_event_id' => $this->calendarEvent->id,
            'user_id'           => $this->user->id,
            'error'             => $exception->getMessage(),
            'trace'             => $exception->getTraceAsString(),
        ]);

        Alert::updateOrCreate([
            'user_id' => $this->user->id,
            'title'   => 'Erro ao sincronizar!',
            'is_read' => false,
        ], [
            'title'   => 'Erro ao sincronizar!',
            'message' => 'Não foi possível sincronizar suas sessões com o Google Calendar após várias tentativas. Por favor, verifique suas configurações.',
            'type'    => 'error',
        ]);

        $this->cleanCache();
    }

    public function cleanCache()
    {
        $cacheKey = $this->getCacheKeyAlerts($this->calendarEvent->user_id);
        Cache::forget($cacheKey);
    }
}
