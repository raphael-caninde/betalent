<?php

namespace App\Http\Controllers\Patients;

use App\Http\Controllers\Controller;
use App\Models\Patients\Patient;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PatientAllAppointmentsController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(Patient $patient, Request $request)
    {
        $patient->load('calendarEvents');

        return Inertia::render('Patients/PatientProfile/AllAppointments', [
            'patient' => $patient,
        ]);
    }
}
