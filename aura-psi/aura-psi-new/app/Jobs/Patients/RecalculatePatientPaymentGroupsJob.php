<?php

namespace App\Jobs\Patients;

use App\Enums\Patients\Settings\Payment\Recurrence;
use App\Events\PaymentGroupsRecalculatedEvent;
use App\Models\Patients\PatientPaymentSetting;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\User;
use App\Services\Tools\Finance\PaymentGroupProcessorFactory;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class RecalculatePatientPaymentGroupsJob implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public PatientPaymentSetting $paymentSetting,
        public User $user
    ) {
    }

    /**
     * Execute the job.
     */
    public function handle(PaymentGroupProcessorFactory $processorFactory): void
    {
        Log::channel('finance')->info('Starting payment groups recalculation', [
            'patient_id' => $this->paymentSetting->patient_id,
            'user_id'    => $this->user->id,
        ]);

        try {
            // Create the appropriate processor for this payment setting
            $processor = $processorFactory->createProcessor($this->paymentSetting);

            // Clear existing payment groups
            $clearedCount = $processor->clearPaymentGroups($this->paymentSetting->patient_id);

            Log::channel('finance')->info('Payment groups cleared', [
                'patient_id'    => $this->paymentSetting->patient_id,
                'cleared_count' => $clearedCount,
                'processor'     => get_class($processor),
            ]);

            // // Get all future unpaid events for this patient
            // $startOfMonth  = now()->startOfMonth();
            $events = AuraCalendarEvent::where('patient_id', $this->paymentSetting->patient_id)
                // ->where('date', '>=', $startOfMonth)
                ->where('paid', false) // Only unpaid appointments
                ->with('patient.paymentSetting') // Eager load patient and payment settings
                ->orderBy('date')
                ->orderBy('time')
                ->orderBy('id')
                ->get();

            // Process payment groups using the selected processor
            $processedCount = $processor->processPaymentGroups($events, $this->paymentSetting);

            Log::channel('finance')->info('Payment groups recalculation completed', [
                'patient_id'         => $this->paymentSetting->patient_id,
                'cleared_sessions'   => $clearedCount,
                'processed_sessions' => $processedCount,
                'processor'          => get_class($processor),
            ]);

            $this->dispatchEvent($clearedCount, $processedCount);

        } catch (\Exception $e) {
            Log::channel('finance')->error('Payment groups recalculation failed', [
                'patient_id' => $this->paymentSetting->patient_id,
                'user_id'    => $this->user->id,
                'error'      => $e->getMessage(),
                'stack'      => $e->getTraceAsString(),
            ]);

            throw $e;
        }
    }

    /**
     * Dispatch websocket event about recalculation completion
     */
    private function dispatchEvent(int $clearedCount, int $processedCount): void
    {
        try {
            // Get patient name without lazy loading
            $patient = $this->paymentSetting->patient;

            $patientName = $patient?->name ?? 'Paciente';

            $message = $processedCount > 0
                ? "Reagrupamento concluído! {$processedCount} sessão(ões) do paciente {$patientName} foram reagrupadas."
                : "Configurações atualizadas! Grupos de pagamento removidos do paciente {$patientName}.";

            PaymentGroupsRecalculatedEvent::dispatch(
                $this->user->id,
                $patientName,
                $message,
                $clearedCount,
                $processedCount
            );
        } catch (\Exception $e) {
            Log::channel('finance')->warning('Failed to dispatch recalculation event', [
                'user_id' => $this->user->id,
                'error'   => $e->getMessage(),
            ]);
        }
    }

}
