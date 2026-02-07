<?php

namespace App\Services\Tools\GoogleCalendar;

use App\Models\{Alert, Tools\AuraCalendar\Events\AuraCalendarEvent, User};
use Google\Service\Calendar;
use Google\Service\Calendar\Event;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class EventSyncService
{
    public function __construct(
        private GoogleClientManager $clientManager
    ) {}

    public function syncRecentEvents(User $user): bool
    {
        try {
            $client     = $this->clientManager->getGoogleClient($user);
            $service    = new Calendar($client);
            $calendarId = "primary";

            $optParams = [
                'maxResults'   => 50,
                'orderBy'      => 'startTime',
                'singleEvents' => true,
                'timeMin'      => date('c'),
                'showDeleted'  => false,
                'eventTypes'   => 'default',
            ];

            $results = $service->events->listEvents($calendarId, $optParams);
            $events  = $results->getItems();

            if (empty($events)) {
                Log::channel('google_calendar')->info('Nenhum evento recente encontrado para sincronizar', [
                    'user_id' => $user->id,
                ]);

                return true;
            }

            Log::channel('google_calendar')->info('Sincronizando ' . count($events) . ' eventos recentes', [
                'user_id' => $user->id,
                'events'  => $events,
            ]);

            $updatedCount = $this->processEventsForSync($events, $user);

            if ($updatedCount > 0) {
                Alert::create([
                    'user_id' => $user->id,
                    'title'   => 'Sessões atualizadas',
                    'message' => "{$updatedCount} sessões foram sincronizadas do Google Calendar.",
                    'type'    => 'info',
                    'is_read' => false,
                ]);

                app(CalendarCacheService::class)->cleanCache($user->id);
            }

            $this->cleanOrphanedCalendarEvents($events, $user);

            return true;
        } catch (\Exception $e) {
            Log::channel('google_calendar')->error('Erro ao sincronizar eventos recentes: ', [
                'user_id' => $user->id,
                'error'   => $e->getMessage(),
                'trace'   => $e->getTraceAsString(),
            ]);

            return false;
        }
    }

    private function processEventsForSync(array $events, User $user): int
    {
        $updatedCount = 0;

        foreach ($events as $event) {
            $eventId = $event->getId();

            // Check if this event was recently deleted from Aura
            // If so, skip syncing it (don't recreate it)
            $cacheKey = "deleted_event_{$user->id}_{$eventId}";
            if (Cache::has($cacheKey)) {
                Log::channel('google_calendar')->info('Evento foi deletado da Aura, ignorando sincronização', [
                    'event_id' => $eventId,
                    'user_id'  => $user->id,
                ]);

                Cache::forget($cacheKey);
                continue;
            }

            Log::channel('google_calendar')->info('Processing event for sync', [
                'event_id'   => $eventId,
                'summary'    => $event->getSummary(),
                'start_time' => $event->getStart()?->getDateTime(),
                'user_id'    => $user->id,
            ]);

            // First, try to find by event_id (direct match)
            $calendarEvent = $this->findCalendarEventById($eventId, $user->id);

            // If not found by event_id, try alternative matching strategies
            if (!$calendarEvent) {
                $calendarEvent = $this->findCalendarEventByAlternativeMatching($event, $user->id);

                if ($calendarEvent) {
                    Log::channel('google_calendar')->info('Event ID changed - updating stored event_id', [
                        'old_event_id'      => $calendarEvent->event_id,
                        'new_event_id'      => $eventId,
                        'calendar_event_id' => $calendarEvent->id,
                    ]);

                    // Update the event_id to the new Google Calendar event ID
                    $calendarEvent->update(['event_id' => $eventId]);
                }
            }

            if ($calendarEvent && $this->updateAuraCalendarEventFromEvent($calendarEvent, $event, $user)) {
                $updatedCount++;
            }
        }

        return $updatedCount;
    }

    private function updateAuraCalendarEventFromEvent(AuraCalendarEvent $calendarEvent, Event $event, User $user): bool
    {
        try {
            $start = $event->getStart();
            $end   = $event->getEnd();

            if ($start && $start->getDateTime()) {
                $startDateTime = new \DateTime($start->getDateTime());
                $date          = $startDateTime->format('Y-m-d');
                $startTime     = $startDateTime->format('H:i');

                if ($end && $end->getDateTime()) {
                    $endDateTime = new \DateTime($end->getDateTime());
                    $startCarbon = Carbon::parse($startDateTime->format('Y-m-d H:i:s'));
                    $endCarbon   = Carbon::parse($endDateTime->format('Y-m-d H:i:s'));

                    $duration = $startCarbon->diffInMinutes($endCarbon);

                    if ($this->hasCalendarEventChanged($calendarEvent, $date, $startTime, $duration)) {
                        $this->updateCalendarEventData($calendarEvent, $date, $startTime, $duration, $event);

                        return true;
                    }

                    return false;
                }
            }

            return false;
        } catch (\Exception $e) {
            Log::channel('google_calendar')->error('Erro ao atualizar AuraCalendarEvent a partir do evento: ', [
                'calendar_event_id' => $calendarEvent->id,
                'event_id'          => $event->getId(),
                'error'             => $e->getMessage(),
            ]);

            return false;
        }
    }

    private function hasCalendarEventChanged(AuraCalendarEvent $calendarEvent, string $date, string $startTime, int $duration): bool
    {
        return $calendarEvent->date->format('Y-m-d') != $date ||
            $calendarEvent->time != $startTime ||
            $calendarEvent->duration != $duration;
    }

    private function updateCalendarEventData(AuraCalendarEvent $calendarEvent, string $date, string $startTime, int $duration, Event $event): void
    {
        $calendarEvent->update([
            'date'       => $date,
            'time'       => $startTime,
            'duration'   => $duration,
            'event_link' => $event->getHtmlLink(),
            'event_id'   => $event->id,
        ]);

        $calendarEvent->refresh();

        Log::channel('google_calendar')->info('AuraCalendarEvent atualizado com informações do Google Calendar', [
            'calendar_event_id' => $calendarEvent->id,
            'event_id'          => $calendarEvent->event_id,
            'date'              => $date,
            'time'              => $startTime,
            'duration'          => $duration,
        ]);
    }

    private function cleanOrphanedCalendarEvents(array $events, User $user): void
    {
        $localCalendarEvents = AuraCalendarEvent::where('user_id', $user->id)
            ->whereNotNull('event_id')
            ->get();

        $googleEventIds = collect($events)->pluck('id')->toArray();

        foreach ($localCalendarEvents as $calendarEvent) {
            if (!in_array($calendarEvent->event_id, $googleEventIds)) {
                // Before deleting, try to see if this event exists with a different ID
                $stillExistsWithDifferentId = false;

                foreach ($events as $googleEvent) {
                    if ($this->eventsMatch($calendarEvent, $googleEvent)) {
                        $stillExistsWithDifferentId = true;
                        Log::channel('google_calendar')->info('Event found with different ID, not deleting', [
                            'calendar_event_id' => $calendarEvent->id,
                            'old_event_id'      => $calendarEvent->event_id,
                            'new_event_id'      => $googleEvent->getId(),
                        ]);

                        break;
                    }
                }

                // Only delete if we're confident the event doesn't exist anymore
                if (!$stillExistsWithDifferentId && $this->shouldDeleteOrphanedEvent($calendarEvent)) {
                    // Mark this event as being deleted by sync (not by user)
                    // This prevents the Observer from trying to delete it from Google again
                    $cacheKey = "sync_deleting_{$user->id}_{$calendarEvent->event_id}";
                    Cache::put($cacheKey, true, now()->addMinutes(1));

                    $calendarEvent->delete();

                    Log::channel('google_calendar')->info('AuraCalendarEvent órfão deletado', [
                        'id'       => $calendarEvent->id,
                        'event_id' => $calendarEvent->event_id,
                    ]);
                }
            }
        }
    }

    /**
     * Check if a local calendar event matches a Google Calendar event
     * Used to detect events that have changed IDs
     */
    private function eventsMatch(AuraCalendarEvent $localEvent, Event $googleEvent): bool
    {
        $start = $googleEvent->getStart();
        $end   = $googleEvent->getEnd();

        if (!$start || !$start->getDateTime() || !$end || !$end->getDateTime()) {
            return false;
        }

        try {
            $startDateTime = new \DateTime($start->getDateTime());
            $endDateTime   = new \DateTime($end->getDateTime());
            $date          = $startDateTime->format('Y-m-d');
            $time          = $startDateTime->format('H:i');
            $startCarbon   = Carbon::parse($startDateTime->format('Y-m-d H:i:s'));
            $endCarbon     = Carbon::parse($endDateTime->format('Y-m-d H:i:s'));
            $duration      = $startCarbon->diffInMinutes($endCarbon);

            // Check if date, time, and duration match
            $dateMatches     = $localEvent->date->format('Y-m-d') === $date;
            $timeMatches     = $localEvent->time === $time;
            $durationMatches = $localEvent->duration == $duration;

            // Also check if patient name matches (if available)
            $patientMatches = true;
            $summary        = $googleEvent->getSummary();

            if ($summary && $localEvent->patient) {
                $patientMatches = str_contains($summary, $localEvent->patient->name) ||
                    str_contains($localEvent->patient->name, $summary);
            }

            return $dateMatches && $timeMatches && $durationMatches && $patientMatches;
        } catch (\Exception $e) {
            Log::channel('google_calendar')->error('Error matching events', [
                'error'             => $e->getMessage(),
                'calendar_event_id' => $localEvent->id,
            ]);

            return false;
        }
    }

    /**
     * Determine if an orphaned event should be deleted
     * Be conservative - only delete if we're sure it's orphaned
     */
    private function shouldDeleteOrphanedEvent(AuraCalendarEvent $calendarEvent): bool
    {
        // Don't delete recently created events (within last 10 minutes)
        // They might just be in the process of syncing
        $recentThreshold = Carbon::now()->subMinutes(10);

        if ($calendarEvent->created_at >= $recentThreshold || $calendarEvent->updated_at >= $recentThreshold) {
            Log::channel('google_calendar')->info('Not deleting recent event', [
                'calendar_event_id' => $calendarEvent->id,
                'created_at'        => $calendarEvent->created_at,
                'updated_at'        => $calendarEvent->updated_at,
            ]);

            return false;
        }

        return true;
    }

    public function updateAuraCalendarEventFromGoogleEvent(string $eventId, User $user): bool
    {
        try {
            $client     = $this->clientManager->getGoogleClient($user);
            $service    = new Calendar($client);
            $calendarId = "primary";

            // Get the specific event from Google Calendar
            $googleEvent = $service->events->get($calendarId, $eventId);

            if (!$googleEvent) {
                Log::channel('google_calendar')->warning('Evento não encontrado no Google Calendar', [
                    'event_id' => $eventId,
                    'user_id'  => $user->id,
                ]);

                return false;
            }

            // First, try to find by event_id (direct match)
            $calendarEvent = $this->findCalendarEventById($eventId, $user->id);

            // If not found by event_id, try alternative matching strategies
            if (!$calendarEvent) {
                $calendarEvent = $this->findCalendarEventByAlternativeMatching($googleEvent, $user->id);

                if ($calendarEvent) {
                    Log::channel('google_calendar')->info('Event ID changed in single event update - updating stored event_id', [
                        'old_event_id'      => $calendarEvent->event_id,
                        'new_event_id'      => $eventId,
                        'calendar_event_id' => $calendarEvent->id,
                    ]);

                    // Update the event_id to the new Google Calendar event ID
                    $calendarEvent->update(['event_id' => $eventId]);
                }
            }

            if (!$calendarEvent) {
                Log::channel('google_calendar')->warning('AuraCalendarEvent não encontrado para o evento do Google', [
                    'event_id' => $eventId,
                    'user_id'  => $user->id,
                ]);

                return false;
            }

            Log::channel('google_calendar')->info('Atualizando AuraCalendarEvent a partir do evento do Google', [
                'calendar_event_id' => $calendarEvent->id,
                'event_id'          => $eventId,
                'user_id'           => $user->id,
            ]);

            // Update the AuraCalendarEvent with Google event data
            return $this->updateAuraCalendarEventFromEvent($calendarEvent, $googleEvent, $user);
        } catch (\Exception $e) {
            Log::channel('google_calendar')->error('Erro ao atualizar AuraCalendarEvent a partir do evento do Google: ', [
                'event_id' => $eventId,
                'user_id'  => $user->id,
                'error'    => $e->getMessage(),
                'trace'    => $e->getTraceAsString(),
            ]);

            return false;
        }
    }

    /**
     * Find calendar event by event_id
     */
    private function findCalendarEventById(string $eventId, int $userId): ?AuraCalendarEvent
    {
        return AuraCalendarEvent::where('event_id', $eventId)
            ->where('user_id', $userId)
            ->first();
    }

    /**
     * Find calendar event by alternative matching (date, time, duration, patient)
     * This is used when event_id doesn't match but the event might be the same
     */
    private function findCalendarEventByAlternativeMatching(Event $googleEvent, int $userId): ?AuraCalendarEvent
    {
        $start = $googleEvent->getStart();
        $end   = $googleEvent->getEnd();

        if (!$start || !$start->getDateTime() || !$end || !$end->getDateTime()) {
            return null;
        }

        try {
            $startDateTime = new \DateTime($start->getDateTime());
            $endDateTime   = new \DateTime($end->getDateTime());
            $date          = $startDateTime->format('Y-m-d');
            $time          = $startDateTime->format('H:i');
            $startCarbon   = Carbon::parse($startDateTime->format('Y-m-d H:i:s'));
            $endCarbon     = Carbon::parse($endDateTime->format('Y-m-d H:i:s'));
            $duration      = $startCarbon->diffInMinutes($endCarbon);

            // Try to find a matching event that was recently created (within the last 5 minutes)
            // and doesn't have a matching event_id but matches other criteria
            $recentTimeThreshold = Carbon::now()->subMinutes(5);

            $query = AuraCalendarEvent::where('user_id', $userId)
                ->where('date', $date)
                ->where('time', $time)
                ->where('duration', $duration)
                ->where('sync_google_calendar', true)
                ->where('updated_at', '>=', $recentTimeThreshold);

            // If we have a summary/title, try to match by patient name
            $summary = $googleEvent->getSummary();

            if ($summary) {
                // Try to extract patient name from the title
                // The title format is usually just the patient name or "{patient_name}"
                $patientName = trim($summary);

                $query->whereHas('patient', function ($q) use ($patientName) {
                    $q->where('name', 'LIKE', '%' . $patientName . '%')
                        ->orWhere('name', $patientName);
                });
            }

            $potentialMatches = $query->get();

            Log::channel('google_calendar')->info('Alternative matching search results', [
                'date'              => $date,
                'time'              => $time,
                'duration'          => $duration,
                'summary'           => $summary,
                'potential_matches' => $potentialMatches->count(),
                'user_id'           => $userId,
            ]);

            // Return the first match, but prefer events without event_id set (newly created)
            $eventWithoutId = $potentialMatches->whereNull('event_id')->first();

            if ($eventWithoutId) {
                return $eventWithoutId;
            }

            // If no event without ID, return any match but log this as potentially problematic
            $firstMatch = $potentialMatches->first();

            if ($firstMatch) {
                Log::channel('google_calendar')->warning('Found alternative match but it already has event_id', [
                    'existing_event_id' => $firstMatch->event_id,
                    'new_event_id'      => $googleEvent->getId(),
                    'calendar_event_id' => $firstMatch->id,
                ]);
            }

            return $firstMatch;
        } catch (\Exception $e) {
            Log::channel('google_calendar')->error('Error in alternative matching', [
                'error'   => $e->getMessage(),
                'user_id' => $userId,
            ]);

            return null;
        }
    }
}
