<?php

namespace App\Models;

use App\Models\Patients\Patient;
use App\Scopes\UserScope;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Crypt;

class MedicalRecord extends Model
{
    /** @use HasFactory<\Database\Factories\MedicalRecordFactory> */
    use HasFactory;

    protected $fillable = [
        'patient_id',
        'appointment_id',
        'medical_record',
        'note_content',
    ];

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'patient_id');
    }

    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class, 'appointment_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function getNoteContentAttribute()
    {
        if (!array_key_exists('note_content', $this->attributes)) {
            throw new \Exception('A propriedade note_content não está carregada.');
        }

        return Crypt::decryptString($this->attributes['note_content']);
    }

    protected static function booted()
    {
        static::addGlobalScope(new UserScope());
    }
}
