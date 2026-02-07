<?php

namespace Database\Seeders;

use App\Enums\PropertyStatusEnum;
use App\Models\Property;
use Illuminate\Database\Seeder;

class PropertyTableSeeder extends Seeder
{
    /**
     * Auto generated seed file.
     *
     * @return void
     */
    public function run()
    {
        if (Property::count() == 0) {
            Property::create([
                'enterprise_id' => 1,
                'company_id' => 1,
                'status' => PropertyStatusEnum::ACTIVE->value,
                'name' => 'C 203',
                'description' => 'Apartamento bem localizado ...',
                'value' => '200000.00',
                'projected_value' => '250000.00',
                'square_meter' => 45,
                'solar_position' => 'norte',
                'floor' => 1,
                'grill' => 1,
                'balcony' => 1,
                'parking_number' => 1,
                'bedroom_number' => 2,
                'bathroom_number' => 1,
                'suites_number' => 0,
                'unit_number' => 1,
            ]);
        }
    }
}
