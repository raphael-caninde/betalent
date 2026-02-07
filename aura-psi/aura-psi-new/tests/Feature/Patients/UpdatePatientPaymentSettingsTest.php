<?php

use App\Enums\Patients\Settings\Payment\{Recurrence, SendBillingPeriod};
use App\Models\Patients\Patient;
use App\Models\User;

use function Pest\Laravel\actingAs;

it('creates patient payment settings when they do not exist', function () {
    $user = User::factory()->admin()->create();

    $patient = Patient::create([
        'user_id' => $user->id,
        'name' => 'Test Patient',
        'email' => 'test@example.com',
        'phone' => '+1234567890',
    ]);

    // Ensure no payment settings exist
    expect($patient->paymentSetting()->exists())->toBeFalse();

    $payload = [
        'price'           => 150.00,
        'recurrence'      => Recurrence::PER_APPOINTMENT->value,
        'send_billing'    => true,
        'send_billing_at' => SendBillingPeriod::WITH_APPOINTMENT->value,
    ];

    $response = actingAs($user)
        ->patch(route('patients.settings.payments.update', $patient), $payload);

    $response->assertStatus(302)
        ->assertSessionHas('success', __('Configurações de pagamento atualizadas com sucesso!'));

    $settings = $patient->paymentSetting()->first();

    expect($settings)->not->toBeNull()
        ->and((float) $settings->price)->toBe(150.00)
        ->and($settings->recurrence)->toBe($payload['recurrence'])
        ->and($settings->send_billing)->toBeTrue()
        ->and($settings->send_billing_at)->toBe($payload['send_billing_at']);
});

it('updates patient payment settings successfully', function () {
    $user = User::factory()->admin()->create();

    $patient = Patient::factory()->create([
        'user_id' => $user->id,
    ]);

    // Ensure settings exist
    $patient->paymentSetting()->create([
        'recurrence'      => Recurrence::PER_APPOINTMENT->value,
        'price'           => 120.50,
        'send_billing'    => false,
        'send_billing_at' => SendBillingPeriod::WITH_APPOINTMENT->value,
    ]);

    $payload = [
        'price'           => 199.99,
        'recurrence'      => Recurrence::MONTHLY_FEE->value,
        'send_billing'    => true,
        'send_billing_at' => SendBillingPeriod::END_OF_CURRENT_MONTH->value,
    ];

    $response = actingAs($user)
        ->patch(route('patients.settings.payments.update', $patient), $payload);

    $response->assertStatus(302)
        ->assertSessionHas('success', __('Configurações de pagamento atualizadas com sucesso!'));

    $settings = $patient->paymentSetting()->first();

    expect((float) $settings->price)->toBe(199.99)
        ->and($settings->recurrence)->toBe($payload['recurrence'])
        ->and($settings->send_billing)->toBeTrue()
        ->and($settings->send_billing_at)->toBe($payload['send_billing_at']);
});

it('validates payment settings payload', function (array $payload, array $expectedErrors) {
    $user = User::factory()->admin()->create();

    $patient = Patient::factory()->create([
        'user_id' => $user->id,
    ]);

    $patient->paymentSetting()->create([
        'recurrence'      => Recurrence::PER_APPOINTMENT->value,
        'price'           => 100,
        'send_billing'    => false,
        'send_billing_at' => SendBillingPeriod::WITH_APPOINTMENT->value,
    ]);

    $response = actingAs($user)
        ->patch(route('patients.settings.payments.update', $patient), $payload);

    $response->assertSessionHasErrors($expectedErrors);
})->with([
    'missing required fields' => [
        'payload' => [
            // empty payload
        ],
        'expectedErrors' => [
            'price', 'recurrence', 'send_billing',
        ],
    ],
    'invalid price type' => [
        'payload' => [
            'price'           => 'free',
            'recurrence'      => Recurrence::PER_APPOINTMENT->value,
            'send_billing'    => true,
            'send_billing_at' => SendBillingPeriod::BEGIN_OF_CURRENT_MONTH->value,
        ],
        'expectedErrors' => ['price'],
    ],
    'invalid recurrence enum' => [
        'payload' => [
            'price'           => 99.90,
            'recurrence'      => 'weekly',
            'send_billing'    => true,
            'send_billing_at' => SendBillingPeriod::MID_OF_CURRENT_MONTH->value,
        ],
        'expectedErrors' => ['recurrence'],
    ],
    'invalid send_billing type' => [
        'payload' => [
            'price'           => 89.90,
            'recurrence'      => Recurrence::PER_APPOINTMENT->value,
            'send_billing'    => 'yes',
            'send_billing_at' => SendBillingPeriod::MID_OF_CURRENT_MONTH->value,
        ],
        'expectedErrors' => ['send_billing'],
    ],
    'invalid send_billing_at enum' => [
        'payload' => [
            'price'           => 89.90,
            'recurrence'      => Recurrence::PER_APPOINTMENT->value,
            'send_billing'    => false,
            'send_billing_at' => 'tomorrow',
        ],
        'expectedErrors' => ['send_billing_at'],
    ],
]);
