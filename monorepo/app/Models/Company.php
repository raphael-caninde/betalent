<?php

namespace App\Models;

use App\Enums\MaritalStatusEnum;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class Company extends Model implements HasMedia
{
    use SoftDeletes;
    use InteractsWithMedia;
    use HasFactory;

    protected $fillable = [
        'social_reason',
        'fantasy_name',
        'cnpj',
        'phone',
        'company_type',
        'address_id',
        'email',
        'marital_status',
        'creci',
        'responsible_id',
        'bank_account_id',
        'created_by',
        'is_real_estate'
    ];

    protected $casts = [
        'marital_status' => MaritalStatusEnum::class,
    ];

    /**
     * @return BelongsTo
     */
    public function address(): BelongsTo
    {
        return $this->belongsTo(Address::class);
    }

    public function responsible()
    {
        return $this->belongsTo(Person::class, 'responsible_id');
    }

    public function bankAccount()
    {
        return $this->belongsTo(BankAccount::class);
    }

    public function capturs()
    {
        return $this->hasMany(related: Captur::class, foreignKey: 'company_id');
    }

    public function financialAccount(): MorphOne
    {
        return $this->morphOne(FinancialAccount::class, 'userable');
    }

    public function wallet(): MorphOne
    {
        return $this->morphOne(Wallet::class, 'userable');
    }

    public function registerMediaConversions(Media $media = null): void
    {
        $this->addMediaConversion('logo')
            ->width(120)
            ->height(80)
            ->nonQueued();
    }

    public function addMediaFile($file, $collectionName = 'default')
    {
        $this->addMedia($file)
            ->toMediaCollection($collectionName);
    }
    public function getFullAddressAttribute()
    {

        return "Rua {$this->address->street},  {$this->address->number}- {$this->address->neighborhood}- {$this->address->zip_code}";
    }

    public function properties(): HasMany
    {
        return $this->hasMany(Property::class, 'company_id');
    }

    public function brokers()
    {
        return $this->belongsToMany(
            Person::class,
            'capturs',
            'company_id',
            'people_id'
        )->withPivot('creci', 'created_at');
    }

    public function allBrokers()
    {
        $companyBrokers = $this->brokers;
        $responsible = $this->responsible;

        return collect([$responsible])
            ->merge($companyBrokers)
            ->unique('id')
            ->filter();
    }

    public function getDisplayNameAttribute()
    {
        return $this->fantasy_name ?: $this->social_reason;
    }
}
