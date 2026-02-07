<?php

namespace App\Jobs;

use App\Models\Patients\Patient;
use App\Notifications\ReminderAppointmentMailNotification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class SendReminderAppointmentEmail implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public string $user_name,
        public Patient $patient,
        public string $appointment_date,
        public string $start_time,
        public string $link_confirmation
    ) {
        //
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $this->patient->notify(new ReminderAppointmentMailNotification($this->user_name, $this->patient, $this->appointment_date, $this->start_time, $this->link_confirmation));
    }
}
