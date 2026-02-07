<?php

namespace App\Http\Controllers\Patients\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Patients\Settings\UpdatePaymentRequest;
use App\Models\Patients\Patient;

class UpdatePaymentController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(Patient $patient, UpdatePaymentRequest $request)
    {
        $patient->paymentSetting()->updateOrCreate(
            ['patient_id' => $patient->id],
            $request->validated()
        );
        
        return redirect()->back()->with('success', __('Configurações de pagamento atualizadas com sucesso!'));
    }
}
