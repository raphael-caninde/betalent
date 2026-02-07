<?php

namespace App\Contracts\Tools\Finance;

use App\Models\Patients\PatientPaymentSetting;
use Illuminate\Support\Collection;

interface PaymentGroupProcessorInterface
{
    /**
     * Process payment groups for the given events
     */
    public function processPaymentGroups(Collection $events, PatientPaymentSetting $paymentSetting): int;

    /**
     * Clear existing payment groups for future events
     */
    public function clearPaymentGroups(int $patientId): int;

    /**
     * Check if this processor can handle the given payment setting
     */
    public function canProcess(PatientPaymentSetting $paymentSetting): bool;
}
