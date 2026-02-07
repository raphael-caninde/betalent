<?php

namespace Database\Seeders;

use App\Enums\Tools\Appointments\AppointmentRecurrenceEnum;
use App\Models\Patients\{Patient, PatientSetting};
use Illuminate\Database\Seeder;

class PatientSettingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $patients = Patient::all(); // Pega todos os pacientes já cadastrados

        foreach ($patients as $patient) {
            PatientSetting::create([
                'patient_id'               => $patient->id,
                'recurrence'               => AppointmentRecurrenceEnum::WEEKLY, // Padrão semanal
                'value'                    => fake()->randomFloat(2, 50, 500), // Valor entre 50 e 500
                'appointment_start'        => fake()->time('H:i'), // Horário inicial aleatório
                'appointment_end'          => fake()->time('H:i'), // Horário final aleatório
                'automatic_reminder'       => fake()->boolean(),
                'automatic_billing'        => fake()->boolean(),
                'synchronize_with_finance' => fake()->boolean(),
                'billing_type'             => fake()->randomElement(['manual', 'automatic']),
                'billing_at'               => fake()->date('Y-m-d'),
                'filled'                   => true,
            ]);
        }
    }
}
