<?php

namespace App\Models;

use App\Enums\Frequencies\FrequencieStatusEnum;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Frequencies extends Model
{
    use HasFactory;

    protected function casts()
    {
        return [
            'presence' => FrequencieStatusEnum::class,
        ];
    }

    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }
}
