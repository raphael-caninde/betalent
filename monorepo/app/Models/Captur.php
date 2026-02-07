<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Captur extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        'creci',
        'created_by',
        'people_id',
        'company_id',
    ];

    public function company()
    {
        return $this->belongsTo(Company::class, 'company_id');
    }


    public function person()
    {
        return $this->belongsTo(Person::class, 'people_id');
    }

    public function createdBy()
    {
        return $this->belongsTo(Person::class, 'created_by');
    }
}
