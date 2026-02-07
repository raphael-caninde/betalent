<?php

namespace App\Models;

use App\Enums\SplitMethodEnum;
use App\Enums\SplitStatusEnum;
use App\Enums\SplitTypeEnum;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Split extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'status',
        'type',
        'method',
        'value',
        'ticket_id',
        'gateway',
        'gateway_transfer_id',
        'financial_account_id',
        'composition_id',
        'trail_id',
    ];

    protected $casts = [
        'deleted_at' => 'datetime',
        'status' => SplitStatusEnum::class,
        'type' => SplitTypeEnum::class,
        'method' => SplitMethodEnum::class,
    ];

    /**
     * @return BelongsTo
     */
    public function ticket(): BelongsTo
    {
        return $this->belongsTo(Ticket::class, 'ticket_id');
    }

    public function trail(): BelongsTo
    {
        return $this->belongsTo(Trail::class, 'trail_id');
    }

    public function financial_account(): BelongsTo
    {
        return $this->belongsTo(FinancialAccount::class);
    }

    public function composition(): BelongsTo
    {
        return $this->belongsTo(Composition::class);
    }
}
