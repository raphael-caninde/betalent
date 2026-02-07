<?php

namespace Database\Seeders;

use App\Enums\UserRoleEnum;
use App\Models\{Patients\Patient, User};
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::create([
            'name'       => 'Wender',
            'email'      => 'wender_dev@hotmail.com',
            'phone'      => '19981828750',
            'value'      => 100,
            'open_hour'  => '06:00',
            'close_hour' => '18:00',
            'role'       => UserRoleEnum::ADMIN,
            'password'   => Hash::make('password'),
        ]);

        User::create([
            'name'       => 'Samuel',
            'email'      => 'samuelsennevasc@gmail.com',
            'phone'      => '4388371337',
            'value'      => 100,
            'open_hour'  => '06:00',
            'close_hour' => '18:00',
            'role'       => UserRoleEnum::ADMIN,
            'password'   => Hash::make('password'),
        ]);

        $admin = User::factory()->admin()->create([
            'email' => 'pedro@bruning.dev',
        ]);

        Patient::factory(2)->configure()->create([
            'user_id' => $admin->id,
        ]);

        // Create 10 regular users for testing without active subscriptions
        User::factory(30)->create();

        if (app()->environment('local')) {
            $this->call([
                PatientSeeder::class,          // Primeiro cria os pacientes
                PatientSettingSeeder::class,   // Depois adiciona as configurações
                AppointmentSeeder::class,      // Depois cria os agendamentos
                FinanceSeeder::class,         // Depois cria os pagamentos
            ]);
        }
    }

}
