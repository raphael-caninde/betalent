<?php

namespace App\Services\Tools\GoogleCalendar;

use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\User;

interface CalendarServiceInterface
{
    public function redirect(string $provider = 'google');
    public function callback(string $provider = 'google');
    public function getCalendarEvents(User $user);
    public function createEvent(AuraCalendarEvent $calendarEvent, User $user, bool $meet_conference = true): bool;
    public function updateEvent(AuraCalendarEvent $calendarEvent, User $user, bool $meet_conference = true): bool;
    public function deleteEvent(string $eventId, string $userId): bool;
    public function setupPushNotifications(User $user, string $channelId, string $webhookUrl): bool;
    public function processPushNotification(array $headers, string $content): bool;
    public function renewPushNotifications(User $user, string $webhookUrl): bool;
    public function stopPushNotifications(User $user): bool;
    public function syncRecentEvents(User $user): bool;
    public function cleanCache(int $userId): void;
}
