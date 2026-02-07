<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CallbackLog extends Model
{
    protected $fillable = [
        'url',
        'data',
    ];

    protected $casts = [
        'data' => 'json'
    ];
}
