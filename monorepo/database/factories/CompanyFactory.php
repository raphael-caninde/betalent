<?php

namespace Database\Factories;

use App\Models\Address;
use App\Models\Company;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Carbon;

class CompanyFactory extends Factory
{
    protected $model = Company::class;

    public function definition(): array
    {
        return [
            'social_reason' => $this->faker->word(),
            'fantasy_name' => $this->faker->name(),
            'cnpj' => $this->faker->word(),
            'phone' => $this->faker->phoneNumber(),
            'company_type' => $this->faker->word(),
            'pix' => $this->faker->word(),
            'created_at' => Carbon::now(),
            'updated_at' => Carbon::now(),
            'pix_type' => $this->faker->word(),

            'address_id' => Address::factory(),
        ];
    }
}
