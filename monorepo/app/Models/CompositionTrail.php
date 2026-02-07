<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\Pivot;
use Illuminate\Database\Eloquent\SoftDeletes;

class CompositionTrail extends Pivot
{
    use SoftDeletes;

    protected $fillable = [
        'composition_id',
        'trail_id',
        'monthly_value',
    ];

    protected $casts = [
        'deleted_at' => 'datetime',
    ];

    public function composition(): BelongsTo
    {
        return $this->belongsTo(Composition::class);
    }

    public function trail(): BelongsTo
    {
        return $this->belongsTo(Trail::class);
    }
}
