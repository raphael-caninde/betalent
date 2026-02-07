<?php

namespace App\Services\Tools\GoogleCalendar;

use App\Models\{Alert, User};
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use Google\Service\Calendar;
use Google\Service\Calendar\{ConferenceData, CreateConferenceRequest, Event, EventAttendee, EventDateTime};
use Illuminate\Support\Facades\Log;

readonly class GoogleEventService
{
    public function __construct(
        private GoogleClientManager $clientManager,
        private CalendarDateUtils   $dateUtils
    ) {}

    public function getCalendarEvents(User $user): array
    {
        try {
            $client = $this->clientManager->getGoogleClient($user);

            $service    = new Calendar($client);
            $calendarId = "primary";
            $setParams  = [
                'maxResults'   => 10,
                'orderBy'      => 'startTime',
                'singleEvents' => true,
                'timeMin'      => date('c'),
                'eventTypes'   => 'default',
            ];

            $result = $service->events->listEvents($calendarId, $setParams);

            return $result->getItems();
        } catch (\Exception $e) {
            Log::channel('google_calendar')->error('Erro ao buscar eventos do Google Calendar: ' . $e->getMessage());

            return [];
        }
    }

    public function createEventFromAuraCalendarEvent(AuraCalendarEvent $calendarEvent, User $user, bool $meet_conference = true): bool
    {
        Log::channel('google_calendar')->info("Criando evento no Google Calendar: AuraCalendarEvent {$calendarEvent->id}", [
            'calendar_event_id' => $calendarEvent->id,
            'user_id'           => $user->id,
            'meet_conference'   => $meet_conference,
        ]);

        try {
            if (!$calendarEvent->exists) {
                $this->createErrorAlert($user, 'Houve um erro ao sincronizar suas sessões com o Google Calendar.');

                return false;
            }

            if (!$this->hasValidTokens($user)) {
                $this->createErrorAlert($user, 'Você precisa autorizar o acesso ao Google Calendar antes de sincronizar suas sessões.');
                app(CalendarCacheService::class)->cleanCache($user->id);

                return false;
            }

            $client  = $this->clientManager->getGoogleClient($user);
            $service = new Calendar($client);
            $event   = $this->buildEventFromAuraCalendarEvent($calendarEvent, $user, $meet_conference);

            $createdEvent = $service->events->insert("primary", $event, [
                'conferenceDataVersion' => 1,
                'sendUpdates' => 'all'
            ]);

            $this->updateAuraCalendarEventWithGoogleData($calendarEvent, $createdEvent, $meet_conference);
            $this->createSuccessAlert($user, 'Tudo certo! suas sessões foram sincronizadas com o Google Calendar.');
            app(CalendarCacheService::class)->cleanCache($user->id);

            return true;
        } catch (\Exception $e) {
            $this->logAndHandleErrorForAuraEvent($e, 'criar evento', $calendarEvent, $user);

            return false;
        }
    }

    public function updateEventFromAuraCalendarEvent(AuraCalendarEvent $calendarEvent, User $user, bool $meet_conference = true): bool
    {
        try {
            if (!$calendarEvent->exists) {
                $this->createErrorAlert($user, 'Houve um erro ao atualizar a sessão no Google Calendar.');
                
                return false;
            }

            if (!$this->hasValidTokens($user)) {
                $this->createErrorAlert($user, 'Você precisa autorizar o acesso ao Google Calendar antes de sincronizar suas sessões.');
                app(CalendarCacheService::class)->cleanCache($user->id);

                return false;
            }

            Log::channel('google_calendar')->info("Atualizando evento no Google Calendar: AuraCalendarEvent {$calendarEvent->id}", [
                'aura_calendar_event_id' => $calendarEvent->id,
                'user_id'           => $user->id,
                'meet_conference'   => $meet_conference,
            ]);

            $client     = $this->clientManager->getGoogleClient($user);
            $service    = new Calendar($client);
            $calendarId = "primary";

            // Verifica se o evento existe no Google Calendar
            $existingEvent = null;
            $eventExistsInGoogle = false;
            
            if ($calendarEvent->event_id) {
                try {
                    $existingEvent = $service->events->get($calendarId, $calendarEvent->event_id);
                    $eventExistsInGoogle = true;
                    
                    Log::channel('google_calendar')->info("Evento encontrado no Google Calendar", [
                        'event_id' => $calendarEvent->event_id,
                    ]);
                } catch (\Google\Service\Exception $e) {
                    // Evento não encontrado no Google Calendar (erro 404)
                    if ($e->getCode() === 404) {
                        Log::channel('google_calendar')->warning("Evento não encontrado no Google Calendar, será criado um novo", [
                            'aura_calendar_event_id' => $calendarEvent->id,
                            'event_id' => $calendarEvent->event_id,
                        ]);
                        $eventExistsInGoogle = false;
                    } else {
                        // Outro tipo de erro, propaga a exceção
                        throw $e;
                    }
                }
            }

            // Se sync_google_calendar está ativo mas o evento não existe no Google, cria um novo
            if ($calendarEvent->shouldSyncWithGoogle() && !$eventExistsInGoogle) {
                Log::channel('google_calendar')->info("Criando novo evento no Google Calendar", [
                    'aura_calendar_event_id' => $calendarEvent->id,
                ]);
                
                // Chama a função de criação ao invés de atualização
                return $this->createEventFromAuraCalendarEvent($calendarEvent, $user, $meet_conference);
            }

            // Se o evento não tem sync ativo ou não foi encontrado, não prossegue
            if (!$eventExistsInGoogle) {
                $this->createErrorAlert($user, 'Evento não encontrado no Google Calendar.');
                Log::channel('google_calendar')->info("Evento não encontrado no Google Calendar", [
                    'aura_calendar_event_id' => $calendarEvent->id,
                    'google_calendar_event_id' => $calendarEvent->event_id ?? 'N/A'
                ]);

                return false;
            }

            // Continua com a atualização normal
            $event = $this->buildEventFromAuraCalendarEvent($calendarEvent, $user, $meet_conference);

            if ($existingEvent->getConferenceData()) {
                $event->setConferenceData($existingEvent->getConferenceData());
            } elseif ($meet_conference) {
                $this->addConferenceData($event);
            }

            $updatedEvent = $service->events->update($calendarId, $calendarEvent->event_id, $event, ['sendUpdates' => 'all']);
            $this->updateAuraCalendarEventWithGoogleData($calendarEvent, $updatedEvent, $meet_conference);
            $this->createSuccessAlert($user, 'Tudo certo! sua sessão foi atualizada no Google Calendar.');
            app(CalendarCacheService::class)->cleanCache($user->id);

            return true;
        } catch (\Exception $e) {
            $this->logAndHandleErrorForAuraEvent($e, 'atualizar evento', $calendarEvent, $user);

            return false;
        }
    }

    public function deleteEvent(string $eventId, string $userId): bool
    {
        try {
            $user       = User::findOrFail($userId);
            $client     = $this->clientManager->getGoogleClient($user);
            $service    = new Calendar($client);
            $calendarId = "primary";
            $service->events->delete($calendarId, $eventId);

            app(CalendarCacheService::class)->cleanCache($user->id);

            return true;
        } catch (\Exception $e) {
            Log::channel('google_calendar')->error('Erro ao deletar evento no Google Calendar: ', [
                'eventId' => $eventId,
                'user_id' => $user->id,
                'error'   => $e->getMessage(),
            ]);

            return false;
        }
    }

    private function buildEventFromAuraCalendarEvent(AuraCalendarEvent $calendarEvent, User $user, bool $meet_conference = false): Event
    {
        $event       = new Event();
        $title       = $calendarEvent->title ?: "{$calendarEvent->patient->name}";
        $description = $calendarEvent->description;

        $event->setSummary($title);
        $event->setDescription($description);

        $this->addAttendeesToEvent($calendarEvent->patient->email, $user, $event);

        $eventDate = $this->dateUtils->formatDateForGoogleCalendar($calendarEvent->date->format('Y-m-d'));
        $startTime = $calendarEvent->time;
        $endTime   = $this->dateUtils->calculateEndTime($calendarEvent->time, (int) $calendarEvent->duration);

        $this->setEventDateTime($event, $eventDate, $startTime, $endTime);

        if ($meet_conference) {
            $this->addConferenceData($event);
        }

        $event->setColorId('9');

        return $event;
    }

    private function addAttendeesToEvent(?string $email, User $user, Event $event): void
    {
        if ($email) {
            $event->setAttendees([
                new EventAttendee([
                    'displayName' => 'Sessão com ' . $user->name,
                    'email'       => $email,
                ]),
            ]);
        }
    }

    private function setEventDateTime(Event $event, string $date, string $startTime, string $endTime): void
    {
        $timezone        = 'America/Sao_Paulo';
        $appointmentDate = $this->dateUtils->formatDateForGoogleCalendar($date);

        Log::channel('google_calendar')->info('Data formatada para o Google Calendar:', [
            'original'  => $date,
            'formatada' => $appointmentDate,
        ]);

        $formattedStartTime = $this->dateUtils->ensureTimeFormat($startTime);
        $formattedEndTime   = $this->dateUtils->ensureTimeFormat($endTime);

        $event->setStart(new EventDateTime([
            'dateTime' => "{$appointmentDate}T{$formattedStartTime}",
            'timeZone' => $timezone,
        ]));
        $event->setEnd(new EventDateTime([
            'dateTime' => "{$appointmentDate}T{$formattedEndTime}",
            'timeZone' => $timezone,
        ]));
    }

    private function addConferenceData(Event $event): void
    {
        $conferenceData    = new ConferenceData();
        $conferenceRequest = new CreateConferenceRequest();
        $conferenceRequest->setRequestId(uniqid());
        $conferenceData->setCreateRequest($conferenceRequest);
        $event->setConferenceData($conferenceData);
    }

    private function updateAuraCalendarEventWithGoogleData(AuraCalendarEvent $calendarEvent, Event $createdEvent, bool $meet_conference): void
    {
        $meetUrl = $calendarEvent->meet_url;

        if ($meet_conference && $createdEvent->getConferenceData() && $createdEvent->getConferenceData()->getEntryPoints()) {
            $meetUrl = $createdEvent->getConferenceData()->getEntryPoints()[0]->getUri();
        }

        $calendarEvent->update([
            'event_id'   => $createdEvent->getId(),
            'event_link' => $createdEvent->getHtmlLink(),
            'meet_url'   => $meetUrl,
        ]);
    }

    private function hasValidTokens(User $user): bool
    {
        return !empty($user->google_calendar_access_token) && !empty($user->google_calendar_refresh_token);
    }

    private function createErrorAlert(User $user, string $message): void
    {
        Alert::updateOrCreate([
            'user_id' => $user->id,
            'title'   => 'Erro ao sincronizar!',
            'is_read' => false,
        ], [
            'title'   => 'Erro ao sincronizar!',
            'message' => $message,
            'type'    => 'error',
        ]);
    }

    private function createSuccessAlert(User $user, string $message): void
    {
        Alert::updateOrCreate([
            'user_id' => $user->id,
            'title'   => 'Sincronizado!',
            'is_read' => false,
        ], [
            'title'   => 'Sincronizado!',
            'message' => $message,
            'type'    => 'success',
        ]);
    }

    private function logAndHandleErrorForAuraEvent(\Exception $e, string $operation, AuraCalendarEvent $calendarEvent, User $user): void
    {
        Log::channel('google_calendar')->error("Erro ao {$operation} no Google Calendar: ", [
            'calendar_event_id' => $calendarEvent->id,
            'user_id'           => $user->id,
            'error'             => $e->getMessage(),
            'trace'             => $e->getTraceAsString(),
        ]);

        $this->createErrorAlert($user, "Houve um erro ao {$operation} no Google Calendar.");
        app(CalendarCacheService::class)->cleanCache($user->id);
    }
}
