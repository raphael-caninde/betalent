<?php

namespace Database\Seeders;

use App\Models\Person;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class PersonSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        //
        if (Person::count() == 0) {
            Person::create([
                'name' => 'Person ',
                'cpf' => '12.345.678/9909-99',
                'phone' => '(53) 99999-6666',
                'profession' => 'dev',
                'marital_status' => 'single',
                'address_id' => 1,
                'email' =>'company@company.com',
                'created_by' => 1,
            ]);
        }
    }
}
