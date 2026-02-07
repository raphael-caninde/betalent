<?php

namespace App\Jobs;

use App\Models\Appointment;
use App\Traits\CacheableTrait;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class DestroyAppointmentsOnPackageJob implements ShouldQueue
{
    use Queueable;
    use CacheableTrait;

    public array $appointments;

    public string|int $user_id;

    /**
     * Create a new job instance.
     */
    public function __construct($appointments, $user_id)
    {
        $this->appointments = $appointments;
        $this->user_id      = $user_id;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        foreach ($this->appointments as $appointment) {
            Appointment::destroy($appointment['id']);
        }

        $this->forgetCache($this->getCacheKeyUserWithPatientsAndAppointments($this->user_id));

    }
}
