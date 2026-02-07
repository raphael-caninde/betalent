<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class TicketPlanner extends Model
{
    use softDeletes;

    protected $fillable = [
        'trail_id',
        'ticket_type_id',
        'due_date',
        'value',
    ];

    /**
     * @return BelongsTo
     */
    public function trail(): BelongsTo
    {
        return $this->belongsTo(Trail::class);
    }

    /**
     * @return BelongsTo
     */
    public function ticketType(): BelongsTo
    {
        return $this->belongsTo(TicketType::class);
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
}
