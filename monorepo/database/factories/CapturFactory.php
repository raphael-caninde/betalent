<?php

namespace Database\Factories;

use App\Models\Captur;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Carbon;

class CapturFactory extends Factory
{
    protected $model = Captur::class;

    public function definition(): array
    {
        return [
            'description' => $this->faker->text(),
            'identification' => $this->faker->numerify("########"),
            'email' => fake()->unique()->safeEmail(),
            'cpf' => $this->faker->word(),
            'created_at' => Carbon::now(),
            'updated_at' => Carbon::now(),
        ];
    }
}
