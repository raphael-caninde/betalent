<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Alert extends Model
{
    /** @use HasFactory<\Database\Factories\AlertFactory> */
    use HasFactory;

    protected $fillable = [
        'user_id',
        'title',
        'message',
        'read',
        'created_at',
        'updated_at',
        'is_read',
        'type',
    ];

    // protected $casts = [
    //     'created_at' => 'datetime:d/m/Y H:i',
    //     'updated_at' => 'datetime:d/m/Y H:i',
    // ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
