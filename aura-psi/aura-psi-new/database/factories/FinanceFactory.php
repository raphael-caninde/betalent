<?php

namespace Database\Factories;

use App\Enums\Tools\Appointments\AppointmentRecurrenceEnum;
use App\Enums\Tools\Finance\{ToolFinancePaymentRecurrence, ToolFinanceStatusEnum, ToolFinanceTypeEnum};
use App\Enums\Tools\Notification\ToolNotificationStatusEnum;
use App\Models\{Appointment};
use App\Models\Patients\Patient;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Finance>
 */
class FinanceFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id'            => 1,
            'patient_id'         => Patient::factory(),
            'appointment_id'     => Appointment::factory(),
            'date'               => fake()->dateTimeBetween('-3 months', '+3 months')->format('Y-m-d'),
            'paid_at'            => fake()->boolean(30) ? fake()->dateTimeBetween('-1 month', 'now')->format('Y-m-d') : null,
            'description'        => fake()->sentence(),
            'value'              => fake()->randomFloat(2, 50, 500),
            'automatic_reminder' => fake()->boolean(80),
            'recurrence'         => fake()->randomElement(AppointmentRecurrenceEnum::cases()),
            'payment_recurrence' => fake()->randomElement(ToolFinancePaymentRecurrence::cases())->value,
            'notify_payment_at'  => fake()->boolean(70) ? fake()->dateTimeBetween('-1 week', '+2 weeks') : null,
            'notify_status'      => fake()->randomElement(ToolNotificationStatusEnum::cases())->value,
            'type'               => fake()->randomElement(ToolFinanceTypeEnum::cases())->value,
            'status'             => fake()->randomElement(ToolFinanceStatusEnum::cases())->value,
            'created_at'         => fake()->dateTimeBetween('-6 months', 'now'),
            'updated_at'         => function (array $attributes) {
                return fake()->dateTimeBetween($attributes['created_at'], 'now');
            },
        ];
    }
}
