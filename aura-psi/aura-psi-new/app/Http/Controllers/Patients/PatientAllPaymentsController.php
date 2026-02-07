<?php

namespace App\Http\Controllers\Patients;

use App\Http\Controllers\Controller;
use App\Models\Patients\Patient;
use App\Traits\ProcessesPaymentsFromCalendarEventsTrait;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PatientAllPaymentsController extends Controller
{
    use ProcessesPaymentsFromCalendarEventsTrait;
    
    /**
     * Handle the incoming request.
     */
    public function __invoke(Patient $patient, Request $request)
    {
        // Buscar todos os eventos do paciente
        $events = $request->user()->calendarEvents()
            ->where('patient_id', $patient->id)
            ->with(['patient.paymentSetting'])
            ->orderBy('date', 'desc')
            ->get();

        // 3. Chamar o mesmo método do Trait para fazer todo o trabalho
        $all_payments = $this->processPayments($events);

        return Inertia::render('Patients/PatientProfile/AllPayments', [
            'patient'          => $patient,
            'patient_payments' => $all_payments,
        ]);
    }
}