<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;

use App\Enums\User\UserStatusEnum;
use App\Enums\UserRoleEnum;
use App\Models\Patients\Patient;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\Tools\Notifications\WhatsappNotificationMessage;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\{HasMany};
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Cashier\{Billable};

class User extends Authenticatable
{
    use HasFactory;
    use Notifiable;
    use Billable;

    protected $fillable = [
        'name',
        'email',
        'phone',
        'value',
        'open_hour',
        'close_hour',
        'password',
        'trial_ends_at',
        'role' => UserRoleEnum::class,
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at'             => 'datetime',
            'trial_ends_at'                 => 'datetime',
            'password'                      => 'hashed',
            'preferences'                   => 'boolean',
            'role'                          => UserRoleEnum::class,
            'status'                        => UserStatusEnum::class,
            'show_digits_values'            => 'boolean',
            'finance_settings_defined'      => 'boolean',
            'finance_auto_approve_payments' => 'boolean',
        ];
    }

    public function calendarEvents(): HasMany
    {
        return $this->hasMany(AuraCalendarEvent::class, 'user_id', 'id');
    }

    /**
     * Relação entre o usuário e Pacientes.
     *
     * @return HasMany
     */
    public function patients(): HasMany
    {
        return $this->hasMany(Patient::class);
    }

    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class);
    }

    public function hours_saved_with_aura_this_month(): float
    {
        $interval_start = now()->startOfMonth();
        $interval_end   = now()->endOfMonth();
        $weight         = 5 / 60; // Tempo em horas que o psi demora para agendar e cobrar uma sessão

        // Pegar todas as sessões do usuário no mês atual
        $appointments_count = $this->calendarEvents()->whereBetween('date', [$interval_start, $interval_end])->count();
        $hours_saved = $appointments_count * $weight;

        return $hours_saved;
    }

    /**
     * Relação entre o usuário e notificações do whatsapp.
     *
     * @return HasMany
     */
    public function whatsappNotifications()
    {
        return $this->hasMany(WhatsappNotificationMessage::class, 'user_id');
    }

    /**
     * Relação entre o usuário e as assinaturas.
     *
     * @return HasMany
     */
    public function old_subscriptions(): HasMany
    {
        return $this->hasMany(OldSubscription::class);
    }

    /**
     * Verifica se o usuário tem uma assinatura antiga ativa.
     *
     * @return bool
     */
    public function hasActiveOldSubscription(): bool
    {
        return $this->old_subscriptions()
            ->where('status', 'ACTIVE')
            ->where('expires_at', '>', now())
            ->exists();
    }

    public function notifications(): HasMany
    {
        return $this->hasMany(Notification::class);
    }

    public function finances(): HasMany
    {
        return $this->hasMany(Finance::class);
    }

    public function formatCurrency(float $amount): string
    {
        return number_format($amount, 2, ',', '.');
    }
    public function getTotalFinance()
    {
        $total = $this->finances()->sum('value');

        return $this->formatCurrency($total);
    }

    public function getCurrentMonthFinance($status = null)
    {
        // Define o locale para português
        Carbon::setLocale('pt');

        // Obtém o mês e o ano atuais
        $date     = Carbon::now()->format('Y-m-d');
        $mesAtual = Carbon::now()->month;
        $anoAtual = Carbon::now()->year;

        // Obtém o nome do mês atual em português
        $nomeMesAtual = Carbon::now()->translatedFormat('F'); // Usa translatedFormat para garantir o locale

        // Inicia a query para filtrar os pagamentos do mês atual
        $query = $this->finances()
            ->where('date', $date); // Filtra pelo mês
        // ->whereYear('created_at', $date); // Filtra pelo ano

        // Filtra por status, se fornecido
        if ($status) {
            $query->where('status', $status); // Filtra pelo status especificado
        }

        // Soma os valores dos pagamentos filtrados
        $total = $query->sum('value');

        // Retorna um array com o nome do mês e o valor total formatado
        return [
            'month' => $nomeMesAtual,
            'year'  => $anoAtual,
            'total' => $this->formatCurrency($total),
        ];
    }

    public function getTotalPaid()
    {
        $paid = $this->finances()->where('status', 'paid')->sum('value');

        return $this->formatCurrency($paid);
    }

    public function getTotalPending()
    {
        $pending = $this->finances()->where('status', 'pending')->sum('value');

        return $this->formatCurrency($pending);
    }

    public function alerts(): HasMany
    {
        return $this->hasMany(Alert::class);
    }

    public function appointmentNotes(): HasMany
    {
        return $this->hasMany(AppointmentNote::class);
    }

    public function prontuarios(): HasMany
    {
        return $this->hasMany(MedicalRecord::class);
    }

    public function isAdmin(): bool
    {
        return $this->role === UserRoleEnum::ADMIN;
    }

    public function folders(): HasMany
    {
        return $this->hasMany(Folder::class);
    }

    public function files(): HasMany
    {
        return $this->hasMany(File::class);
    }

    public function onGenericTrial(): bool
    {
        return $this->trial_ends_at && now()->lessThan($this->trial_ends_at);
    }

    public function hasUsedTrial(): bool
    {
        return $this->trial_ends_at !== null;
    }

    public function hasExpiredGenericTrial(): bool
    {
        return $this->trial_ends_at && now()->greaterThan($this->trial_ends_at);
    }

    public function trialDaysLeft(): int|null
    {
        if ($this->trial_ends_at === null) {
            return null;
        }

        if (now()->greaterThan($this->trial_ends_at)) {
            return 0;
        }

        return now()->diffInDays($this->trial_ends_at, false);
    }
}
