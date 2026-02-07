<?php

namespace App\Models;

use App\Enums\ClientsStatusEnum;
use App\Models\Wallet;
use Filament\Models\Contracts\FilamentUser;
use Filament\Panel;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;

class Client extends Authenticatable implements FilamentUser, HasMedia
{
    use HasApiTokens;
    use HasFactory;
    use Notifiable;
    use InteractsWithMedia;
    use SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'phone',
        'password',
        'description',
        'status',
        'cpf',
        'birthdate',
        'proof_of_income'
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'status' => ClientsStatusEnum::class,
    ];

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


}
