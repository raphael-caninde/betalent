<?php

namespace App\Models\Patients;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PatientAppointmentSetting extends Model
{
    use HasFactory;

    protected $table = 'patient_appointment_settings';

    protected $guarded = [];

    protected $casts = [
        'send_reminder' => 'bool',
    ];

    /*
    |--------------------------------------------------------------------------
    | Relationships
    |--------------------------------------------------------------------------
    */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    /*
    |--------------------------------------------------------------------------
    | Accessors & Mutators
    |--------------------------------------------------------------------------
    */
    protected function startTime(): Attribute
    {
        return Attribute::make(
            get: fn (?string $value) => $this->normalizeTime($value),
            set: fn (?string $value) => $this->normalizeTime($value)
        );
    }

    protected function sendReminderAt(): Attribute
    {
        return Attribute::make(
            get: fn (?string $value) => $this->normalizeTime($value),
            set: fn (?string $value) => $this->normalizeTime($value)
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Scopes
    |--------------------------------------------------------------------------
    */
    public function scopeForWeekday($query, string $weekday)
    {
        return $query->where('weekday', strtolower($weekday));
    }

    /*
    |--------------------------------------------------------------------------
    | Helpers
    |--------------------------------------------------------------------------
    */
    private function normalizeTime(?string $value): ?string
    {
        if (blank($value)) {
            return null;
        }

        try {
            return Carbon::parse($value)->format('H:i');
        } catch (\Throwable) {
            return $value;
        }
    }
}
