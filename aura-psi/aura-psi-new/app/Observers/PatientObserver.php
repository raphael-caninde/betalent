<?php

namespace App\Observers;

use App\Enums\Patients\PatientCacheKeyEnum;
use App\Models\Patients\Patient;
use Illuminate\Support\Facades\Cache;

class PatientObserver
{
    /**
     * Handle the Patient "created" event.
     */
    public function created(Patient $patient): void
    {
        $this->clearCache($patient);
    }

    /**
     * Handle the Patient "updated" event.
     */
    public function updated(Patient $patient): void
    {
        $this->clearCache($patient);
    }

    /**
     * Handle the Patient "deleted" event.
     */
    public function deleted(Patient $patient): void
    {
        $this->clearCache($patient);
    }

    /**
     * Handle the Patient "restored" event.
     */
    public function restored(Patient $patient): void
    {
        $this->clearCache($patient);
    }

    /**
     * Handle the Patient "force deleted" event.
     */
    public function forceDeleted(Patient $patient): void
    {
        $this->clearCache($patient);
    }

    public function clearCache(Patient $patient): void
    {
        Cache::forget(PatientCacheKeyEnum::PATIENTS_LIST_ALL->with($patient->user_id));
    }
}
