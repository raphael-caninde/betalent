<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Trail extends Model
{
    use SoftDeletes;
    use HasFactory;

    public const ROLE_SELLER = 4;
    public const ROLE_REAL_ESTATE= 2;

    protected $fillable = [
        'client_id',
        'property_id',
        'enterprise_id',
        'value_paid',
        'installments',
        'balloon_value',
        'balloon_amount',
        'balloon_start_month',
        'balloon_interval_month',
        'trail_tax',
        'commission_tax',
        'generic_tax',
        'tickets_total_value',
        'data'
    ];

    protected $casts = [
        'seller_id' => 'array',
        'company_id' => 'array',
        'real_estate_id' => 'array',
        'value_paid' => 'float',
        'balloon_value' => 'float',
        'balloon_amount' => 'float',
        'trail_tax' => 'float',
        'commission_tax' => 'float',
        'generic_tax' => 'float',
        'tickets_total_value' => 'float',
        'total_commission' => 'float',
        'management_commission' => 'float',
        'down_payment' => 'float',
        'total_trail_value' => 'float',
        'data' => 'json',
    ];

    public function ticket()
    {
        return $this->hasMany(Ticket::class);
    }

    public function planTicket()
    {
        return $this->hasMany(TicketPlanner::class);
    }

    public function enterprise()
    {
        return $this->belongsTo(Enterprise::class);
    }

    public function property()
    {
        return $this->belongsTo(Property::class);
    }

    public function client()
    {
        return $this->belongsTo(Person::class, 'client_id');
    }

    public function sellers()
    {
        return $this->belongsToMany(Person::class, 'trail_person_role')
                    ->withPivot('role_id')
                    ->wherePivot('role_id', self::ROLE_SELLER)
                    ->withTimestamps();
    }

    public function realEstates() 
    {
        return $this->belongsToMany(Person::class, 'trail_person_role')
                    ->withPivot('role_id')
                    ->wherePivot('role_id', self::ROLE_REAL_ESTATE)
                    ->withTimestamps(); 
    }

    public function companies()
    {
        return $this->belongsToMany(Company::class);
    }

    public function scopeBalloon(Builder $query): void
    {
        $query->where('ticket_type_id', 1);
    }

    public function scopeInstallment(Builder $query): void
    {
        $query->where('ticket_type_id', 2);
    }

    public function scopeAct(Builder $query): void
    {
        $query->where('ticket_type_id', 3);
    }
    public function compositions(): HasMany
    {
        return $this->hasMany(CompositionTrail::class);
    }

    public function createRelations(array $data): void
    {
        if (!empty($data['seller_id'])) {
            $sellerIds = is_array($data['seller_id']) ? $data['seller_id'] : [$data['seller_id']];
            foreach ($sellerIds as $sellerId) {
                $this->sellers()->attach($sellerId, ['role_id' => self::ROLE_SELLER]);
            }
        }
        
        if (!empty($data['real_estate_id'])) {
            $realEstateIds = is_array($data['real_estate_id']) ? $data['real_estate_id'] : [$data['real_estate_id']];
            foreach ($realEstateIds as $realEstateId) {
                $this->realEstates()->attach($realEstateId, ['role_id' => self::ROLE_REAL_ESTATE]);
            }
        }
        
        if (!empty($data['company_id'])) {
            $companyIds = is_array($data['company_id']) ? $data['company_id'] : [$data['company_id']];
            foreach ($companyIds as $companyId) {
                $this->companies()->attach($companyId);
            }
        }
    }
}
