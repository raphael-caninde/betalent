<?php

namespace Database\Seeders;

use App\Models\Patients\Patient;
use Illuminate\Database\Seeder;

class PatientSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Cria 50 pacientes fictícios
        Patient::factory()->count(50)->create();
    }
}
