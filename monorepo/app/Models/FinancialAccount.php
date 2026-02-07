<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class FinancialAccount extends Model
{
    use SoftDeletes;

    protected $casts = [
        'transfer_data' => 'array'
    ];

    protected $fillable = [
        'userable_type',
        'userable_id',
        'transfer_type',
        'transfer_data'
    ];

    public function userable(): MorphTo
    {
        return $this->morphTo();
    }

    public function getUserableName(): ?string
    {
        if ($this->userable) {
            return match (get_class($this->userable)) {
                'App\Models\Company' => $this->userable->fantasy_name ?? $this->userable->social_reason,
                'App\Models\Composition' => $this->userable->name,
                default => null,
            };
        }

        return null;
    }
}
