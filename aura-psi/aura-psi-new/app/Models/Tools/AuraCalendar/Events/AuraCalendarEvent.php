<?php

namespace App\Models\Tools\AuraCalendar\Events;

use App\Enums\Patients\Settings\Payment\{Recurrence, RecurrenceCycle, SendBillingPeriod};
use App\Enums\Tools\AuraCalendar\{
    CalendarEventRecurrenceDurationEnum,
    CalendarEventRecurrenceTypeEnum,
    CalendarEventReminderTimeEnum,
    CalendarEventStatusEnum,
    CalendarEventTypeEnum
};
use App\Models\Patients\Patient;
use App\Models\Tools\Notifications\WhatsappNotificationMessage;
use App\Models\User;
use App\Observers\Tools\AuraCalendar\Events\AuraCalendarEventObserver;
use App\Scopes\UserScope;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, MorphMany};
use Illuminate\Support\Facades\Auth;

#[ObservedBy(AuraCalendarEventObserver::class)]
class AuraCalendarEvent extends Model
{
    use HasFactory;

    protected static function booted(): void
    {
        static::addGlobalScope(new UserScope);
    }

    /**
     * Grace days for payment due date calculations.
     * Payments are only considered late after the due date + grace days.
     */
    private int $graceDays = 0;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'user_id',
        'patient_id',
        'title',
        'description',
        'date',
        'time',
        'type',
        'duration',
        'presence',
        'recurrence',
        'recurrence_duration',
        'recurrence_id',
        'send_reminder',
        'send_reminder_at',
        'reminder_sent_at',
        'status',
        'sync_google_calendar',
        'event_id',
        'event_link',
        'meet_url',
        'paid',
        'paid_at',
        'payment_hash',
        'payment_group_hash',
        'payment_proof_url',
        'value',
    ];

    /**
     * The relationships that should always be loaded.
     *
     * @var array
     */
    protected $with = ['patient.paymentSetting'];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'type'                 => CalendarEventTypeEnum::class,
        'recurrence'           => CalendarEventRecurrenceTypeEnum::class,
        'recurrence_duration'  => CalendarEventRecurrenceDurationEnum::class,
        'send_reminder_at'     => CalendarEventReminderTimeEnum::class,
        'status'               => CalendarEventStatusEnum::class,
        'date'                 => 'date',
        'sync_google_calendar' => 'boolean',
        'send_reminder'        => 'boolean',
        'paid'                 => 'boolean',
        'paid_at'              => 'datetime',
        'reminder_sent_at'     => 'datetime',
    ];

    protected $appends = ['is_payment_late', 'count_days_late', 'billing_due_date', 'billing_date_is_today'];

    // Cache para armazenar payment groups já consultados
    private static array $paymentGroupCache = [];

    // Cache para payment settings
    private ?object $cachedPaymentSetting = null;

    public function getIsPaymentLateAttribute(): bool
    {
        return $this->isPaymentLate();
    }

    public function getCountDaysLateAttribute(): int
    {
        return $this->countDaysLate();
    }

    public function getBillingDueDateAttribute(): ?string
    {
        return $this->getBillingDueDate();
    }

    public function getBillingDateIsTodayAttribute(): bool
    {
        return $this->isBillingDateToday();
    }

    /**
     * The "booted" method of the model.
     */
    protected static function boot(): void
    {
        parent::boot();

        static::creating(function ($model) {
            if (! $model->user_id && Auth::check()) {
                $model->user_id = Auth::id();
            }
        });
    }

    /**
     * Get the user that owns the AuraCalendarEvent
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the patient that owns the AuraCalendarEvent
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'patient_id', 'id');
    }

    /**
     *  Get whatsapp messages related to this calendar event
     */
    public function whatsappNotifications(): MorphMany
    {
        return $this->morphMany(WhatsappNotificationMessage::class, 'related');
    }

    /**
     * Metodo otimizado para obter payment setting com cache
     */
    private function getPaymentSetting(): ?object
    {
        if ($this->cachedPaymentSetting !== null) {
            return $this->cachedPaymentSetting;
        }

        // Tenta usar relação já carregada primeiro
        if ($this->relationLoaded('patient') && $this->patient && $this->patient->relationLoaded('paymentSetting')) {
            $this->cachedPaymentSetting = $this->patient->paymentSetting;

            return $this->cachedPaymentSetting;
        }

        // Se não estiver carregada, carrega explicitamente
        $this->loadMissing('patient.paymentSetting');
        $this->cachedPaymentSetting = optional($this->patient)->paymentSetting;

        return $this->cachedPaymentSetting;
    }

    /**
     * Verifica se o pagamento está pendente e atrasado (levar em consideração o payment_setting do paciente)
     */
    public function isPaymentLate(): bool
    {
        $paymentSetting = $this->getPaymentSetting();

        // Se não houver configuração de pagamento, defina o comportamento padrão
        if (! $paymentSetting) {
            return false;
        }

        $base_date = $this->getBaseDate();

        return match ($paymentSetting->recurrence) {
            Recurrence::PER_APPOINTMENT->value         => $this->isPerAppointmentLate(),
            Recurrence::PACKAGE_OF_APPOINTMENTS->value => $this->isPackageAppointmentLate($paymentSetting, $base_date),
            Recurrence::MONTHLY_FEE->value             => $this->isMonthlyFeeLate($paymentSetting, $base_date),
            default                                    => false,
        };
    }

    /**
     * Verifica se o dia do pagamento é hoje
     */
    public function isBillingDateToday(): bool
    {
        $paymentSetting = $this->getPaymentSetting();

        if (! $paymentSetting) {
            return false;
        }

        return match ($paymentSetting->recurrence) {
            Recurrence::PER_APPOINTMENT->value         => $this->isPerAppointmentBillingToday(),
            Recurrence::PACKAGE_OF_APPOINTMENTS->value => $this->isPackageAppointmentBillingToday($paymentSetting),
            Recurrence::MONTHLY_FEE->value             => $this->isMonthlyFeeBillingToday($paymentSetting),
            default                                    => false,
        };
    }

    /**
     * Conta quantos dias o pagamento está atrasado
     */
    public function countDaysLate(): int
    {
        if (! $this->isPaymentLate()) {
            return 0;
        }

        $paymentSetting = $this->getPaymentSetting();

        if (! $paymentSetting) {
            return 0;
        }

        $base_date = $this->getBaseDate();

        return match ($paymentSetting->recurrence) {
            Recurrence::PER_APPOINTMENT->value         => $this->countDaysLatePerAppointment(now()),
            Recurrence::PACKAGE_OF_APPOINTMENTS->value => $this->countDaysLatePackage($paymentSetting, $base_date),
            Recurrence::MONTHLY_FEE->value             => $this->countDaysLateMonthly($paymentSetting, $base_date),
        };
    }

    /**
     * Obtém a data de vencimento do pagamento no período atual
     */
    public function getBillingDueDate(): ?string
    {
        $paymentSetting = $this->getPaymentSetting();

        if (! $paymentSetting) {
            return null;
        }

        $dueDate = match ($paymentSetting->recurrence) {
            Recurrence::PER_APPOINTMENT->value         => $this->getPerAppointmentDueDate(),
            Recurrence::PACKAGE_OF_APPOINTMENTS->value => $this->getPackageAppointmentDueDate($paymentSetting),
            Recurrence::MONTHLY_FEE->value             => $this->getMonthlyFeeDueDate($paymentSetting),
            default                                    => null,
        };

        return $dueDate ? $dueDate->format('Y-m-d') : null;
    }

    /**
     * Verifica se pagamento por consulta está atrasado
     */
    private function isPerAppointmentLate(): bool
    {
        // For per-appointment, payment is late if today is after the appointment date
        $appointmentEndOfDay = $this->date->copy()->endOfDay();

        return now()->isAfter($appointmentEndOfDay);
    }

    /**
     * Verifica se hoje é o dia de cobrança para pagamento por consulta
     */
    private function isPerAppointmentBillingToday(): bool
    {
        return now()->isSameDay($this->date);
    }

    /**
     * Verifica se hoje é o dia de cobrança para pacote de consultas
     */
    private function isPackageAppointmentBillingToday($paymentSetting): bool
    {
        if ($paymentSetting->recurrence_cycle === RecurrenceCycle::MONTHLY->value) {
            $billingPeriod = $paymentSetting->send_billing_at
                ?? SendBillingPeriod::BEGIN_OF_CURRENT_MONTH->value;

            $dueDate = $this->getBillingPeriodDueDate($billingPeriod);

            return $dueDate ? now()->isSameDay($dueDate) : false;
        }

        if ($paymentSetting->recurrence_cycle === RecurrenceCycle::NUMBER_OF_APPOINTMENTS->value) {
            $lastEventInGroup = $this->getLastEventInPaymentGroup();

            return $lastEventInGroup ? now()->isSameDay($lastEventInGroup->date) : false;
        }

        return false;
    }

    /**
     * Verifica se hoje é o dia de cobrança para taxa mensal
     */
    private function isMonthlyFeeBillingToday($paymentSetting): bool
    {
        $billingPeriod = $paymentSetting->send_billing_at
            ?? SendBillingPeriod::BEGIN_OF_CURRENT_MONTH->value;

        $dueDate = $this->getBillingPeriodDueDate($billingPeriod);

        return $dueDate ? now()->isSameDay($dueDate) : false;
    }

    /**
     * Verifica se pagamento de pacote de consultas está atrasado
     */
    private function isPackageAppointmentLate($paymentSetting, $base_date): bool
    {
        if ($paymentSetting->recurrence_cycle === RecurrenceCycle::MONTHLY->value) {
            $billingPeriod = $paymentSetting->send_billing_at
                ?? SendBillingPeriod::BEGIN_OF_CURRENT_MONTH->value;

            return $this->isBillingPeriodLate($billingPeriod, $base_date);
        }

        if ($paymentSetting->recurrence_cycle === RecurrenceCycle::NUMBER_OF_APPOINTMENTS->value) {
            $lastEventInGroup = $this->getLastEventInPaymentGroup();

            return $lastEventInGroup ? $lastEventInGroup->date->isPast() : false;
        }

        return false;
    }

    /**
     * Verifica se taxa mensal está atrasada
     */
    private function isMonthlyFeeLate($paymentSetting, $base_date): bool
    {
        $billingPeriod = $paymentSetting->send_billing_at
            ?? SendBillingPeriod::BEGIN_OF_CURRENT_MONTH->value;

        return $this->isBillingPeriodLate($billingPeriod, $base_date);
    }

    /**
     * Verifica se o período de cobrança está atrasado
     */
    private function isBillingPeriodLate(string $billingPeriod, $base_date): bool
    {
        $today   = now();
        $dueDate = $this->getBillingPeriodDueDate($billingPeriod);

        if (! $dueDate) {
            return false;
        }

        // Add grace days to due date
        $dueDateWithGrace = $dueDate->copy()->addDays($this->graceDays);

        return $today->isAfter($dueDateWithGrace);
    }

    /**
     * Conta dias de atraso para pagamento per_appointment
     */
    private function countDaysLatePerAppointment($base_date): int
    {
        // Calculate how many days have passed since the appointment date
        $appointmentDate = $this->date->copy()->startOfDay();
        $today           = $base_date->copy()->startOfDay();

        // If today is after appointment date, calculate days late
        if ($today->isAfter($appointmentDate)) {
            return $today->diffInDays($appointmentDate, false) * -1;
        }

        // If today is before appointment date, calculate days until appointment date
        if ($appointmentDate->isAfter($today)) {
            return $today->diffInDays($appointmentDate);
        }

        return 0;
    }

    /**
     * Conta dias de atraso para package_of_appointments
     */
    private function countDaysLatePackage($paymentSetting, $base_date): int
    {
        if ($paymentSetting->recurrence_cycle === RecurrenceCycle::MONTHLY->value) {
            $billingPeriod = $paymentSetting->send_billing_at
                ?? SendBillingPeriod::BEGIN_OF_CURRENT_MONTH->value;

            return $this->countDaysLateBillingPeriod($billingPeriod, $base_date);
        }

        if ($paymentSetting->recurrence_cycle === RecurrenceCycle::NUMBER_OF_APPOINTMENTS->value) {
            $lastEventInGroup = $this->getLastEventInPaymentGroup();

            if (! $lastEventInGroup) {
                return 0;
            }

            $dueDate = $lastEventInGroup->date->copy()->addDays($this->graceDays);

            // Calculate days late (positive if overdue, negative if not due yet)
            $daysLate = $base_date->diffInDays($dueDate, false) * -1;

            return max(0, $daysLate);
        }

        return 0;
    }

    /**
     * Conta dias de atraso para monthly_fee
     */
    private function countDaysLateMonthly($paymentSetting, $base_date): int
    {
        $billingPeriod = $paymentSetting->send_billing_at
            ?? SendBillingPeriod::BEGIN_OF_CURRENT_MONTH->value;

        return $this->countDaysLateBillingPeriod($billingPeriod, $base_date);
    }

    /**
     * Conta dias de atraso baseado no período de cobrança
     */
    private function countDaysLateBillingPeriod(string $billingPeriod, $base_date): int
    {
        $today   = now();
        $dueDate = $this->getBillingPeriodDueDate($billingPeriod);

        if (! $dueDate) {
            return 0;
        }

        // Add grace days to due date
        $dueDateWithGrace = $dueDate->copy()->addDays($this->graceDays);

        // Calculate days late (positive if overdue, negative if not due yet)
        $daysLate = $today->diffInDays($dueDateWithGrace, false) * -1;

        return max(0, $daysLate);
    }

    /**
     * Obtém a data base para cálculos de pagamento
     */
    private function getBaseDate()
    {
        $paymentSetting = $this->getPaymentSetting();

        if (! $paymentSetting) {
            return null;
        }

        switch ($paymentSetting->recurrence) {
            case Recurrence::PER_APPOINTMENT->value:
                return $this->date;
            case Recurrence::PACKAGE_OF_APPOINTMENTS->value:
                if ($paymentSetting->recurrence_cycle === RecurrenceCycle::MONTHLY->value) {
                    $billingPeriod = $paymentSetting->send_billing_at
                        ?? SendBillingPeriod::BEGIN_OF_CURRENT_MONTH->value;

                    return $this->getBillingPeriodDueDate($billingPeriod);
                } else {
                    $lastEventInGroup = $this->getLastEventInPaymentGroup();

                    return $lastEventInGroup ? $lastEventInGroup->date : null;
                }
                // no break
            case Recurrence::MONTHLY_FEE->value:
                $billingPeriod = $paymentSetting->send_billing_at
                    ?? SendBillingPeriod::BEGIN_OF_CURRENT_MONTH->value;

                return $this->getBillingPeriodDueDate($billingPeriod);
            default:
                return null;
        }
    }

    /**
     * Obtém o último evento do grupo de pagamento com cache otimizado
     */
    private function getLastEventInPaymentGroup(): ?AuraCalendarEvent
    {
        if (! $this->payment_group_hash) {
            return null;
        }

        // Verifica cache primeiro
        $cacheKey = 'payment_group_' . $this->payment_group_hash;

        if (isset(self::$paymentGroupCache[$cacheKey])) {
            return self::$paymentGroupCache[$cacheKey];
        }

        // Busca no banco e armazena no cache
        $lastEvent = AuraCalendarEvent::where('payment_group_hash', $this->payment_group_hash)
            ->orderBy('date', 'desc')
            ->first();

        self::$paymentGroupCache[$cacheKey] = $lastEvent;

        return $lastEvent;
    }

    /**
     * Obtém a data de vencimento para pagamento por consulta
     */
    private function getPerAppointmentDueDate(): ?\Carbon\Carbon
    {
        return $this->date;
    }

    /**
     * Obtém a data de vencimento para pacote de consultas
     */
    private function getPackageAppointmentDueDate($paymentSetting): ?\Carbon\Carbon
    {
        if ($paymentSetting->recurrence_cycle === RecurrenceCycle::MONTHLY->value) {
            $billingPeriod = $paymentSetting->send_billing_at
                ?? SendBillingPeriod::BEGIN_OF_CURRENT_MONTH->value;

            return $this->getBillingPeriodDueDate($billingPeriod);
        }

        if ($paymentSetting->recurrence_cycle === RecurrenceCycle::NUMBER_OF_APPOINTMENTS->value) {
            $lastEventInGroup = $this->getLastEventInPaymentGroup();

            return $lastEventInGroup ? $lastEventInGroup->date : null;
        }

        return null;
    }

    /**
     * Obtém a data de vencimento para taxa mensal
     */
    private function getMonthlyFeeDueDate($paymentSetting): ?\Carbon\Carbon
    {
        $billingPeriod = $paymentSetting->send_billing_at
            ?? SendBillingPeriod::BEGIN_OF_CURRENT_MONTH->value;

        return $this->getBillingPeriodDueDate($billingPeriod);
    }

    /**
     * Obtém a data de vencimento baseada no período de cobrança
     */
    private function getBillingPeriodDueDate(string $billingPeriod): ?\Carbon\Carbon
    {
        $base_date = Carbon::createFromDate($this->date);

        return match ($billingPeriod) {
            SendBillingPeriod::BEGIN_OF_CURRENT_MONTH->value => $base_date->copy()->firstOfMonth()->addDays(4),
            SendBillingPeriod::MID_OF_CURRENT_MONTH->value   => $base_date->copy()->firstOfMonth()->addDays(14),
            SendBillingPeriod::END_OF_CURRENT_MONTH->value   => $base_date->copy()->firstOfMonth()->addDays(24),
            SendBillingPeriod::BEGIN_OF_NEXT_MONTH->value    => $base_date->copy()->addMonth()->firstOfMonth()->addDays(4),
            default                                          => null,
        };
    }

    /**
     * Get the payment_group of this event if exists.
     */
    public function payment_group(): ?AuraCalendarEvent
    {
        if (! $this->payment_group_hash) {
            return null;
        }

        return AuraCalendarEvent::where('payment_group_hash', $this->payment_group_hash)->first();
    }

    /**
     * Override toArray to format the date field for frontend consumption.
     * This ensures the date is returned as Y-m-d format instead of ISO format.
     */
    public function toArray(): array
    {
        $array = parent::toArray();

        // Format the date field as Y-m-d for consistent frontend handling
        if (isset($array['date']) && $this->date) {
            $array['date'] = $this->date->format('Y-m-d');
        }

        return $array;
    }

    public function shouldSyncWithGoogle(): bool
    {
        return $this->sync_google_calendar;
    }

    /**
     * Método para limpar cache quando necessário (útil em testes ou operações em lote)
     */
    public static function clearPaymentGroupCache(): void
    {
        self::$paymentGroupCache = [];
    }

    /**
     * Scope para pré-carregar todas as relações necessárias
     */
    public function scopeWithPaymentData($query)
    {
        return $query->with(['patient.paymentSetting']);
    }

    /**
     * Método estático para buscar eventos com todas as relações carregadas
     */
    public static function withAllPaymentRelations()
    {
        return static::with(['patient.paymentSetting']);
    }
}
