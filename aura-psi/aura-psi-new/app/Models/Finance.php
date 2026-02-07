<?php

namespace App\Models;

use App\Enums\FollowUps\FollowUpTypeEnum;
use App\Models\Patients\Patient;
use App\Scopes\UserScope;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany, HasOne};

class Finance extends Model
{
    use HasFactory;

    protected static function booted(): void
    {
        static::addGlobalScope(new UserScope());
    }

    protected $casts = [
        'automatic_reminder' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    protected function formatCurrency(float $amount): string
    {
        return number_format($amount, 2, ',', '.');
    }

    public function getTotal()
    {
        $total = $this->sum('value');

        return $this->formatCurrency($total);
    }

    public function followUps(): HasMany
    {
        return $this->hasMany(FollowUp::class);
    }

    public function followUpReenvio(): HasOne
    {
        return $this->hasOne(FollowUp::class)->where('category', FollowUpTypeEnum::FOLLOW_UP->value);
    }

    public function followUpVencimento(): HasOne
    {
        return $this->hasOne(FollowUp::class)->where('category', FollowUpTypeEnum::CHARGE_DUE_DATE->value);
    }

    // public function getTotalPaid()
    // {
    //     $paid = $this->finances()->where('status', 'paid')->sum('value');
    //     return $this->formatCurrency($paid);
    // }

    // public function getTotalPending()
    // {
    //     $pending = $this->finances()->where('status', 'pending')->sum('value');
    //     return $this->formatCurrency($pending);
    // }
}
