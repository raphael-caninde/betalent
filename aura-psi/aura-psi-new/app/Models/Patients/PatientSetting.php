<?php

namespace App\Models\Patients;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PatientSetting extends Model
{
    use HasFactory;

    protected $fillable = [
        'patient_id',
        'recurrence',
        'value',
        'appointment_start',
        'appointment_end',
        'automatic_reminder',
        'automatic_billing',
        'synchronize_with_finance',
        'billing_type',
        'billing_at',
        'filled',
    ];

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    protected function casts()
    {
        return [
            'automatic_billing'        => 'boolean',
            'automatic_reminder'       => 'boolean',
            'synchronize_with_finance' => 'boolean',
            'filled'                   => 'boolean',
        ];
    }
}
