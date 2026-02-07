<?php

namespace Database\Factories;

use App\Models\Client;
use App\Models\Property;
use App\Models\Trail;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Carbon;

class TrailFactory extends Factory
{
    protected $model = Trail::class;

    public function definition(): array
    {
        return [
            'value_paid' => $this->faker->randomFloat(),
            'installments' => $this->faker->randomNumber(),
            'balloon_value' => $this->faker->randomFloat(),
            'balloon_amount' => $this->faker->randomNumber(),
            'balloon_interval_month' => $this->faker->randomNumber(),
            'balloon_start_month' => $this->faker->randomNumber(),
            'trail_tax' => $this->faker->randomFloat(),
            'commission_tax' => $this->faker->randomFloat(),
            'created_at' => Carbon::now(),
            'updated_at' => Carbon::now(),
            'generic_tax' => $this->faker->randomFloat(),

            'client_id' => Client::factory(),
            'property_id' => Property::factory(),
        ];
    }
}
