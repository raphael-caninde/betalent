<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Composition extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name',
        'cpf',
        'email',
        'phone',
        'type',
        'transfer_type',
        'transfer_data',
        'seller_id',
        'real_estate_id',
        'company_id',
    ];
    
    protected $casts = [
        'transfer_data' => 'array',
        'deleted_at' => 'datetime'
    ];

    public function wallet(): MorphOne
    {
        return $this->morphOne(Wallet::class, 'userable');
    }

    public function financialAccount(): MorphOne
    {
        return $this->morphOne(FinancialAccount::class, 'userable');
    }

    public function compositionTrails(): HasMany
    {
        return $this->hasMany(CompositionTrail::class);
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(Person::class, 'seller_id');
    }
    
    public function realEstate(): BelongsTo
    {
        return $this->belongsTo(Person::class, 'real_estate_id');
    }
    
    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class, 'company_id');
    }
}
