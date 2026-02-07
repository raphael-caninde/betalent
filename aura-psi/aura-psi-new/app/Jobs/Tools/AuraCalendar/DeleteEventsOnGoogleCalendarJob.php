<?php

namespace App\Jobs\Tools\AuraCalendar;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use App\Services\Tools\GoogleCalendar\CalendarService;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;

class DeleteEventsOnGoogleCalendarJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable;

    /**
     * The Aura Calendar event ID.
     */
    protected int $auraEventId;

    /**
     * The Google Calendar event ID.
     */
    protected ?string $googleEventId;

    /**
     * The user ID who owns the calendar event.
     */
    protected int $userId;

    /**
     * Create a new job instance.
     */
    public function __construct(AuraCalendarEvent $calendarEvent, User $user)
    {
        $this->auraEventId   = $calendarEvent->id;
        $this->googleEventId = $calendarEvent->event_id;
        $this->userId        = $user->id;
    }

    /**
     * Execute the job.
     */
    public function handle(CalendarService $service): void
    {
        Log::channel('google_calendar')->info('Job DeleteEventsOnGoogleCalendarJob iniciado', [
            'aura_event_id'   => $this->auraEventId,
            'google_event_id' => $this->googleEventId,
            'user_id'         => $this->userId,
        ]);

        try {
            $user = User::findOrFail($this->userId);

            if (empty($this->googleEventId)) {
                Log::channel('google_calendar')->warning('Evento não possui event_id do Google Calendar', [
                    'aura_event_id' => $this->auraEventId,
                    'event_id'      => $this->googleEventId,
                    'user_id'       => $user->id,
                ]);

                return;
            }

            // Mark this event as intentionally deleted in cache
            // This prevents the webhook from recreating it
            $cacheKey = "deleted_event_{$user->id}_{$this->googleEventId}";
            Cache::put($cacheKey, true, now()->addMinutes(5));

            Log::channel('google_calendar')->info('Marcando evento como deletado no cache', [
                'cache_key'       => $cacheKey,
                'aura_event_id'   => $this->auraEventId,
                'google_event_id' => $this->googleEventId,
            ]);

            // Pass the GOOGLE event_id, not the Aura event id
            $deleted = $service->deleteEvent($this->googleEventId, $user->id);

            if ($deleted) {
                Log::channel('google_calendar')->info('Evento deletado do Google Calendar com sucesso', [
                    'aura_event_id'   => $this->auraEventId,
                    'google_event_id' => $this->googleEventId,
                    'user_id'         => $user->id,
                ]);
            }
        } catch (\Exception $e) {
            Log::channel('google_calendar')->error('Erro ao deletar evento do Google Calendar', [
                'aura_event_id'   => $this->auraEventId,
                'google_event_id' => $this->googleEventId ?? null,
                'user_id'         => $this->userId,
                'error'           => $e->getMessage(),
                'trace'           => $e->getTraceAsString(),
            ]);
        }
    }
}
