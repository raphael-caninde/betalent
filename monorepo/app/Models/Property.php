<?php

namespace App\Models;

use App\Casts\MoneyRealCast;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;


class Property extends Model implements HasMedia
{
    use SoftDeletes;
    use InteractsWithMedia;
    use HasFactory;

    protected $casts = [
        'value' => MoneyRealCast::class,
    ];

    protected $fillable = [
        'enterprise_id',
        'seller_id',
        'company_id',
        'broker_id',
        'status',
        'name',
        'slug',
        'description',
        'value',
        'projected_value',
        'square_meter',
        'solar_position',
        'floor',
        'grill',
        'balcony',
        'parking_number',
        'bedroom_number',
        'bathroom_number',
        'suites_number',
        'registration_number',
        'garage_number',
        'water_register',
        'unity_tax_number',
        'unit_number',
        'created_by',
        'condominium_manager',
        'type',
        'address_id',
        'condo_value',
        'property_tax_value',
        'photo_url'
    ];

    public function enterprise(): BelongsTo
    {
        return $this->belongsTo(Enterprise::class);
    }
    public function trail(): HasMany
    {
        return $this->hasMany(Trail::class);
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(Person::class);
    }


    public function realEstateAgencies()
    {
        return $this->hasMany(RealEstateAgency::class);
    }
    public function getInstallmentExpected()
    {
        // Substitua esta lógica de cálculo pelo que for adequado ao seu caso
        return number_format(((($this->projected_value * 1.20) * 0.15) / 24), 2, ',', '.');
    }


    public function user()
    {
        return $this->belongsTo(User::class);
    }
    /**
     * @param Media|null $media
     * @return void
     */
    public function registerMediaConversions(Media $media = null): void
    {
        $this->addMediaConversion('thumb')
            ->width(368)
            ->height(232)
            ->quality(80)
            ->nonQueued();

        $this
            ->addMediaConversion('image')
            ->width(1920)
            ->height(1080)
            ->quality(90)
            ->nonQueued();

        $this
            ->addMediaConversion('gallery')
            ->width(1040)
            ->height(600)
            ->quality(80)
            ->nonQueued();
    }

    public function addMediaFile($file, $collectionName = 'default')
    {
        $this->addMedia($file)
            ->toMediaCollection($collectionName);
    }

    public function addMultipleMediaFiles(array $files, $collectionName = 'gallery')
    {
        foreach ($files as $file) {
            $this->addMedia($file)
                 ->toMediaCollection($collectionName);
        }
    }

    public function features()
    {
        return $this->belongsToMany(Feature::class, 'property_features', 'property_id', 'feature_id');
    }

    public function address(): BelongsTo
    {
        return $this->belongsTo(Address::class);
    }

    public function broker()
    {
        return $this->belongsTo(Person::class, 'broker_id');
    }

}

