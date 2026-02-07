<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Simulation extends Model
{
    protected $casts = [
        'valid_until' => 'date'
    ];

    protected $fillable = [
        'property_description',
        'enterprise_description',
        'slug',
        'property_value',
        'property_value_projected',
        'installments',
        'balloons',
        'balloons_value',
        'installment_value',
        'seller_installment_value',
        'client_name',
        'client_contact',
        'partner_description',
        'valid_until'
    ];
}
