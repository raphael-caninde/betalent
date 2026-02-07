<?php

namespace Database\Seeders;

use App\Models\Captur;
use Illuminate\Database\Seeder;

class CaptursTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        if (Captur::count() == 0) {
            Captur::create([
                'description' => "Trilha",
            ]);
        }
    }
}
