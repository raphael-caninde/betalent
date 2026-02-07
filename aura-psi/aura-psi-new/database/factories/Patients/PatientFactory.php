<?php

namespace Database\Factories\Patients;

use App\Models\Patients\{Patient, PatientAppointmentSetting, PatientPaymentSetting};
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class PatientFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory()->create()->id,
            'name'    => $this->faker->firstName() . ' ' . $this->faker->lastName(),
            'email'   => $this->faker->unique()->safeEmail(),
            'phone'   => $this->faker->phoneNumber(),
        ];
    }

    /**
     * Configuração para criar um paciente com settings associados.
     */
    public function configure(): static
    {
        return $this->afterCreating(function (Patient $patient) {
            PatientPaymentSetting::factory()->create([
                'patient_id' => $patient->id,
            ]);
            PatientAppointmentSetting::factory()->create([
                'patient_id' => $patient->id,
            ]);
        });
    }
}
