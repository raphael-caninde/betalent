<?php

namespace App\Services\Tools\Finance\PaymentGroupProcessors;

use App\Enums\Patients\Settings\Payment\Recurrence;
use App\Models\Patients\PatientPaymentSetting;
use Illuminate\Support\Collection;

/**
 * Processor for per-appointment payments (no grouping needed)
 */
class SessionPaymentProcessor extends AbstractPaymentGroupProcessor
{
    /**
     * Process payment groups for session-based payments
     * For per-appointment payments, we clear all groups (no grouping needed)
     */
    public function processPaymentGroups(Collection $events, PatientPaymentSetting $paymentSetting): int
    {
        $this->logProcessing('Processing session-based payments (no grouping)', [
            'patient_id'   => $paymentSetting->patient_id,
            'recurrence'   => $paymentSetting->recurrence,
            'events_count' => $events->count(),
        ]);

        // For session payments, no grouping is needed - payment groups should remain null
        return 0;
    }

    /**
     * Check if this processor can handle per-appointment payments
     */
    public function canProcess(PatientPaymentSetting $paymentSetting): bool
    {
        return $paymentSetting->recurrence === Recurrence::PER_APPOINTMENT->value;
    }
}
