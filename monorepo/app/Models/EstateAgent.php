<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EstateAgent extends Model
{
    use HasFactory; // Use a trait

    protected $casts = [];

    protected $fillable = [
        'name',
        'cpf',
        'creci',
        'email',
    ];

    public function property()
    {
        return $this->hasMany(Property::class);
    }
}
