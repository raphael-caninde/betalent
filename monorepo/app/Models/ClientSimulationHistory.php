<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ClientSimulationHistory extends Model
{
    protected $fillable = [
        'person_id',
        'monthly_income',
        'installment_number',
        'property_value',
        'act_value',
        'balloon_total',
        'balloon_value',
        'installment_expectation',
    ];
}
