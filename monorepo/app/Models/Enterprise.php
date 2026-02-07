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

class Enterprise extends Model implements HasMedia
{
    use SoftDeletes;
    use InteractsWithMedia;
    use HasFactory;

    protected $casts = [
        'unity_media_value' => MoneyRealCast::class,
    ];

    protected $fillable = [
        'address_id',
        'name',
        'slug',
        'description',
        'latitude',
        'longitude',
        'units_min_size',
        'units_max_size',
        'units_min_bedroom',
        'units_max_bedroom',
        'units_min_bathroom',
        'units_max_bathroom',
        'units_min_bathroom_suites',
        'units_max_bathroom_suites',
        'units_min_parking',
        'units_max_parking',
        'company_id',
        'sub_description',
        'unity_media_value',
        'show_site',
        'show_availabilitie',
        'units',
        'delivery_year',
        'construction_id',
    ];

    /**
     * @return BelongsTo
     */
    public function address(): BelongsTo
    {
        return $this->belongsTo(Address::class);
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function features()
    {
        return $this->belongsToMany(Feature::class, 'enterprise_features');
    }

    public function realEstateAgencies()
    {
        return $this->hasMany(RealEstateAgency::class);
    }

    public function properties(): HasMany
    {
        return $this->hasMany(Property::class);
    }

    public function constructionCompany(): BelongsTo
    {
        return $this->belongsTo(ConstructionCompany::class , 'construction_id');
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

}
