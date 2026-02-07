<?php

namespace App\Http\Controllers\Tools\AuraCalendar\Events;

use App\Http\Controllers\Controller;
use App\Services\Tools\AuraCalendar\Events\CalendarEventServiceInterface;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class AllEventsController extends Controller
{
    public function __construct(
        protected CalendarEventServiceInterface $auraCalendarService,
    ) {
    }
    /**
     * Handle the incoming request.
     */
    public function __invoke()
    {
        $allUserEvents = $this->auraCalendarService->allEvents();
        
        return Inertia::render('Tools/Calendar/UserEvents/SeeAllEvents', [
            'allUserEvents' => $allUserEvents,
        ]);
    }
}
