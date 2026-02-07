<?php

namespace Database\Factories\Tools\AuraCalendar\Events;

use App\Enums\Tools\AuraCalendar\{CalendarEventDurationEnum, CalendarEventRecurrenceTypeEnum, CalendarEventReminderTimeEnum, CalendarEventTypeEnum};
use App\Models\Patients\Patient;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent>
 */
class AuraCalendarEventFactory extends Factory
{
    protected $model = AuraCalendarEvent::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id'              => User::factory(),
            'patient_id'           => Patient::factory(),
            'title'                => $this->faker->sentence(3),
            'description'          => $this->faker->optional()->paragraph(),
            'date'                 => $this->faker->dateTimeBetween('+1 day', '+30 days')->format('Y-m-d'),
            'time'                 => $this->faker->time('H:i'),
            'type'                 => $this->faker->randomElement(CalendarEventTypeEnum::cases())->value,
            'duration'             => CalendarEventDurationEnum::MINUTES_50->value,
            'recurrence'           => CalendarEventRecurrenceTypeEnum::WEEKLY->value,
            'recurrence_duration'  => null,
            'recurrence_id'        => null,
            'send_reminder'        => $this->faker->boolean(),
            'send_reminder_at'     => $this->faker->randomElement(CalendarEventReminderTimeEnum::cases())->value,
            'sync_google_calendar' => $this->faker->boolean(),
        ];
    }

    /**
     * Create a recurring event.
     */
    public function recurring(): static
    {
        return $this->state(function (array $attributes) {
            $recurrenceId = $this->faker->uuid();

            return [
                'recurrence' => $this->faker->randomElement([
                    CalendarEventRecurrenceTypeEnum::WEEKLY->value,
                    CalendarEventRecurrenceTypeEnum::BIWEEKLY->value,
                    CalendarEventRecurrenceTypeEnum::MONTHLY->value,
                ]),
                'recurrence_id'       => $recurrenceId,
                'recurrence_duration' => $this->faker->randomElement(['weeks', 'months']),
            ];
        });
    }

    /**
     * Create an event with reminder.
     */
    public function withReminder(): static
    {
        return $this->state(function (array $attributes) {
            return [
                'send_reminder'    => true,
                'send_reminder_at' => $this->faker->randomElement(CalendarEventReminderTimeEnum::cases())->value,
            ];
        });
    }

    /**
     * Create an event for today.
     */
    public function today(): static
    {
        return $this->state(function (array $attributes) {
            return [
                'date' => now()->format('Y-m-d'),
            ];
        });
    }

    /**
     * Create an event for specific month.
     */
    public function forMonth(int $year, int $month): static
    {
        return $this->state(function (array $attributes) use ($year, $month) {
            return [
                'date' => $this->faker->dateTimeBetween(
                    "{$year}-{$month}-01",
                    "{$year}-{$month}-" . date('t', mktime(0, 0, 0, $month, 1, $year))
                )->format('Y-m-d'),
            ];
        });
    }

    /**
     * Create an event for a specific user.
     */
    public function forUser(User $user): static
    {
        return $this->state(function (array $attributes) use ($user) {
            return [
                'user_id'    => $user->id,
                'patient_id' => Patient::factory()->state(['user_id' => $user->id]),
            ];
        });
    }
}
