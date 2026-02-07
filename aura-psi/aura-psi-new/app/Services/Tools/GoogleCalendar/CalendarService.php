<?php

namespace App\Services\Tools\GoogleCalendar;

use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\User;

readonly class CalendarService implements CalendarServiceInterface
{
    public function __construct(
        private GoogleAuthService $authService,
        private GoogleEventService $eventService,
        private GoogleWebhookService $webhookService,
        private EventSyncService $syncService
    ) {
    }

    public function redirect(string $provider = 'google')
    {
        return $this->authService->redirect($provider);
    }

    public function callback(string $provider = 'google')
    {
        return $this->authService->callback($provider);
    }

    public function getCalendarEvents(User $user): array
    {
        return $this->eventService->getCalendarEvents($user);
    }

    public function createEvent(AuraCalendarEvent $calendarEvent, User $user, bool $meet_conference = true): bool
    {
        return $this->eventService->createEventFromAuraCalendarEvent($calendarEvent, $user, $meet_conference);
    }

    public function updateEvent(AuraCalendarEvent $calendarEvent, User $user, bool $meet_conference = true): bool
    {
        return $this->eventService->updateEventFromAuraCalendarEvent($calendarEvent, $user, $meet_conference);
    }

    public function deleteEvent(string $eventId, string $userId): bool
    {
        return $this->eventService->deleteEvent($eventId, $userId);
    }

    public function setupPushNotifications(User $user, string $channelId, string $webhookUrl): bool
    {
        return $this->webhookService->setupPushNotifications($user, $channelId, $webhookUrl);
    }

    public function processPushNotification(array $headers, string $content): bool
    {
        return $this->webhookService->processPushNotification($headers, $content);
    }

    public function renewPushNotifications(User $user, string $webhookUrl): bool
    {
        return $this->webhookService->renewPushNotifications($user, $webhookUrl);
    }

    public function stopPushNotifications(User $user): bool
    {
        return $this->webhookService->stopPushNotifications($user);
    }

    public function syncRecentEvents(User $user): bool
    {
        return $this->syncService->syncRecentEvents($user);
    }

    public function cleanCache(int $userId): void
    {
        app(CalendarCacheService::class)->cleanCache($userId);
    }
}
