<?php

namespace Database\Seeders;

use App\Models\Enterprise;
use Illuminate\Database\Seeder;

class EnterpriseTableSeeder extends Seeder
{
    /**
     * Auto generated seed file.
     *
     * @return void
     */
    public function run()
    {
        if (Enterprise::count() == 0) {
            Enterprise::create([
                'address_id' => 1,
                'name' => 'Pinheiros 2',
                'description' => 'descrição de teste',
                'units_min_size' => 1,
                'units_max_size' => 100,
                'units_min_bedroom' => 1,
                'units_max_bedroom' => 100,
                'units_min_bathroom' => 1,
                'units_max_bathroom' => 100,
                'units_min_bathroom_suites' => 1,
                'units_max_bathroom_suites' => 100,
                'units_min_parking' => 1,
                'units_max_parking' => 100,
            ]);

            Enterprise::create([
                'address_id' => 1,
                'name' => 'Avulsos',
                'description' => 'Empreendimento Avulsos',
                'units_min_size' => 1,
                'units_max_size' => 100,
                'units_min_bedroom' => 1,
                'units_max_bedroom' => 100,
                'units_min_bathroom' => 1,
                'units_max_bathroom' => 100,
                'units_min_bathroom_suites' => 1,
                'units_max_bathroom_suites' => 100,
                'units_min_parking' => 1,
                'units_max_parking' => 100,
                'unity_media_value' => 1,
            ]);
        }
    }
}
