<?php

namespace App\Observers\Tools\AuraCalendar\Events;

use App\Jobs\Tools\AuraCalendar\{CreateEventsOnGoogleCalendarJob, DeleteEventsOnGoogleCalendarJob, ProcessAppointmentConfirmationOnCreateJob, ProcessAppointmentConfirmationOnDeleteJob, ProcessAppointmentConfirmationOnUpdateJob};
use App\Models\Patients\{PatientPaymentSetting};
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Services\Tools\Finance\PaymentGroupProcessorFactory;
use Illuminate\Support\Facades\{Auth, Cache, Log};
use Throwable;

// alias not used, keep Carbon helper via now()

readonly class AuraCalendarEventObserver
{
    public function __construct(private PaymentGroupProcessorFactory $processorFactory) {}

    /**
     * Handle the AuraCalendarEvent "created" event.
     */
    public function created(AuraCalendarEvent $appointment): void
    {
        // Carrega apenas o que está faltando, evitando N+1 e sem sobrescrever relações já carregadas
        $appointment->loadMissing('patient.appointmentSetting', 'patient.paymentSetting');

        // 1) Confirmação de presença por WhatsApp (quando ambos habilitam)
        $this->handleWhatsappConfirmationOnCreate($appointment);

        // 2) Processamento de agrupamento de pagamentos
        $this->processPaymentGroupsForNewEvent($appointment);

        // 3) Sincronização com Google Calendar, quando aplicável
        $this->dispatchGoogleSyncIfNeeded($appointment);
    }

    private function handleWhatsappConfirmationOnCreate(AuraCalendarEvent $appointment): void
    {
        $patient       = $appointment->patient;
        $appointmentOn = (bool) $appointment->send_reminder;
        $patientOn     = (bool) ($patient?->appointmentSetting?->send_reminder ?? false);

        if (! ($appointmentOn && $patientOn)) {
            Log::channel('whatsapp_notifications')->info('[observer.created] Confirmação desabilitada, job não disparado', [
                'appointment_id' => $appointment->id,
                'appointment_on' => $appointmentOn,
                'patient_on'     => $patientOn,
            ]);

            return;
        }

        // Delegar criação da confirmação ao Job assíncrono para não travar o fluxo de criação
        ProcessAppointmentConfirmationOnCreateJob::dispatch($appointment);

        Log::channel('whatsapp_notifications')->info('Passando a criação das mensagens de confirmação ao Job', [
            'appointment_id' => $appointment->id,
        ]);
    }

    private function processPaymentGroupsForNewEvent(AuraCalendarEvent $appointment): void
    {
        $paymentSetting = $appointment->patient?->paymentSetting;

        if (! $paymentSetting) {
            return;
        }

        try {
            $this->recalculatePaymentGroupsForPatient($appointment, $paymentSetting);
        } catch (Throwable $e) {
            Log::channel('finance')->warning('Failed to process payment groups for new event', [
                'event_id'   => $appointment->id,
                'patient_id' => $appointment->patient_id,
                'error'      => $e->getMessage(),
            ]);
        }
    }

    private function dispatchGoogleSyncIfNeeded(AuraCalendarEvent $appointment): void
    {
        if (! $appointment->shouldSyncWithGoogle()) {
            return;
        }

        $user = Auth::user();
        CreateEventsOnGoogleCalendarJob::dispatch($appointment, $user);
    }

    /**
     * Handle the AuraCalendarEvent "updated" event.
     */
    public function updated(AuraCalendarEvent $appointment): void
    {
        // Disparos relevantes para (re)gerar/remover confirmação de presença devem ser delegados ao Job
        $changed = $appointment->wasChanged('send_reminder')
            || $appointment->wasChanged('date')
            || $appointment->wasChanged('time')
            || $appointment->wasChanged('send_reminder_at');

        if ($changed) {
            ProcessAppointmentConfirmationOnUpdateJob::dispatch($appointment->id);

            Log::channel('whatsapp_notifications')->info('[observer.updated] Delegado para job de confirmação', [
                'appointment_id' => $appointment->id,
                'changed'        => [
                    'send_reminder'    => $appointment->wasChanged('send_reminder'),
                    'date'             => $appointment->wasChanged('date'),
                    'time'             => $appointment->wasChanged('time'),
                    'send_reminder_at' => $appointment->wasChanged('send_reminder_at'),
                ],
            ]);
        }
    }

    /**
     * Handle the AuraCalendarEvent "deleted" event.
     */
    public function deleted(AuraCalendarEvent $auraCalendarEvent): void
    {
        // 1) Delegar limpeza de confirmações PENDENTES relacionadas ao evento removido
        ProcessAppointmentConfirmationOnDeleteJob::dispatch($auraCalendarEvent->id);
        Log::channel('whatsapp_notifications')->info('[observer.deleted] Delegado para job de limpeza de confirmações', [
            'appointment_id' => $auraCalendarEvent->id,
        ]);

        // 2) Logs gerais do calendário
        Log::channel('aura_calendar')->info('Observer deleted disparado', [
            'event_id'             => $auraCalendarEvent->id,
            'google_event_id'      => $auraCalendarEvent->event_id,
            'shouldSyncWithGoogle' => $auraCalendarEvent->shouldSyncWithGoogle(),
            'has_event_id'         => ! empty($auraCalendarEvent->event_id),
        ]);

        // 3) Exclusão no Google Calendar (mantida como já estava)
        if ($auraCalendarEvent->shouldSyncWithGoogle() && ! empty($auraCalendarEvent->event_id)) {
            // Check if this deletion is coming from sync (not from user action)
            // If so, don't try to delete it from Google (it's already deleted there)
            $cacheKey = "sync_deleting_{$auraCalendarEvent->user_id}_{$auraCalendarEvent->event_id}";

            if (Cache::has($cacheKey)) {
                Log::channel('google_calendar')->info('Evento sendo delatado por sincronização, não delatar do Google', [
                    'event_id'        => $auraCalendarEvent->id,
                    'google_event_id' => $auraCalendarEvent->event_id,
                ]);

                Cache::forget($cacheKey);

                return; // OK sair aqui: a limpeza de WhatsApp já foi feita acima
            }

            // Get the user before the event is deleted
            $user = $auraCalendarEvent->user;

            Log::channel('google_calendar')->info('Disparando Job de exclusão', [
                'event_id'        => $auraCalendarEvent->id,
                'google_event_id' => $auraCalendarEvent->event_id,
                'user_id'         => $user?->id,
            ]);

            if ($user) {
                DeleteEventsOnGoogleCalendarJob::dispatchSync($auraCalendarEvent, $user);
            }
        }
    }

    /**
     * Handle the AuraCalendarEvent "restored" event.
     */
    public function restored(AuraCalendarEvent $auraCalendarEvent): void
    {
        //
    }

    /**
     * Recalculate payment groups for a patient when a new event is created
     */
    private function recalculatePaymentGroupsForPatient(AuraCalendarEvent $newEvent, PatientPaymentSetting $paymentSetting): void
    {
        $processor = $this->processorFactory->createProcessor($paymentSetting);

        // For package-based payments, we need to recalculate ALL events to ensure proper grouping
        if ($this->requiresFullRecalculation($paymentSetting)) {
            Log::channel('finance')->info('Triggering full payment group recalculation for new event', [
                'event_id'         => $newEvent->id,
                'patient_id'       => $newEvent->patient_id,
                'recurrence'       => $paymentSetting->recurrence,
                'recurrence_cycle' => $paymentSetting->recurrence_cycle,
            ]);

            // Clear existing payment groups for this patient
            $processor->clearPaymentGroups($newEvent->patient_id);

            // Get all future unpaid events for this patient (including the new one)
            $allEvents = AuraCalendarEvent::where('patient_id', $newEvent->patient_id)
                // ->where('date', '>=', $startOfMonth)
                ->where('paid', false)
                ->orderBy('date')
                ->orderBy('time')
                ->orderBy('id')
                ->get();

            // Process all events together to ensure proper grouping
            $processor->processPaymentGroups($allEvents, $paymentSetting);
        } else {
            // For simple payment types, just process the single new event
            $events = collect([$newEvent]);
            $processor->processPaymentGroups($events, $paymentSetting);
        }
    }

    /**
     * Check if the payment setting requires full recalculation when new events are added
     */
    private function requiresFullRecalculation(PatientPaymentSetting $paymentSetting): bool
    {
        return $paymentSetting->recurrence === 'package_of_appointments';
    }
}
