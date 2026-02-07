<?php

namespace App\Models\Patients;

use App\Helpers\PhoneHelper;
use App\Models\{
    Appointment,
    Contact,
    Finance,
    Package,
    PackageAppointment,
    Tools\AuraCalendar\Events\AuraCalendarEvent,
    User
};
use App\Models\Tools\Notifications\WhatsappNotificationMessage;
use App\Observers\PatientObserver;
use App\Scopes\UserScope;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany, HasManyThrough, HasOne};
use Illuminate\Notifications\Notifiable;

/**
 * @method static select(string $string, string $string1)
 * @method static findOrFail(mixed $patient_id)
 */
#[ObservedBy([PatientObserver::class])]
class Patient extends Model
{
    use HasFactory;
    use Notifiable;

    /*
    |--------------------------------------------------------------------------
    | Boot / Global Scopes
    |--------------------------------------------------------------------------
    */
    protected static function booted(): void
    {
        static::addGlobalScope(new UserScope);
    }

    /*
    |--------------------------------------------------------------------------
    | Mass Assignment / Casts
    |--------------------------------------------------------------------------
    */
    protected $fillable = [
        'user_id',
        'name',
        'email',
        'phone',
        'cpf',
        'birthdate',
        'country',
        'city',
        'state',
    ];

    protected $casts = [
        'birthdate' => 'date',
    ];

    /*
    |--------------------------------------------------------------------------
    | Relationships
    |--------------------------------------------------------------------------
    */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** Contatos do paciente */
    public function contacts(): HasMany
    {
        return $this->hasMany(Contact::class);
    }

    /** Eventos de calendário (Aura) */
    public function calendarEvents(): HasMany
    {
        return $this->hasMany(AuraCalendarEvent::class);
    }

    /** Notificações do WhatsApp enviadas para este paciente */
    public function whatsappNotifications()
    {
        return $this->hasMany(WhatsappNotificationMessage::class, 'patient_id');
    }

    /** Atendimentos individuais */
    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class);
    }

    /** Finanças (lançamentos) */
    public function finances(): HasMany
    {
        return $this->hasMany(Finance::class);
    }

    /** Configurações gerais do paciente */
    public function settings(): HasOne
    {
        return $this->hasOne(PatientSetting::class);
    }

    /** Pacotes do paciente */
    public function package(): HasMany
    {
        return $this->hasMany(Package::class);
    }

    /** Atendimentos de pacotes (via relação) */
    public function packageAppointments(): HasManyThrough
    {
        return $this->hasManyThrough(PackageAppointment::class, Package::class);
    }

    /** Configuração única de agendamento (appointment) do paciente */
    public function appointmentSetting(): HasOne
    {
        return $this->hasOne(PatientAppointmentSetting::class);
    }

    /** Configuração única de pagamento do paciente */
    public function paymentSetting(): HasOne
    {
        return $this->hasOne(PatientPaymentSetting::class);
    }

    /*
    |--------------------------------------------------------------------------
    | Stats / Aggregates
    |--------------------------------------------------------------------------
    */
    public function getTotalAppointments(): int
    {
        return $this->appointments()->count();
    }

    public function getTotalAppointmentsByStatus(string $status): int
    {
        return $this->appointments()->where('status', $status)->count();
    }

    public function getTotalAppointmentsByMultipleStatus(array $statuses): int
    {
        return $this->appointments()->whereIn('status', $statuses)->count();
    }

    public function getTotalFinance(): string
    {
        $total = (float) $this->finances()->sum('value');

        return $this->formatCurrency($total);
    }

    public function getTotalPaid(): string
    {
        $paid = (float) $this->finances()->where('status', 'paid')->sum('value');

        return $this->formatCurrency($paid);
    }

    public function getTotalPending(): string
    {
        $pending = (float) $this->finances()->where('status', 'pending')->sum('value');

        return $this->formatCurrency($pending);
    }

    public function countTotalPending(): int
    {
        $individual_pending_payments = $this->calendarEvents()
            ->where('payment_hash', '!=', null)
            ->where('payment_group_hash', null)
            ->where('paid', false)
            ->count();

        $pending_payment_groups = $this->calendarEvents()
            ->where('payment_hash', '!=', null)
            ->where('payment_group_hash', '!=', null)
            ->where('paid', false)
            ->distinct('payment_group_hash')
            ->count('payment_group_hash');

        return $individual_pending_payments + $pending_payment_groups;
    }

    public function countTotalAppointments(): int
    {
        return $this->calendarEvents()->count();
    }

    /*
    |--------------------------------------------------------------------------
    | Accessors / Helpers
    |--------------------------------------------------------------------------
    */

    /** Formata o phone usando PhoneHelper */
    protected function phone(): Attribute
    {
        return Attribute::make(
            get: function ($value) {
                if ($value === null) {
                    return null;
                }

                $sanitized = PhoneHelper::sanitize($value, $this->country);

                // Se a sanitização falhar, retorna apenas os dígitos do valor original
                if ($sanitized === null) {
                    return preg_replace('/\D/', '', $value) ?: null;
                }

                return $sanitized;
            },
            set: function ($value) {
                if ($value === null) {
                    return null;
                }

                $sanitized = PhoneHelper::sanitize($value, $this->country);

                // Se a sanitização falhar, salva apenas os dígitos
                if ($sanitized === null) {
                    return preg_replace('/\D/', '', $value) ?: null;
                }

                return $sanitized;
            }
        );
    }

    protected function formatCurrency(float $amount): string
    {
        return number_format($amount, 2, ',', '.');
    }
}
