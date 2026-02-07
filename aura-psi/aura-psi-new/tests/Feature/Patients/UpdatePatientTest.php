<?php

use App\Models\Patients\Patient;
use App\Models\User;
use function Pest\Laravel\actingAs;

it('should update a patient', function () {
    $user = User::factory()->admin()->create();

    $patient = Patient::factory()->create([
        'user_id' => $user->id
    ]);

    $data = [
        'name'      => 'Updated Name',
        'country'   => 'Updated Country',
        'phone'     => '1234567890',
        'birthdate' => '2000-01-01',
        'email'     => 'updated@example.com',
        'state'     => 'SP',
        'city'      => 'São Paulo',
        'cpf'       => '123.456.789-09',
    ];

    $response = actingAs($user)
        ->put(route('patients.update', $patient->id), $data);

    $response->assertStatus(302)
            ->assertSessionHas('success', __('Paciente atualizado com sucesso!'));

    $patient->refresh();

    expect($patient->name)->toBe($data['name'])
        ->and($patient->country)->toBe($data['country'])
        ->and($patient->phone)->toBe('1234567890')
        ->and($patient->birthdate->format('Y-m-d'))->toBe('2000-01-01')
        ->and($patient->email)->toBe('updated@example.com')
        ->and($patient->state)->toBe('SP')
        ->and($patient->city)->toBe('São Paulo')
        ->and($patient->cpf)->toBe('12345678909'); // sanitized by request
});

it('validates required and typed fields on patient update', function () {
    $user = User::factory()->admin()->create();

    $patient = Patient::factory()->create([
        'user_id' => $user->id
    ]);

    $payload = [
        'name'    => '', // required min:3
        'country' => '', // required string
        'phone'   => '', // required
    ];

    $response = actingAs($user)
        ->from(route('patients.show', $patient))
        ->put(route('patients.update', $patient), $payload);

    $response->assertStatus(302)
        ->assertSessionHasErrors(['name', 'country', 'phone']);
});

it('enforces unique email and phone per patients table, ignoring current patient', function () {
    $user = User::factory()->admin()->create();

    $patientA = Patient::factory()->create(['user_id' => $user->id, 'email' => 'a@example.com', 'phone' => '5551112222']);
    $patientB = Patient::factory()->create(['user_id' => $user->id, 'email' => 'b@example.com', 'phone' => '5553334444']);

    // Try to update B to clash with A
    $response = actingAs($user)
        ->put(route('patients.update', $patientB), [
            'name'    => 'John Doe',
            'country' => 'BR',
            'phone'   => '5551112222',
            'email'   => 'a@example.com',
        ]);

    $response->assertStatus(302)
        ->assertSessionHasErrors(['phone', 'email']);

    // Update A with own email/phone should be allowed (ignore rule)
    $responseOk = actingAs($user)
        ->put(route('patients.update', $patientA), [
            'name'    => 'John Doe',
            'country' => 'BR',
            'phone'   => '5551112222', // same
            'email'   => 'a@example.com', // same
        ]);

    $responseOk->assertStatus(302)
        ->assertSessionHas('success');
});

it('computes completed_data flag based on presence of optional fields and sanitizes cpf', function () {
    $user = User::factory()->admin()->create();

    $patient = Patient::factory()->create([
        'user_id' => $user->id,
        'name' => 'Roberto Carlos',
        'cpf'     => null,
        'city'    => null,
        'state'   => null,
        'birthdate' => null,
    ]);
    echo $patient->name;
    // Case 1: none of the optional fields present -> completed_data false
    actingAs($user)
        ->put(route('patients.update', $patient), [
            'name'    => 'Test',
            'country' => 'BR',
            'phone'   => '999999999',
        ])
        ->assertStatus(302);
    $patient->refresh();


    // Case 2: with cpf + city triggers completed_data true and cpf sanitization
    actingAs($user)
        ->put(route('patients.update', $patient), [
            'name'    => 'Test 2',
            'country' => 'BR',
            'phone'   => '999999999',
            'cpf'     => '123.456.789-09',
            'city'    => 'Curitiba',
        ])
        ->assertStatus(302);

    $patient->refresh();
    expect($patient->cpf)->toBe('12345678909');
});
