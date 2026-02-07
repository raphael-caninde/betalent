<?php

namespace App\Http\Controllers\Tools\AuraCalendar\Events;

use App\Http\Controllers\Controller;
use App\Services\Tools\AuraCalendar\Events\CalendarEventServiceInterface;
use Inertia\Inertia;

class MonthEventsController extends Controller
{
    public function __construct(
        protected CalendarEventServiceInterface $auraCalendarService,
    ) {
    }

    /**
     * Handle the incoming request.
     */
    public function __invoke($year, $month)
    {
        $year  = (int) $year;
        $month = (int) $month;

        $events = $this->auraCalendarService->getEventsFrom($year, $month);

        return Inertia::render('Tools/Calendar/UserEvents/SeeMonthEvents', [
            'events' => $events,
            'month'  => $month,
            'year'   => $year,
        ]);
    }
}
