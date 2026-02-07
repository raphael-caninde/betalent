<?php

namespace App\Models;

use App\Models\Patients\Patient;
use App\Scopes\UserScope;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, BelongsToMany};
use Illuminate\Database\Eloquent\Relations\HasMany;

class Package extends Model
{
    use HasFactory;

    protected function casts()
    {
        return [
            'paid'              => 'boolean',
            'automatic_billing' => 'boolean',
            'sync_with_finance' => 'boolean',
        ];
    }
    protected static function booted()
    {
        static::addGlobalScope(new UserScope());
    }

    public function appointments(): BelongsToMany
    {
        return $this->belongsToMany(Appointment::class, 'package_appointment')
            ->withPivot('user_id')
            ->withTimestamps();
    }

    public function finances(): BelongsToMany
    {
        return $this->belongsToMany(Finance::class, 'package_appointment')
            ->withPivot('user_id')
            ->withTimestamps();
    }

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function followUps(): HasMany
    {
        return $this->hasMany(FollowUp::class);
    }

}
