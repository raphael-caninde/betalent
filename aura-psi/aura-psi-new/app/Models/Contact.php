<?php

namespace App\Models;

use App\Models\Patients\Patient;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Contact extends Model
{
    /** @use HasFactory<\Database\Factories\ContactsFactory> */
    use HasFactory;

    protected $casts = [
        'billing_receiver' => 'boolean',
    ];

    // Um contato pertence a um paciente
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }
}
