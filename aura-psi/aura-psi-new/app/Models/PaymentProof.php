<?php

namespace App\Models;

use App\Models\Patients\Patient;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PaymentProof extends Model
{
    /** @use HasFactory<\Database\Factories\PaymentProofFactory> */
    use HasFactory;

    protected $casts = [
        'pending_payments' => 'array',
    ];

    protected $fillable = [
        'user_id',
        'patient_id',
        'document_url',
        'message_id',
        'amount',
        'date',
        'payer',
        'status',
        'pending_payments',
        'finance_id',
        'package_id',
        'notes',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function finance(): BelongsTo
    {
        return $this->belongsTo(Finance::class);
    }

    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class);
    }
}
