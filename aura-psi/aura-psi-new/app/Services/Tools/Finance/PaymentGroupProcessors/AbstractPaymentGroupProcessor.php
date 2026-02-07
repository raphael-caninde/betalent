<?php

namespace App\Services\Tools\Finance\PaymentGroupProcessors;

use App\Contracts\Tools\Finance\PaymentGroupProcessorInterface;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use Illuminate\Support\Facades\Log;

abstract class AbstractPaymentGroupProcessor implements PaymentGroupProcessorInterface
{
    /**
     * Clear existing payment groups for future unpaid events
     */
    public function clearPaymentGroups(int $patientId): int
    {
        $start_interval = now()->startOfMonth()->startOfDay();
        // $today = now()->startOfDay();

        return AuraCalendarEvent::where('patient_id', $patientId)
            ->where('date', '>=', $start_interval)
            ->where('paid', false)
            ->whereNotNull('payment_group_hash')
            ->update(['payment_group_hash' => null]);
    }

    /**
     * Log payment group processing activity
     */
    protected function logProcessing(string $message, array $context = []): void
    {
        Log::channel('finance')->info($message, $context);
    }

    /**
     * Generate a unique group hash for the given parameters
     */
    protected function generateGroupHash(string $prefix, int $patientId, string $suffix = ''): string
    {
        $parts = [$prefix, $patientId];

        if (!empty($suffix)) {
            $parts[] = $suffix;
        }

        return implode('_', $parts);
    }

    /**
     * Update multiple events with the same payment group hash
     */
    protected function updateEventsWithGroupHash(array $eventIds, string $groupHash): int
    {
        if (empty($eventIds)) {
            return 0;
        }

        return AuraCalendarEvent::whereIn('id', $eventIds)
            ->where('paid', false)
            ->update(['payment_group_hash' => $groupHash]);
    }
}
