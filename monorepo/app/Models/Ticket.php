<?php

namespace App\Models;

use App\Enums\TicketGateway;
use App\Enums\TicketStatusEnum;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Ticket extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'trail_id',
        'ticket_type_id',
        'value',
        'number',
        'gateway_id',
        'payment_url',
        'payment_date',
        'data',
        'due_date',
        'status',
        'gateway',
    ];

    protected $casts = [
        'status' => TicketStatusEnum::class,
        'gateway' => TicketGateway::class,
    ];

    public function ticket_type()
    {
        return $this->belongsTo(TicketType::class);
    }

    public function trail()
    {
        return $this->belongsTo(Trail::class);
    }

    public function split(): HasMany
    {
        return $this->hasMany(Split::class);
    }

    public function scopeListTicketsAuthClient($query)
    {
        return $query->whereHas('trail', function ($q) {
            $q->whereClientId(auth('client')->user()->id);
        });
    }

}
