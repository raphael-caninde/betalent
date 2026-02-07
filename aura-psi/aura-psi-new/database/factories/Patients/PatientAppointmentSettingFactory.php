<?php

namespace Database\Factories\Patients;

use App\Enums\Patients\Settings\Appointment\{Recurrence, ReminderTime};
use App\Models\Patients\Patient;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Patients\PatientAppointmentSetting>
 */
class PatientAppointmentSettingFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'patient_id'       => Patient::factory(),
            'weekday'          => $this->faker->dayOfWeek(),
            'start_time'       => $this->faker->time('H:i:s'),
            'recurrence'       => $this->faker->randomElement(array_column(Recurrence::cases(), 'value')),
            'send_reminder'    => $this->faker->boolean(),
            'send_reminder_at' => $this->faker->randomElement(array_column(ReminderTime::cases(), 'value')),
        ];
    }
}
