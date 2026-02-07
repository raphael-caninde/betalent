<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TicketType extends Model
{
    use SoftDeletes;
    use HasFactory;

    public const BALLOON_ID = 1;
    public const INSTALMENTS_ID = 2;
    public const ACT_ID = 3;

    protected $fillable = [
        'description',
        'slug'
    ];

}
