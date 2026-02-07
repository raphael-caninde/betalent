<?php

namespace App\Models;

use App\Enums\MaritalStatusEnum;
use Filament\Tables\Columns\Layout\Panel;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\Permission\Models\Role;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class Person extends Model implements HasMedia
{
    use SoftDeletes;
    use InteractsWithMedia;
    use HasFactory;

    protected $fillable = [
        'name',
        'phone',
        'email',
        'password',
        'cpf',
        'rg',
        'marital_status',
        'profession',
        'created_by',
        'customer_id',
        'address_id',
        'bank_account_id',
        'spouse_id',
        'responsible_id',
        'status',
        'birthdate'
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

    public function bankAccount()
    {
        return $this->belongsTo(BankAccount::class);
    }

    public function spouse()
    {
        return $this->belongsTo(Person::class, foreignKey: 'spouse_id');
    }

    public function roles()
    {
        return $this->belongsToMany(Role::class, 'people_roles', 'people_id', 'role_id');
    }

    public function company()
    {
        return $this->hasOne(Company::class, 'responsible_id');
    }

    public function registerMediaConversions(Media $media = null): void
    {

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
    public function getFullAddressAttribute()
    {

        return "Rua {$this->address->street},  {$this->address->number}- {$this->address->neighborhood}- {$this->address->zip_code}";
    }

    public function wallet()
    {
        return $this->morphOne(Wallet::class, 'userable');
    }

    public function trail()
    {
        return $this->hasOne(Trail::class);
    }

    public function client_simulation_history()
    {
        return $this->hasMany(ClientSimulationHistory::class);
    }

    public function canAccessPanel(Panel $panel): bool
    {
        return true; // str_ends_with($this->email, '@captur.vc'); //&& $this->hasVerifiedEmail();
    }

    public function capturs()
    {
        return $this->hasMany(Captur::class, 'people_id');
    }
}
