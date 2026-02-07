<?php

namespace Database\Factories\Patients;

use App\Enums\Patients\Settings\Payment\{Recurrence, RecurrenceCycle, SendBillingPeriod};
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Patients\PatientPaymentSetting>
 */
class PatientPaymentSettingFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'recurrence'          => $this->faker->randomElement(array_column(Recurrence::cases(), 'value')),
            'recurrence_cycle'    => $this->faker->randomElement(array_column(RecurrenceCycle::cases(), 'value')),
            'recurrence_duration' => $this->faker->numberBetween(1, 24),
            'price'               => $this->faker->randomFloat(2, 50, 500),
            'send_billing'        => $this->faker->boolean(),
            'send_billing_at'     => $this->faker->randomElement(array_column(SendBillingPeriod::cases(), 'value')),
        ];
    }
}
