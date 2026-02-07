<?php

namespace Database\Seeders;

use App\Models\City;
use Illuminate\Database\Seeder;

class CitiesTableSeeder extends Seeder
{
    /**
     * Auto generated seed file.
     *
     * @return void
     */
    public function run()
    {
        if (City::count() == 0) {
            City::create([
                'description'    => 'Pelotas',
                'slug'           => 'pelotas',
                'state'           => 'RS',
            ]);
        }
    }
}
