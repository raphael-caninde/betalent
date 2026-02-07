<?php

namespace App\Services\Tools\Finance\PaymentGroupProcessors;

use App\Enums\Patients\Settings\Payment\Recurrence;
use App\Models\Patients\PatientPaymentSetting;
use Illuminate\Support\Collection;

/**
 * Processor for monthly fee payments
 * Groups all appointments in the same calendar month together
 */
class MonthlyFeeProcessor extends AbstractPaymentGroupProcessor
{
    /**
     * Process payment groups for monthly fee payments
     */
    public function processPaymentGroups(Collection $events, PatientPaymentSetting $paymentSetting): int
    {
        if ($events->isEmpty()) {
            return 0;
        }

        $this->logProcessing('Processing monthly fee payment groups', [
            'patient_id'   => $paymentSetting->patient_id,
            'events_count' => $events->count(),
        ]);

        $processedCount = 0;
        $monthlyGroups  = $this->groupEventsByMonth($events);

        foreach ($monthlyGroups as $yearMonth => $monthEvents) {
            $processedCount += $this->processMonthlyGroup($yearMonth, $monthEvents, $paymentSetting->patient_id);
        }

        $this->logProcessing('Monthly fee payment groups processed', [
            'patient_id'     => $paymentSetting->patient_id,
            'monthly_groups' => count($monthlyGroups),
            'total_events'   => $processedCount,
        ]);

        return $processedCount;
    }

    /**
     * Check if this processor can handle monthly fee payments
     */
    public function canProcess(PatientPaymentSetting $paymentSetting): bool
    {
        return $paymentSetting->recurrence === Recurrence::MONTHLY_FEE->value;
    }

    /**
     * Group events by calendar month (YYYY-MM format)
     */
    private function groupEventsByMonth(Collection $events): array
    {
        $monthlyGroups = [];

        foreach ($events as $event) {
            $yearMonth = $event->date->format('Y-m');

            if (!isset($monthlyGroups[$yearMonth])) {
                $monthlyGroups[$yearMonth] = [];
            }

            $monthlyGroups[$yearMonth][] = $event;
        }

        return $monthlyGroups;
    }

    /**
     * Process a single monthly group
     */
    private function processMonthlyGroup(string $yearMonth, array $monthEvents, int $patientId): int
    {
        $groupHash = $this->generateGroupHash('monthly_fee', $patientId, $yearMonth);
        $eventIds  = array_column($monthEvents, 'id');

        // Generate unique payment_hash for each event in the group
        foreach ($monthEvents as $event) {
            if (!$event->payment_hash) {
                $event->update([
                    'payment_hash' => $this->generateUniquePaymentHash($event),
                ]);
            }
        }

        $updatedCount = $this->updateEventsWithGroupHash($eventIds, $groupHash);

        $this->logProcessing('Monthly group processed', [
            'patient_id'      => $patientId,
            'year_month'      => $yearMonth,
            'group_hash'      => $groupHash,
            'events_in_group' => count($monthEvents),
            'updated_count'   => $updatedCount,
        ]);

        return count($monthEvents);
    }

    /**
     * Generate a unique payment hash for an individual event
     */
    private function generateUniquePaymentHash($event): string
    {
        return 'payment_' . $event->patient_id . '_' . $event->id . '_' . time() . '_' . uniqid();
    }
}
