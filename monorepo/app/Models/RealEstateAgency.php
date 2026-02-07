<?php

namespace App\Models;

use App\Jobs\SendPendingNotificationJob;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class RealEstateAgency extends Model implements HasMedia
{
    use SoftDeletes;
    use InteractsWithMedia;
    use HasFactory;

    protected $casts = [
    ];

    protected $fillable = [
        'enterprise_id',
        'company_id',
        'captur_id',
        'created_by',
        'property_id', 
        'status'
    ];
    

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class); 
    }

    public function captur(): BelongsTo
    {
        return $this->belongsTo(Person::class);
    }

    public function enterprise(): BelongsTo
    {
        return $this->belongsTo(Enterprise::class);

    }    public function user(): BelongsTo      
    {
        return $this->belongsTo(User::class);
    }

    public function property()
    {
        return $this->belongsTo(Property::class);
    }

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
            ->toMediaCollection( $collectionName);
    }

    public function addMultipleMediaFiles(array $files, $collectionName = 'gallery')
    {
        foreach ($files as $file) {
            $this->addMedia($file)
                 ->toMediaCollection($collectionName);
        }
    }

    protected static function booted(): void
    {
        static::updated(function ($realEstateAgency) {
            if ($realEstateAgency->isDirty('status') && $realEstateAgency->status === 'pending_subscription') {
                SendPendingNotificationJob::dispatch( $realEstateAgency);
            }
        });
    }

}

