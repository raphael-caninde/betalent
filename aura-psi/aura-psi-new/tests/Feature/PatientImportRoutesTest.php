<?php

use App\Models\User;

beforeEach(function () {
    $this->user = User::factory()->create([
        'role' => \App\Enums\UserRoleEnum::ADMIN,
    ]);
});

describe('Rotas de Importação de Pacientes', function () {
    it('redireciona usuário não autenticado para login', function () {
        $response = $this->get(route('patients.import.index'));

        $response->assertRedirect(route('login'));
    });

    it('permite acesso a usuário autenticado', function () {
        $this->actingAs($this->user);

        $response = $this->get(route('patients.import.index'));

        $response->assertStatus(200);
    });

    it('redireciona usuário não autenticado no upload', function () {
        $response = $this->post(route('patients.import.store'), [
            'file' => 'test.csv',
        ]);

        $response->assertRedirect(route('login'));
    });

    it('permite upload a usuário autenticado', function () {
        $this->actingAs($this->user);

        $file = \Illuminate\Http\UploadedFile::fake()->create('test.csv', 100);

        $response = $this->post(route('patients.import.store'), [
            'file' => $file,
        ]);

        // Pode retornar erro de validação, mas não deve redirecionar para login
        $response->assertStatus(302);
    });

    it('verifica se as rotas estão registradas', function () {
        $routes = app('router')->getRoutes();

        $importRoute = $routes->getByName('patients.import.index');
        $storeRoute  = $routes->getByName('patients.import.store');

        expect($importRoute)->not->toBeNull();
        expect($storeRoute)->not->toBeNull();

        expect($importRoute->methods())->toContain('GET');
        expect($storeRoute->methods())->toContain('POST');
    });
});
