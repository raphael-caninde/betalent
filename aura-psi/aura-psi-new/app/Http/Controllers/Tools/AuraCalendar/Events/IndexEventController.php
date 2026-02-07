<?php

namespace App\Http\Controllers\Tools\AuraCalendar\Events;

use App\Http\Controllers\Controller;
use App\Services\Patients\PatientServiceInterface;
use App\Services\Tools\AuraCalendar\Events\CalendarEventServiceInterface;
use Inertia\Inertia;

class IndexEventController extends Controller
{
    public function __construct(
        protected PatientServiceInterface $patientService,
        protected CalendarEventServiceInterface $calendarEventService,
    ) {
    }

    /**
     * Handle the incoming request.
     */
    public function __invoke()
    {
        $patients       = $this->patientService->all();
        $calendarEvents = $this->calendarEventService->allEvents();

        return Inertia::render('Tools/Calendar/Index', [
            'calendarEvents' => $calendarEvents,
            'patients'       => $patients,
        ]);
    }
}
