<?php

declare(strict_types = 1);

namespace App\Services\Tools\AuraCalendar\Events;

interface CalendarEventServiceInterface
{
    public function allEvents();
    public function getEventsFrom(int $year, string $month);
}
