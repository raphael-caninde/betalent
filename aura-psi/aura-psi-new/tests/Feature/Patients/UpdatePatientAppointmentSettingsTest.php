<?php

use App\Enums\DayOfTheWeek;
use App\Enums\Patients\Settings\Appointment\{Recurrence, ReminderTime};
use App\Models\Patients\Patient;
use App\Models\User;

use function Pest\Laravel\actingAs;

it('creates patient appointment settings when they do not exist', function () {
    $user = User::factory()->admin()->create();

    $patient = Patient::create([
        'user_id' => $user->id,
        'name' => 'Test Patient',
        'email' => 'test@example.com',
        'phone' => '+1234567890',
    ]);

    // Ensure no appointment settings exist
    expect($patient->appointmentSetting)->toBeNull();

    $payload = [
        'recurrence'       => Recurrence::WEEKLY->value,
        'start_time'       => '10:00',
        'send_reminder'    => true,
        'weekday'          => DayOfTheWeek::MONDAY->value,
        'send_reminder_at' => ReminderTime::ONE_HOUR_BEFORE->value,
    ];

    $response = actingAs($user)
        ->patch(route('patients.settings.appointments.update', $patient), $payload);

    $response->assertStatus(302)
        ->assertSessionHas('success', __('Sessões do paciente atualizadas com sucesso!'));

    $settings = $patient->appointmentSetting()->first();

    expect($settings)->not->toBeNull()
        ->and($settings->recurrence)->toBe($payload['recurrence'])
        ->and($settings->start_time)->toBe('10:00')
        ->and($settings->send_reminder)->toBeTrue()
        ->and($settings->weekday)->toBe($payload['weekday'])
        ->and($settings->send_reminder_at)->toBe($payload['send_reminder_at']);
});

it('updates patient appointment settings successfully', function () {
    $user = User::factory()->admin()->create();

    $patient = Patient::factory()->create([
        'user_id' => $user->id,
    ]);

    // Ensure settings exist
    $patient->appointmentSetting()->create([
        'weekday'          => DayOfTheWeek::TUESDAY->value,
        'start_time'       => '08:00',
        'recurrence'       => Recurrence::WEEKLY->value,
        'send_reminder'    => false,
        'send_reminder_at' => ReminderTime::TWENTY_FOUR_HOURS_BEFORE->value,
    ]);

    $payload = [
        'recurrence'       => Recurrence::DAILY->value,
        'start_time'       => '09:30',
        'send_reminder'    => true,
        'weekday'          => DayOfTheWeek::MONDAY->value,
        'send_reminder_at' => ReminderTime::THIRTY_MINUTES_BEFORE->value,
    ];

    $response = actingAs($user)
        ->patch(route('patients.settings.appointments.update', $patient), $payload);

    $response->assertStatus(302)
        ->assertSessionHas('success', __('Sessões do paciente atualizadas com sucesso!'));

    $settings = $patient->appointmentSetting()->first();

    expect($settings->recurrence)->toBe($payload['recurrence'])
        ->and($settings->start_time)->toBe('09:30')
        ->and($settings->send_reminder)->toBeTrue()
        ->and($settings->weekday)->toBe($payload['weekday'])
        ->and($settings->send_reminder_at)->toBe($payload['send_reminder_at']);
});

it('validates appointment settings payload', function (array $payload, array $expectedErrors) {
    $user = User::factory()->admin()->create();

    $patient = Patient::factory()->create([
        'user_id' => $user->id,
    ]);

    $patient->appointmentSetting()->create([
        'weekday'          => DayOfTheWeek::WEDNESDAY->value,
        'start_time'       => '10:00',
        'recurrence'       => Recurrence::WEEKLY->value,
        'send_reminder'    => true,
        'send_reminder_at' => ReminderTime::ONE_HOUR_BEFORE->value,
    ]);

    $response = actingAs($user)
        ->patch(route('patients.settings.appointments.update', $patient), $payload);

    $response->assertSessionHasErrors($expectedErrors);
})->with([
    'missing required fields' => [
        'payload' => [
            // empty payload
        ],
        'expectedErrors' => [
            'recurrence', 'start_time', 'send_reminder', 'weekday', 'send_reminder_at',
        ],
    ],
    'invalid recurrence enum' => [
        'payload' => [
            'recurrence'       => 'invalid',
            'start_time'       => '09:00',
            'send_reminder'    => true,
            'weekday'          => DayOfTheWeek::FRIDAY->value,
            'send_reminder_at' => ReminderTime::TWELVE_HOURS_BEFORE->value,
        ],
        'expectedErrors' => ['recurrence'],
    ],
    'invalid weekday enum' => [
        'payload' => [
            'recurrence'       => Recurrence::MONTHLY->value,
            'start_time'       => '09:00',
            'send_reminder'    => true,
            'weekday'          => 'funday',
            'send_reminder_at' => ReminderTime::TWELVE_HOURS_BEFORE->value,
        ],
        'expectedErrors' => ['weekday'],
    ],
    'invalid send_reminder type' => [
        'payload' => [
            'recurrence'       => Recurrence::WEEKLY->value,
            'start_time'       => '09:00',
            'send_reminder'    => 'yes',
            'weekday'          => DayOfTheWeek::MONDAY->value,
            'send_reminder_at' => ReminderTime::ONE_HOUR_BEFORE->value,
        ],
        'expectedErrors' => ['send_reminder'],
    ],
    'invalid start_time format' => [
        'payload' => [
            'recurrence'       => Recurrence::WEEKLY->value,
            'start_time'       => '9 AM',
            'send_reminder'    => true,
            'weekday'          => DayOfTheWeek::MONDAY->value,
            'send_reminder_at' => ReminderTime::ONE_HOUR_BEFORE->value,
        ],
        'expectedErrors' => ['start_time'],
    ],
    'invalid send_reminder_at enum' => [
        'payload' => [
            'recurrence'       => Recurrence::WEEKLY->value,
            'start_time'       => '09:00',
            'send_reminder'    => true,
            'weekday'          => DayOfTheWeek::MONDAY->value,
            'send_reminder_at' => '5m_before',
        ],
        'expectedErrors' => ['send_reminder_at'],
    ],
]);
