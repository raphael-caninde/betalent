<?php

namespace Database\Factories;

use App\Models\Address;
use App\Models\Company;
use App\Models\Enterprise;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Carbon;

class EnterpriseFactory extends Factory
{
    protected $model = Enterprise::class;

    public function definition(): array
    {
        return [
            'address_id' => Address::factory(),
            'name' => $this->faker->name(),
            'description' => $this->faker->text(),
            'created_at' => Carbon::now(),
            'updated_at' => Carbon::now(),
            'slug' => $this->faker->slug(),
            'latitude' => $this->faker->latitude(),
            'longitude' => $this->faker->longitude(),
            'company_id' => Company::factory(),
            'sub_description' => $this->faker->text(),
        ];
    }
}
