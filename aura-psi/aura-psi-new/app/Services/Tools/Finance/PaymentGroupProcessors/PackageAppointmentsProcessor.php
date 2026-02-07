<?php

namespace App\Services\Tools\Finance\PaymentGroupProcessors;

use App\Enums\Patients\Settings\Payment\{Recurrence, RecurrenceCycle};
use App\Models\Patients\PatientPaymentSetting;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use Illuminate\Support\Collection;

/**
 * Processor for package-based appointments
 * Handles both monthly packages and appointment count packages
 */
class PackageAppointmentsProcessor extends AbstractPaymentGroupProcessor
{
    /**
     * Process payment groups for package appointments
     */
    public function processPaymentGroups(Collection $events, PatientPaymentSetting $paymentSetting): int
    {
        if ($events->isEmpty()) {
            return 0;
        }

        $this->logProcessing('Processing package appointment groups', [
            'patient_id'          => $paymentSetting->patient_id,
            'recurrence_cycle'    => $paymentSetting->recurrence_cycle,
            'recurrence_duration' => $paymentSetting->recurrence_duration,
            'events_count'        => $events->count(),
        ]);

        $processedCount = match ($paymentSetting->recurrence_cycle) {
            RecurrenceCycle::MONTHLY->value                => $this->processCalendarMonthlyPackages($events, $paymentSetting),
            RecurrenceCycle::NUMBER_OF_APPOINTMENTS->value => $this->processAppointmentCountPackages($events, $paymentSetting),
            default                                        => $this->processFallbackPackages($events, $paymentSetting)
        };

        $this->logProcessing('Package appointment groups processed', [
            'patient_id'       => $paymentSetting->patient_id,
            'processed_events' => $processedCount,
        ]);

        return $processedCount;
    }

    /**
     * Check if this processor can handle package appointments
     */
    public function canProcess(PatientPaymentSetting $paymentSetting): bool
    {
        return $paymentSetting->recurrence === Recurrence::PACKAGE_OF_APPOINTMENTS->value;
    }

    /**
     * Process packages grouped by calendar month (for monthly cycles)
     */
    private function processCalendarMonthlyPackages(Collection $events, PatientPaymentSetting $paymentSetting): int
    {
        $processedCount = 0;
        $monthlyGroups  = $this->groupEventsByCalendarMonth($events);
        foreach ($monthlyGroups as $yearMonth => $monthEvents) {
            $groupHash = $this->generateGroupHash('pkg_monthly', $paymentSetting->patient_id, $yearMonth);
            $eventIds  = collect($monthEvents)->pluck('id')->toArray();

            // Generate unique payment_hash for each event in the group
            foreach ($monthEvents as $event) {
                if (!$event->payment_hash) {
                    $event->update([
                        'payment_hash' => $this->generateUniquePaymentHash($event),
                    ]);
                }
            }

            $this->updateEventsWithGroupHash($eventIds, $groupHash);
            $processedCount += count($monthEvents);

            $this->logProcessing('Calendar monthly package processed', [
                'patient_id'   => $paymentSetting->patient_id,
                'year_month'   => $yearMonth,
                'events_count' => count($monthEvents),
                'group_hash'   => $groupHash,
            ]);
        }

        return $processedCount;
    }

    /**
     * Process appointment count packages (e.g., every 3 appointments)
     */
    private function processAppointmentCountPackages(Collection $events, PatientPaymentSetting $paymentSetting): int
    {
        $appointmentCount = (int) $paymentSetting->recurrence_duration;

        if ($appointmentCount <= 0) {
            $this->logProcessing('Invalid appointment count for count packages', [
                'patient_id'        => $paymentSetting->patient_id,
                'appointment_count' => $appointmentCount,
            ]);

            return 0;
        }

        $processedCount = 0;
        $sortedEvents   = $events->sortBy([
            ['date', 'asc'],
            ['time', 'asc'],
            ['id', 'asc'],
        ])->values();

        // Group events into packages and process them
        $packages = [];

        foreach ($sortedEvents as $index => $event) {
            $packageIndex = intval($index / $appointmentCount);

            if (!isset($packages[$packageIndex])) {
                $packages[$packageIndex] = [];
            }

            $packages[$packageIndex][] = $event;
        }

        foreach ($packages as $packageIndex => $packageEvents) {
            $groupHash = $this->generateGroupHash('pkg_count', $paymentSetting->patient_id, "{$appointmentCount}apps_package_{$packageIndex}");
            $eventIds  = collect($packageEvents)->pluck('id')->toArray();

            // Generate unique payment_hash for each event in the group
            foreach ($packageEvents as $event) {
                if (!$event->payment_hash) {
                    $event->update([
                        'payment_hash' => $this->generateUniquePaymentHash($event),
                    ]);
                }
            }

            $this->updateEventsWithGroupHash($eventIds, $groupHash);
            $processedCount += count($packageEvents);

            $this->logProcessing('Appointment count package processed', [
                'patient_id'    => $paymentSetting->patient_id,
                'package_index' => $packageIndex,
                'events_count'  => count($packageEvents),
                'group_hash'    => $groupHash,
            ]);
        }

        return $processedCount;
    }

    /**
     * Process fallback packages (for backward compatibility)
     */
    private function processFallbackPackages(Collection $events, PatientPaymentSetting $paymentSetting): int
    {
        $processedCount = 0;

        foreach ($events as $event) {
            $groupHash = $event->recurrence_id
                ? $this->generateGroupHash('pkg', $paymentSetting->patient_id, $event->recurrence_id)
                : $this->generateGroupHash('pkg', $paymentSetting->patient_id, now()->timestamp . '_' . $event->id);

            // Generate unique payment_hash for the event
            if (!$event->payment_hash) {
                $event->update([
                    'payment_hash' => $this->generateUniquePaymentHash($event),
                ]);
            }

            if ($event->recurrence_id) {
                $relatedEvents = AuraCalendarEvent::where('patient_id', $paymentSetting->patient_id)
                    ->where('recurrence_id', $event->recurrence_id)
                    ->where('paid', false)
                    ->get();

                // Generate unique payment_hash for all related events
                foreach ($relatedEvents as $relatedEvent) {
                    if (!$relatedEvent->payment_hash) {
                        $relatedEvent->update([
                            'payment_hash' => $this->generateUniquePaymentHash($relatedEvent),
                        ]);
                    }
                }

                $this->updateEventsWithGroupHash($relatedEvents->pluck('id')->toArray(), $groupHash);
            } else {
                $this->updateEventsWithGroupHash([$event->id], $groupHash);
            }

            $processedCount++;
        }

        return $processedCount;
    }

    /**
     * Group events by calendar month (YYYY-MM format)
     */
    private function groupEventsByCalendarMonth(Collection $events): array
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
     * Generate a unique payment hash for an individual event
     */
    private function generateUniquePaymentHash(AuraCalendarEvent $event): string
    {
        return 'payment_' . $event->patient_id . '_' . $event->id . '_' . time() . '_' . uniqid();
    }
}
