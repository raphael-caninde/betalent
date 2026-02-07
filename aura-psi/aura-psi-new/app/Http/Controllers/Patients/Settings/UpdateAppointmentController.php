<?php

namespace App\Http\Controllers\Patients\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Patients\Settings\UpdateAppointmentRequest;
use App\Models\Patients\Patient;
use App\Traits\SetLogTrait;

class UpdateAppointmentController extends Controller
{
    use SetLogTrait;

    /**
     * Handle the incoming request.
     */
    public function __invoke(Patient $patient, UpdateAppointmentRequest $request)
    {
        $patient->appointmentSetting()->updateOrCreate(
            ['patient_id' => $patient->id],
            $request->validated()
        );
        return redirect()->back()->with('success', __('Sessões do paciente atualizadas com sucesso!'));
    }
}
