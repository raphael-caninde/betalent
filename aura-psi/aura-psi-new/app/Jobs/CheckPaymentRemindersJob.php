<?php

namespace App\Jobs;

use App\Enums\Patients\Settings\Payment\{Recurrence, RecurrenceCycle, SendBillingPeriod};
use App\Enums\Tools\AuraCalendar\CalendarEventStatusEnum;
use App\Models\Patients\{Patient, PatientPaymentSetting};
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Traits\{ChekPaymentRemindersTrait, PackageTrait};
use Carbon\Carbon;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class CheckPaymentRemindersJob implements ShouldQueue
{
    use Queueable;
    use PackageTrait;
    use ChekPaymentRemindersTrait;

    public $tries = 3;
    public $maxExceptions = 2;
    public $timeout = 300;

    private string $jobId;

    public function __construct()
    {
        $this->jobId = Str::uuid()->toString();
    }

    public function handle(): void
    {
        try {
            $this->processPerAppointmentPayments();
            $this->processPackagePayments();
            $this->processMonthlyFeePayments();
        } catch (\Throwable $e) {
            Log::channel('payment_reminders')->error('[ERRO_CRÍTICO] Falha crítica no processamento de lembretes', [
                'job_id'          => $this->jobId,
                'error'           => $e->getMessage(),
                'exception_class' => get_class($e),
                'line'            => $e->getLine(),
                'file'            => $e->getFile(),
                'trace'           => $e->getTraceAsString(),
                'timestamp'       => Carbon::now()->format('Y-m-d H:i:s'),
            ]);

            throw $e;
        }
    }

    private function getEventDateTime(AuraCalendarEvent $event): Carbon
    {
        $dateString = $event->date instanceof Carbon
            ? $event->date->format('Y-m-d')
            : $event->date;

        return Carbon::parse($dateString . ' ' . $event->time);
    }

    protected function processPerAppointmentPayments(): void
    {
        $now = Carbon::now();
        $tolerance = config('app.payment_reminder_tolerance', 5);

        try {
            $patients = Patient::with(['paymentSetting', 'calendarEvents', 'user'])
                ->whereHas('paymentSetting', function ($query) {
                    $query->where('recurrence', Recurrence::PER_APPOINTMENT->value)
                        ->where('send_billing', true);
                })
                ->get();

            foreach ($patients as $patient) {
                $paymentSetting = $patient->paymentSetting;

                $allEvents = $patient->calendarEvents()
                    ->where('paid', false)
                    ->where('payment_hash', '!=', null)
                    ->where('status', '!=', CalendarEventStatusEnum::CANCELED->value)
                    ->get();

                [$groupedEvents, $individualEvents] = $allEvents->partition(fn ($event) => !is_null($event->payment_group_hash));

                foreach ($individualEvents as $event) {

                    $shouldNotify = $this->shouldNotifyPerAppointment($event, $paymentSetting, $now, $tolerance);

                    if ($shouldNotify) {
                        $this->dispatchPaymentNotification($patient, $event, null, 'per_appointment');
                    }
                }

                $paymentGroups = $groupedEvents->groupBy('payment_group_hash');

                foreach ($paymentGroups as $groupHash => $events) {
                    $shouldNotify = $this->shouldNotifyPaymentGroup($events, $paymentSetting, $now, $tolerance, 'per_appointment');

                    if ($shouldNotify) {
                        $this->dispatchPaymentNotification($patient, null, $events, 'per_appointment_group');
                    }
                }
            }
        } catch (\Throwable $e) {
            Log::channel('payment_reminders')->error('[PER_APPOINTMENT_ERRO] Erro ao processar pagamentos por consulta', [
                'job_id' => $this->jobId,
                'error' => $e->getMessage(),
                'timestamp' => Carbon::now()->format('Y-m-d H:i:s'),
            ]);
            throw $e;
        }
    }

    protected function processPackagePayments(): void
    {
        $now = Carbon::now();
        $tolerance = config('app.payment_reminder_tolerance', 5);

        try {
            $patients = Patient::with(['paymentSetting', 'calendarEvents', 'user'])
                ->whereHas('paymentSetting', function ($query) {
                    $query->where('recurrence', Recurrence::PACKAGE_OF_APPOINTMENTS->value)
                        ->where('send_billing', true);
                })
                ->get();

            foreach ($patients as $patient) {
                $paymentSetting = $patient->paymentSetting;

                $packageGroups = $patient->calendarEvents()
                    ->where('paid', false)
                    ->where('payment_hash', '!=', null)
                    ->where('payment_group_hash', '!=', null)
                    ->where('status', '!=', CalendarEventStatusEnum::CANCELED->value)
                    ->get()
                    ->groupBy('payment_group_hash');

                foreach ($packageGroups as $groupHash => $groupEvents) {
                    $shouldNotify = $this->shouldNotifyPackage($groupEvents, $paymentSetting, $now, $tolerance);

                    if ($shouldNotify) {
                        $this->dispatchPaymentNotification($patient, null, $groupEvents, 'package');
                    }
                }
            }
        } catch (\Throwable $e) {
            Log::channel('payment_reminders')->error('[PACKAGE_ERRO] Erro ao processar pagamentos de pacote', [
                'job_id' => $this->jobId,
                'error' => $e->getMessage(),
                'timestamp' => Carbon::now()->format('Y-m-d H:i:s'),
            ]);
            throw $e;
        }
    }

    protected function processMonthlyFeePayments(): void
    {
        $now = Carbon::now();
        $tolerance = config('app.payment_reminder_tolerance', 5);

        try {
            $patients = Patient::with(['paymentSetting', 'calendarEvents', 'user'])
                ->whereHas('paymentSetting', function ($query) {
                    $query->where('recurrence', Recurrence::MONTHLY_FEE->value)
                        ->where('send_billing', true);
                })
                ->get();

            foreach ($patients as $patient) {
                $paymentSetting = $patient->paymentSetting;

                [$groupedEvents, $individualEvents] = $patient->calendarEvents()
                    ->where('paid', false)
                    ->where('payment_hash', '!=', null)
                    ->where('status', '!=', CalendarEventStatusEnum::CANCELED->value)
                    ->get()
                    ->partition(fn ($event) => !is_null($event->payment_group_hash));

                if ($groupedEvents->isNotEmpty()) {
                    $paymentGroups = $groupedEvents->groupBy('payment_group_hash');

                    foreach ($paymentGroups as $groupHash => $events) {
                        $shouldNotify = $this->shouldNotifyMonthlyFee($paymentSetting, $now, $tolerance);

                        if ($shouldNotify) {
                            $this->dispatchPaymentNotification($patient, null, $events, 'monthly_fee_group');
                        }
                    }
                }

                if ($individualEvents->isNotEmpty()) {
                    $monthlyGroups = $individualEvents->groupBy(function ($event) {
                        return $event->date instanceof Carbon
                            ? $event->date->format('Y-m')
                            : Carbon::parse($event->date)->format('Y-m');
                    });

                    foreach ($monthlyGroups as $monthKey => $events) {
                        $shouldNotify = $this->shouldNotifyMonthlyFee($paymentSetting, $now, $tolerance);

                        if ($shouldNotify) {
                            $this->dispatchPaymentNotification($patient, null, $events, 'monthly_fee_individual');
                        }
                    }
                }
            }
        } catch (\Throwable $e) {
            Log::channel('payment_reminders')->error('[MONTHLY_FEE_ERRO] Erro ao processar mensalidades', [
                'job_id' => $this->jobId,
                'error' => $e->getMessage(),
                'timestamp' => Carbon::now()->format('Y-m-d H:i:s'),
            ]);
            throw $e;
        }
    }

    protected function shouldNotifyPaymentGroup(Collection $events, PatientPaymentSetting $setting, Carbon $now, int $tolerance, string $type): bool
    {
        if ($type === 'per_appointment') {
            $eventsToNotify = $events->filter(function ($event) use ($setting, $now, $tolerance) {
                return $this->shouldNotifyPerAppointment($event, $setting, $now, $tolerance);
            });

            return $eventsToNotify->isNotEmpty();
        }

        return false;
    }

    protected function shouldNotifyPerAppointment(AuraCalendarEvent $event, PatientPaymentSetting $setting, Carbon $now, int $tolerance): bool
    {
        $eventDate = $this->getEventDateTime($event);

        $result = match ($setting->send_billing_at) {
            SendBillingPeriod::TWENTY_FOUR_HOURS_BEFORE_APPOINTMENT->value =>
                $eventDate->copy()->subDay()->between(
                    $now->copy()->subMinutes($tolerance * 2),
                    $now
                ),

            SendBillingPeriod::RIGHT_AFTER_APPOINTMENT_ENDS->value =>
                $eventDate->copy()->addMinutes($event->duration ?? 60)->between(
                    $now->copy()->subMinutes($tolerance * 2),
                    $now
                ),

            SendBillingPeriod::WITH_APPOINTMENT->value =>
                $eventDate->between(
                    $now->copy()->subMinutes($tolerance * 2),
                    $now
                ),

            SendBillingPeriod::TEN_MINUTES_AFTER_APPOINTMENT->value =>
                $eventDate->copy()->addMinutes(($event->duration ?? 60) + 10)->between(
                    $now->copy()->subMinutes($tolerance * 2),
                    $now
                ),

            default => false
        };

        return $result;
    }

    protected function shouldNotifyPackage(Collection $groupEvents, PatientPaymentSetting $setting, Carbon $now, int $tolerance): bool
    {
        if ($setting->recurrence_cycle === RecurrenceCycle::MONTHLY->value) {
            return $this->shouldNotifyMonthlyPackage($setting, $now, $tolerance);
        }

        if ($setting->recurrence_cycle === RecurrenceCycle::NUMBER_OF_APPOINTMENTS->value) {
            return $this->shouldNotifyAppointmentPackage($groupEvents, $setting, $now, $tolerance);
        }

        return false;
    }

    protected function shouldNotifyMonthlyPackage(PatientPaymentSetting $setting, Carbon $now, int $tolerance): bool
    {
        if ($setting->send_billing_at === SendBillingPeriod::CHOOSE_A_DATE->value) {
            if (empty($setting->billing_date)) {
                return false;
            }

            $billingDay = (int) $setting->billing_date;

            if ($now->day !== $billingDay) {
                return false;
            }

            $targetDate = $now->copy()
                ->setDay($billingDay)
                ->setTime(8, 0, 0);

            $isWithinWindow = $targetDate->between(
                $now->copy()->subMinutes($tolerance * 2),
                $now->copy()->addMinutes($tolerance * 2)
            );

            if (!$isWithinWindow) {
                return false;
            }

            $cacheKey = "monthly_billing_sent:{$setting->patient_id}:{$now->format('Y-m-d')}";

            if (Cache::has($cacheKey)) {
                return false;
            }

            Cache::put($cacheKey, true, now()->endOfDay());

            return true;
        }

        $targetDate = match ($setting->send_billing_at) {
            SendBillingPeriod::BEGIN_OF_CURRENT_MONTH->value => $now->copy()->startOfMonth()->addDays(4),
            SendBillingPeriod::MID_OF_CURRENT_MONTH->value => $now->copy()->startOfMonth()->addDays(14),
            SendBillingPeriod::END_OF_CURRENT_MONTH->value => $now->copy()->startOfMonth()->addDays(24),
            SendBillingPeriod::BEGIN_OF_NEXT_MONTH->value => $now->copy()->addMonth()->startOfMonth()->addDays(4),
            default => null
        };

        if (!$targetDate) {
            return false;
        }

        $result = $targetDate->between(
            $now->copy()->subMinutes($tolerance * 2),
            $now
        );

        return $result;
    }

    protected function shouldNotifyAppointmentPackage(Collection $groupEvents, PatientPaymentSetting $setting, Carbon $now, int $tolerance): bool
    {
        $sortedEvents = $groupEvents->sortBy('date');

        return match ($setting->send_billing_at) {
            SendBillingPeriod::WITH_FIRST_APPOINTMENT->value =>
                $this->shouldNotifyPerAppointment($sortedEvents->first(), $setting, $now, $tolerance),

            SendBillingPeriod::WITH_LAST_APPOINTMENT->value =>
                $this->shouldNotifyPerAppointment($sortedEvents->last(), $setting, $now, $tolerance),

            default => false
        };
    }

    protected function shouldNotifyMonthlyFee(PatientPaymentSetting $setting, Carbon $now, int $tolerance): bool
    {
        return $this->shouldNotifyMonthlyPackage($setting, $now, $tolerance);
    }

    protected function dispatchPaymentNotification(Patient $patient, ?AuraCalendarEvent $event = null, ?Collection $groupEvents = null, string $type = 'individual'): void
    {
        $finalGroupEvents = null;
        if (!is_null($groupEvents) && $groupEvents->isNotEmpty()) {
            $now = Carbon::now();
            $tolerance = config('app.payment_reminder_tolerance', 5);
            $paymentSetting = $patient->paymentSetting;

            $finalGroupEvents = $groupEvents->filter(function ($event) use ($paymentSetting, $now, $tolerance) {
                return $this->shouldNotifyPerAppointment($event, $paymentSetting, $now, $tolerance);
            });

            if ($finalGroupEvents->isEmpty()) {
                return;
            }
        }

        $this->dispatchNotifications(
            user: $patient->user,
            patient: $patient,
            calendarEvent: $event,
            paymentGroup: $finalGroupEvents,
            paymentType: $type
        );
    }

    public function failed(\Throwable $exception): void
    {
        Log::channel('payment_reminders')->emergency('[FALHA_CATASTROFICA] Falha fatal no job de processamento de lembretes', [
            'job_id'          => $this->jobId ?? Str::uuid()->toString(),
            'error'           => $exception->getMessage(),
            'exception_class' => get_class($exception),
            'line'            => $exception->getLine(),
            'file'            => $exception->getFile(),
            'trace'           => $exception->getTraceAsString(),
            'timestamp'       => Carbon::now()->format('Y-m-d H:i:s'),
        ]);
    }
}
