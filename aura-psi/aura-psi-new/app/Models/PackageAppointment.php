<?php

namespace App\Models;

use App\Models\Patients\Patient;
use Illuminate\Database\Eloquent\Relations\Pivot;

class PackageAppointment extends Pivot
{
    public function package()
    {
        return $this->belongsTo(Package::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function appointments()
    {
        return $this->hasMany(Appointment::class);
    }

    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }
}
