<?php

namespace App\Models;

use App\Enums\Tools\Appointments\{
    AppointmentRecurrenceEnum,
    AppointmentStatusEnum
};
use App\Models\Patients\Patient;
use App\Scopes\UserScope;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, BelongsToMany, HasMany, HasOne};
use Illuminate\Support\Str;

class Appointment extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'patient_id',
        'value',
        'date',
        'start_time',
        'end_time',
        'automatic_reminder',
        'notify_at',
        'notify_status',
        'recurrence',
        'status',
        'confirmed',
        'confirmation_time',
        'confirmation_token',
        'type',
        'online',
        'observation',
    ];

    // protected $appends = ['frequency'];

    protected $casts = [
        'recurrence'         => AppointmentRecurrenceEnum::class,
        'status'             => AppointmentStatusEnum::class,
        'automatic_reminder' => 'boolean',
        'online'             => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function packages(): BelongsToMany
    {
        return $this->belongsToMany(Package::class, 'package_appointment')
            ->withPivot('user_id')
            ->withTimestamps();
    }

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function frequency(): HasOne
    {
        return $this->hasOne(Frequencies::class);
    }

    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class);
    }

    public function followUps(): HasMany
    {
        return $this->hasMany(FollowUp::class);
    }

    // protected function appointmentPresence()
    // {
    //     return new Attribute(
    //         get: fn () => Frequencies::where('appointment_id', $this->id)->first() ? true : false,
    //     );
    // }

    public function payment(): HasOne
    {
        return $this->hasOne(Finance::class);
    }

    // Método para verificar se a sessão está confirmada
    public function isConfirmed()
    {
        return $this->status == AppointmentStatusEnum::CONFIRMED->value;
    }

    // Método para verificar se a sessão está cancelada
    public function isCancelled()
    {
        return $this->status == AppointmentStatusEnum::CANCELLED->value;
    }

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($appointment) {
            $appointment->confirmation_token = Str::random(32);
        });
    }

    protected static function booted()
    {
        static::addGlobalScope(new UserScope());
    }

}
