<?php

namespace App\Http\Controllers\Tools;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Services\Tools\GoogleCalendar\CalendarService;
use Illuminate\Support\Facades\Auth;

class GoogleCalendarController extends Controller
{
    protected $calendarService;

    public function __construct(CalendarService $calendarService)
    {
        $this->calendarService = $calendarService;
    }

    public function redirect()
    {
        return $this->calendarService->redirect();
    }

    public function callback()
    {
        return $this->calendarService->callback();
    }

    public function getCalendarEvents()
    {
        $user = Auth::user();

        return $this->calendarService->getCalendarEvents($user);
    }

    public function createEvent()
    {
        //return $this->calendarService->createEvent();
    }

    public function deleteEvent(string $eventId)
    {
        $user = Auth::user();

        return $this->calendarService->deleteEvent($eventId, $user);
    }

    public function updateEvent(Appointment $appointment)
    {
        $user = Auth::user();

        return $this->calendarService->updateEvent($appointment, $user);
    }

}
