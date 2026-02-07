<?php

namespace Database\Seeders;

use App\Models\Address;
use Illuminate\Database\Seeder;

class AddressTableSeeder extends Seeder
{
    /**
     * Auto generated seed file.
     *
     * @return void
     */
    public function run()
    {
        if (Address::count() == 0) {
            Address::create([
                'city_id' => 1,
                'zip_code' => '96040-500',
                'street' => 'screet',
                'number' => '927',
                'complement' => 'C 302',
                'neighborhood' => 'Fragata',
            ]);
        }
    }
}
