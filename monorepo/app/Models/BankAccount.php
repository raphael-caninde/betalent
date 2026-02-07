<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class BankAccount extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        'pix',
        'pix_type',
        'account_number',
        'branch_number',
    ];


    public function people()
    {
        return $this->hasMany(Person::class);
    }

    public function company()
    {
        return $this->belongsTo(Company::class);  // Relacionamento com a empresa
    }
}
