<?php

namespace App\Models\Patients;

use App\Observers\Patients\PatientPaymentSettingObserver;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[ObservedBy([PatientPaymentSettingObserver::class])]
class PatientPaymentSetting extends Model
{
    use HasFactory;

    protected $table = 'patient_payment_settings';

    protected $guarded = [];

    protected $casts = [
        'send_billing' => 'bool',
        'price'        => 'decimal:2',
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
    protected function sendBillingAt(): Attribute
    {
        return Attribute::make(
            get: fn (?string $value) => $this->normalizeTime($value),
            set: fn (?string $value) => $this->normalizeTime($value)
        );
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
