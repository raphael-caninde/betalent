<?php

namespace App\Jobs\Tools\AuraCalendar;

use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\User;
use App\Services\Tools\GoogleCalendar\CalendarServiceInterface;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\{InteractsWithQueue, SerializesModels};
use Illuminate\Support\Facades\Log;

class UpdateEventsOnGoogleCalendarJob implements ShouldQueue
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
    public function __construct(AuraCalendarEvent $calendarEvent, string $userId)
    {
        $this->calendarEventId = $calendarEvent->id;
        $this->userId          = $userId;
    }

    /**
     * Execute the job.
     */
    public function handle(CalendarServiceInterface $calendarService): void
    {
        // Log the job start
        Log::channel('google_calendar')->info('Iniciando job de atualização de evento no Google Calendar', [
            'calendar_event_id' => $this->calendarEventId,
            'user_id'           => $this->userId,
        ]);
        
        try {
            // Retrieve the models from the database with retries
            $calendarEvent = $this->findCalendarEventWithRetry();
            $user          = User::findOrFail($this->userId);

            Log::channel('google_calendar')->info('Iniciando atualização do evento no Google Calendar', [
                'calendar_event_id' => $calendarEvent->id,
                'user_id'           => $user->id,
                'patient_name'      => $calendarEvent->patient->name,
            ]);

            $success = $calendarService->updateEvent($calendarEvent, $user);

            if ($success) {
                Log::channel('google_calendar')->info('Evento atualizado com sucesso no Google Calendar', [
                    'calendar_event_id' => $calendarEvent->id,
                    'user_id'           => $user->id,
                ]);
            } else {
                Log::channel('google_calendar')->warning('Falha ao atualizar evento no Google Calendar', [
                    'calendar_event_id' => $calendarEvent->id,
                    'user_id'           => $user->id,
                ]);

                $this->fail('Falha ao atualizar evento no Google Calendar');
            }

        } catch (\Exception $e) {
            Log::channel('google_calendar')->error('Erro crítico ao atualizar evento no Google Calendar', [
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
                throw new \Illuminate\Database\Eloquent\ModelNotFoundException(
                    "No query results for model [" . AuraCalendarEvent::class . "] {$this->calendarEventId} after {$maxAttempts} attempts"
                );
            }
        }

        // This should never be reached, but just in case
        throw new \Illuminate\Database\Eloquent\ModelNotFoundException(
            "No query results for model [" . AuraCalendarEvent::class . "] {$this->calendarEventId}"
        );
    }
}
