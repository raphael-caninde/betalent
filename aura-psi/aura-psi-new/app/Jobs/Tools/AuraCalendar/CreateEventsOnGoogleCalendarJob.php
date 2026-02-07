<?php

namespace App\Jobs\Tools\AuraCalendar;

use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\User;
use App\Services\Tools\GoogleCalendar\CalendarServiceInterface;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\{InteractsWithQueue, SerializesModels};
use Illuminate\Support\Facades\Log;

class CreateEventsOnGoogleCalendarJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    /**
     * The calendar event ID to sync to Google Calendar.
     */
    protected int $calendarEventId;

    /**
     * The user ID who owns the calendar event.
     */
    protected int $userId;

    /**
     * Create a new job instance.
     */
    public function __construct(AuraCalendarEvent $calendarEvent, User $user)
    {
        $this->calendarEventId = $calendarEvent->id;
        $this->userId          = $user->id;
    }

    /**
     * Execute the job.
     */
    public function handle(CalendarServiceInterface $calendarService): void
    {
        try {
            // Retrieve the models from the database with retries
            $calendarEvent = $this->findCalendarEventWithRetry();
            $user          = User::findOrFail($this->userId);

            Log::channel('google_calendar')->info('Iniciando sincronização do evento com Google Calendar', [
                'calendar_event_id' => $calendarEvent->id,
                'user_id'           => $user->id,
                'patient_name'      => $calendarEvent->patient->name,
            ]);

            $success = $calendarService->createEvent($calendarEvent, $user);

            if ($success) {
                Log::channel('google_calendar')->info('Evento sincronizado com sucesso no Google Calendar', [
                    'calendar_event_id' => $calendarEvent->id,
                    'user_id'           => $user->id,
                ]);
            } else {
                Log::channel('google_calendar')->warning('Falha ao sincronizar evento no Google Calendar', [
                    'calendar_event_id' => $calendarEvent->id,
                    'user_id'           => $user->id,
                ]);

                $this->fail('Falha ao sincronizar evento no Google Calendar');
            }

        } catch (\Exception $e) {
            Log::channel('google_calendar')->error('Erro crítico ao sincronizar evento com Google Calendar', [
                'calendar_event_id' => $this->calendarEventId,
                'user_id'           => $this->userId,
                'error'             => $e->getMessage(),
                'trace'             => $e->getTraceAsString(),
            ]);

            $this->fail($e);
        }
    }

    /**
     * Find the calendar event with retry logic to handle timing issues
     */
    private function findCalendarEventWithRetry(): AuraCalendarEvent
    {
        $maxAttempts = 3;
        $attempt     = 1;

        while ($attempt <= $maxAttempts) {
            $calendarEvent = AuraCalendarEvent::with('patient')->find($this->calendarEventId);

            if ($calendarEvent) {
                return $calendarEvent;
            }

            Log::channel('google_calendar')->warning("Calendar event {$this->calendarEventId} not found, attempt {$attempt}/{$maxAttempts}");

            if ($attempt < $maxAttempts) {
                // Wait a bit before retrying (exponential backoff)
                sleep($attempt);
                $attempt++;
            } else {
                throw new ModelNotFoundException(
                    "No query results for model [" . AuraCalendarEvent::class . "] {$this->calendarEventId} after {$maxAttempts} attempts"
                );
            }
        }

        // This should never be reached, but just in case
        throw new ModelNotFoundException(
            "No query results for model [" . AuraCalendarEvent::class . "] {$this->calendarEventId}"
        );
    }
}
