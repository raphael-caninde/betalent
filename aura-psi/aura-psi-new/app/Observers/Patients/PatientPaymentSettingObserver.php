<?php

namespace App\Observers\Patients;

use App\Jobs\Patients\RecalculatePatientPaymentGroupsJob;
use App\Models\Patients\PatientPaymentSetting;

readonly class PatientPaymentSettingObserver
{
    /**
     * Handle the PatientPaymentSetting "updated" event.
     */
    public function updated(PatientPaymentSetting $paymentSetting): void
    {
        // Only recalculate if payment-related settings changed
        if ($this->shouldRecalculatePaymentGroups($paymentSetting)) {
            $this->dispatchRecalculationJob($paymentSetting);
        }
    }

    /**
     * Check if payment group recalculation is needed
     */
    private function shouldRecalculatePaymentGroups(PatientPaymentSetting $paymentSetting): bool
    {
        return $paymentSetting->wasChanged([
            'recurrence',
            'recurrence_cycle',
            'recurrence_duration',
        ]);
    }

    /**
     * Dispatch the recalculation job asynchronously
     */
    private function dispatchRecalculationJob(PatientPaymentSetting $paymentSetting): void
    {
        $user = auth()->user();

        if ($user) {
            RecalculatePatientPaymentGroupsJob::dispatch($paymentSetting, $user);
        }
    }
}
