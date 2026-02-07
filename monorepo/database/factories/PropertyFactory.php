<?php

namespace Database\Factories;

use App\Models\Captur;
use App\Models\Company;
use App\Models\Enterprise;
use App\Models\Property;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Carbon;

class PropertyFactory extends Factory
{
    protected $model = Property::class;

    public function definition(): array
    {
        $status = ['active', 'in_trail', 'inative'];
        return [
            'status' => $status[$this->faker->numberBetween(0, 2)],
            'name' => $this->faker->name,
            'description' => $this->faker->text(),
            'value' => $this->faker->randomFloat(2, 0, 200000),
            'projected_value' => $this->faker->randomFloat(),
            'square_meter' => 64,
            'solar_position' => $this->faker->word(),
            'floor' => $this->faker->randomNumber(),
            'grill' => $this->faker->randomNumber(),
            'balcony' => $this->faker->randomNumber(),
            'parking_number' => $this->faker->randomNumber(),
            'bedroom_number' => $this->faker->randomNumber(),
            'bathroom_number' => $this->faker->randomNumber(),
            'suites_number' => $this->faker->randomNumber(),
            'created_at' => Carbon::now(),
            'updated_at' => Carbon::now(),
            'slug' => $this->faker->slug(),
            'enterprise_id' => Enterprise::factory(),
            'company_id' => Company::factory(),
            'captur_id' => Captur::factory(),
        ];
    }
}
