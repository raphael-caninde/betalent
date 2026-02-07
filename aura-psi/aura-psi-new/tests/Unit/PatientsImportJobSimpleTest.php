<?php

use App\Jobs\PatientsImportJob;
use App\Models\User;

describe('PatientsImportJob - Testes Simples', function () {
    beforeEach(function () {
        $this->user = User::factory()->create();
    });

    it('cria job com parâmetros corretos', function () {
        $job = new PatientsImportJob(
            $this->user->id,
            'test.csv',
            'pacientes.csv',
            'text/csv',
            1024,
            '127.0.0.1'
        );

        expect($job)->toBeInstanceOf(PatientsImportJob::class);
    });

    it('retorna ID único correto', function () {
        $job = new PatientsImportJob(
            $this->user->id,
            'test.csv',
            'pacientes.csv',
            'text/csv',
            1024,
            '127.0.0.1'
        );

        expect($job->uniqueId())->toBe($this->user->id);
    });

    test('recurrence mapping', function () {
        $reflection = new ReflectionClass(PatientsImportJob::class);
        $mapping   = $reflection->getConstant('RECURRENCE_MAPPING');

        expect($mapping)->toHaveKey('semanal')
            ->and($mapping)->toHaveKey('quinzenal')
            ->and($mapping)->toHaveKey('mensal')
            ->and($mapping)->toHaveKey('livre')
            ->and($mapping)->toHaveKey('única')
            ->and($mapping)->toHaveKey('unica')
            ->and($mapping)->toHaveKey('custom')
            ->and($mapping['semanal'])->toBe('weekly')
            ->and($mapping['quinzenal'])->toBe('biweekly')
            ->and($mapping['mensal'])->toBe('monthly')
            ->and($mapping['livre'])->toBe('custom')
            ->and($mapping['única'])->toBe('unique')
            ->and($mapping['unica'])->toBe('unique')
            ->and($mapping['custom'])->toBe('custom');

    });

    test('expected headers', function () {
        $reflection = new ReflectionClass(PatientsImportJob::class);
        $headers   = $reflection->getConstant('EXPECTED_HEADERS');

        expect($headers)->toBe([
            'Nome',
            'WhatsApp',
            'Email',
            'Horario de inicio',
            'Horario de fim',
            'Valor da sessão',
            'Recorrência',
        ]);
    });

    it('valida limite máximo de linhas', function () {
        $reflection = new ReflectionClass(PatientsImportJob::class);
        $maxLines   = $reflection->getConstant('MAX_LINES');

        expect($maxLines)->toBe(500);
    });
});
