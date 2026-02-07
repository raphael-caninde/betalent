<?php

use App\Jobs\PatientsImportJob;
use App\Models\User;

describe('PatientsImportJob - Funções de Sanitização', function () {
    beforeEach(function () {
        $this->user = User::factory()->create();
        $this->job  = new PatientsImportJob(
            $this->user->id,
            'test.csv',
            'pacientes.csv',
            'text/csv',
            1024,
            '127.0.0.1'
        );
    });

    describe('sanitizeField', function () {
        it('remove caracteres de controle', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('sanitizeField');
            $method->setAccessible(true);

            $result = $method->invoke($this->job, "test\x00\x01\x02string");

            expect($result)->toBe('teststring');
        });

        it('remove tags script', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('sanitizeField');
            $method->setAccessible(true);

            $result = $method->invoke($this->job, '<script>alert("xss")</script>test');
            expect($result)->toBe('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;test');
        });

        it('limita tamanho a 500 caracteres', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('sanitizeField');
            $method->setAccessible(true);

            $longString = str_repeat('a', 600);
            $result     = $method->invoke($this->job, $longString);
            expect(strlen($result))->toBe(500);
        });

        it('trata valor null', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('sanitizeField');
            $method->setAccessible(true);

            $result = $method->invoke($this->job, null);
            expect($result)->toBe('');
        });
    });

    describe('sanitizeName', function () {
        it('remove caracteres especiais mantendo acentos', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('sanitizeName');
            $method->setAccessible(true);

            $result = $method->invoke($this->job, 'João Silva 123!@#');
            expect($result)->toBe('João Silva');
        });

        it('limita tamanho a 100 caracteres', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('sanitizeName');
            $method->setAccessible(true);

            $longName = str_repeat('a', 120);
            $result   = $method->invoke($this->job, $longName);
            expect(strlen($result))->toBeLessThanOrEqual(100);
        });

        it('preserva hífen e apóstrofo', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('sanitizeName');
            $method->setAccessible(true);

            $result = $method->invoke($this->job, "Jean-Pierre O'Connor");
            expect($result)->toBe("Jean-Pierre O'Connor");
        });
    });

    describe('sanitizePhone', function () {
        it('remove caracteres não numéricos', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('sanitizePhone');
            $method->setAccessible(true);

            $result = $method->invoke($this->job, '(11) 99999-9999');
            expect($result)->toBe('11999999999');
        });

        it('mantém apenas números', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('sanitizePhone');
            $method->setAccessible(true);

            $result = $method->invoke($this->job, '55 11 99999-9999');
            expect($result)->toBe('5511999999999');
        });
    });

    describe('sanitizeEmail', function () {
        it('sanitiza email válido', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('sanitizeEmail');
            $method->setAccessible(true);

            $result = $method->invoke($this->job, 'test@example.com');
            expect($result)->toBe('test@example.com');
        });

        it('limita tamanho a 254 caracteres', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('sanitizeEmail');
            $method->setAccessible(true);

            $longEmail = str_repeat('a', 200) . '@example.com';
            $result    = $method->invoke($this->job, $longEmail);
            expect(strlen($result))->toBeLessThanOrEqual(254);
        });

        it('remove caracteres perigosos', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('sanitizeEmail');
            $method->setAccessible(true);

            $result = $method->invoke($this->job, 'test<script>@example.com');
            expect($result)->toBe('testscript@example.com');
        });
    });

    describe('sanitizeTime', function () {
        it('remove caracteres não permitidos', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('sanitizeTime');
            $method->setAccessible(true);

            $result = $method->invoke($this->job, '14:30:00');
            expect($result)->toBe('14:30:00');
        });

        it('remove caracteres especiais', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('sanitizeTime');
            $method->setAccessible(true);

            $result = $method->invoke($this->job, '14h30min');
            expect($result)->toBe('1430');
        });
    });

    describe('sanitizeValue', function () {
        it('converte vírgula para ponto', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('sanitizeValue');
            $method->setAccessible(true);

            $result = $method->invoke($this->job, '100,50');
            expect($result)->toBe('100.50');
        });

        it('remove caracteres não numéricos', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('sanitizeValue');
            $method->setAccessible(true);

            $result = $method->invoke($this->job, 'R$ 100,50');
            expect($result)->toBe('100.50');
        });
    });

    describe('sanitizeRecurrence', function () {
        it('converte para minúsculas', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('sanitizeRecurrence');
            $method->setAccessible(true);

            $result = $method->invoke($this->job, 'SEMANAL');
            expect($result)->toBe('semanal');
        });

        it('remove caracteres especiais', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('sanitizeRecurrence');
            $method->setAccessible(true);

            $result = $method->invoke($this->job, 'semanal!@#');
            expect($result)->toBe('semanal');
        });

        it('limita tamanho a 20 caracteres', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('sanitizeRecurrence');
            $method->setAccessible(true);

            $longRecurrence = str_repeat('semanal', 5);
            $result         = $method->invoke($this->job, $longRecurrence);
            expect(strlen($result))->toBeLessThanOrEqual(20);
        });
    });
});

describe('PatientsImportJob - Funções de Validação', function () {
    beforeEach(function () {
        $this->user = User::factory()->create();
        $this->job  = new PatientsImportJob(
            $this->user->id,
            'test.csv',
            'pacientes.csv',
            'text/csv',
            1024,
            '127.0.0.1'
        );
    });

    describe('validateTime', function () {
        it('aceita horário válido', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('validateTime');
            $method->setAccessible(true);

            expect($method->invoke($this->job, '14:30'))->toBe(true);
            expect($method->invoke($this->job, '09:00'))->toBe(true);
            expect($method->invoke($this->job, '23:59'))->toBe(true);
        });

        it('rejeita horário inválido', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('validateTime');
            $method->setAccessible(true);

            expect($method->invoke($this->job, '25:00'))->toBe(false);
            expect($method->invoke($this->job, '14:60'))->toBe(false);
            expect($method->invoke($this->job, '14:30:00'))->toBe(false);
            expect($method->invoke($this->job, '14h30'))->toBe(false);
            expect($method->invoke($this->job, 'invalid'))->toBe(false);
        });
    });

    describe('compareHeaders', function () {
        it('compara headers corretos', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('compareHeaders');
            $method->setAccessible(true);

            $expected = ['Nome', 'WhatsApp', 'Email'];
            $received = ['Nome', 'WhatsApp', 'Email'];

            expect($method->invoke($this->job, $received, $expected))->toBe(true);
        });

        it('rejeita headers diferentes', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('compareHeaders');
            $method->setAccessible(true);

            $expected = ['Nome', 'WhatsApp', 'Email'];
            $received = ['Nome', 'Telefone', 'Email'];

            expect($method->invoke($this->job, $received, $expected))->toBe(false);
        });

        it('rejeita quantidade diferente de headers', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('compareHeaders');
            $method->setAccessible(true);

            $expected = ['Nome', 'WhatsApp', 'Email'];
            $received = ['Nome', 'WhatsApp'];

            expect($method->invoke($this->job, $received, $expected))->toBe(false);
        });
    });

    describe('normalizeForComparison', function () {
        it('normaliza texto para comparação', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('normalizeForComparison');
            $method->setAccessible(true);

            $result = $method->invoke($this->job, '  Horário de Início  ');
            expect($result)->toBe('horario de inicio');
        });

        it('remove acentos', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('normalizeForComparison');
            $method->setAccessible(true);

            $result = $method->invoke($this->job, 'Valor da Sessão');
            expect($result)->toBe('valor da sessao');
        });

        it('normaliza espaços múltiplos', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('normalizeForComparison');
            $method->setAccessible(true);

            $result = $method->invoke($this->job, 'Nome    do    Campo');
            expect($result)->toBe('nome do campo');
        });
    });

    describe('cleanCsvHeaders', function () {
        it('remove BOM UTF-8', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('cleanCsvHeaders');
            $method->setAccessible(true);

            $headers = ["\xEF\xBB\xBFNome", 'WhatsApp', 'Email'];
            $result  = $method->invoke($this->job, $headers);

            expect($result[0])->toBe('Nome');
        });

        it('normaliza espaços', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('cleanCsvHeaders');
            $method->setAccessible(true);

            $headers = ['  Nome  ', '  WhatsApp  ', '  Email  '];
            $result  = $method->invoke($this->job, $headers);

            expect($result[0])->toBe('Nome');
            expect($result[1])->toBe('WhatsApp');
            expect($result[2])->toBe('Email');
        });

        it('remove caracteres de controle', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('cleanCsvHeaders');
            $method->setAccessible(true);

            $headers = ["Nome\x00", "WhatsApp\x01", "Email\x02"];
            $result  = $method->invoke($this->job, $headers);

            expect($result[0])->toBe('Nome');
            expect($result[1])->toBe('WhatsApp');
            expect($result[2])->toBe('Email');
        });
    });

    describe('extractPatientData', function () {
        it('extrai dados corretamente', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('extractPatientData');
            $method->setAccessible(true);

            $row = [
                'João Silva',
                '5511999999999',
                'joao@email.com',
                '14:00',
                '15:00',
                '100.00',
                'semanal',
            ];

            $result = $method->invoke($this->job, $row, 1);

            expect($result)->toBe([
                'name'          => 'João Silva',
                'whatsapp'      => '5511999999999',
                'email'         => 'joao@email.com',
                'start_time'    => '14:00',
                'end_time'      => '15:00',
                'session_value' => '100.00',
                'recurrence'    => 'semanal',
            ]);
        });

        it('lança exceção para dados incompletos', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('extractPatientData');
            $method->setAccessible(true);

            $row = ['João Silva', '5511999999999']; // Dados incompletos

            expect(function () use ($method, $row) {
                $method->invoke($this->job, $row, 1);
            })->toThrow(InvalidArgumentException::class, 'Dados incompletos. Verifique todos os campos.');
        });
    });

    describe('validatePatientData', function () {
        it('valida dados corretos', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('validatePatientData');
            $method->setAccessible(true);

            $data = [
                'name'          => 'João Silva',
                'whatsapp'      => '5511999999999',
                'email'         => 'joao@email.com',
                'start_time'    => '14:00',
                'end_time'      => '15:00',
                'session_value' => '100.00',
                'recurrence'    => 'semanal',
            ];

            expect(function () use ($method, $data) {
                $method->invoke($this->job, $data, 1);
            })->not->toThrow(InvalidArgumentException::class);
        });

        it('rejeita nome vazio', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('validatePatientData');
            $method->setAccessible(true);

            $data = [
                'name'          => '',
                'whatsapp'      => '5511999999999',
                'email'         => 'joao@email.com',
                'start_time'    => '14:00',
                'end_time'      => '15:00',
                'session_value' => '100.00',
                'recurrence'    => 'semanal',
            ];

            expect(function () use ($method, $data) {
                $method->invoke($this->job, $data, 1);
            })->toThrow(InvalidArgumentException::class, 'Nome é obrigatório.');
        });

        it('rejeita email inválido', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('validatePatientData');
            $method->setAccessible(true);

            $data = [
                'name'          => 'João Silva',
                'whatsapp'      => '5511999999999',
                'email'         => 'email-invalido',
                'start_time'    => '14:00',
                'end_time'      => '15:00',
                'session_value' => '100.00',
                'recurrence'    => 'semanal',
            ];

            expect(function () use ($method, $data) {
                $method->invoke($this->job, $data, 1);
            })->toThrow(InvalidArgumentException::class, 'Email inválido.');
        });

        it('rejeita horário inválido', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('validatePatientData');
            $method->setAccessible(true);

            $data = [
                'name'          => 'João Silva',
                'whatsapp'      => '5511999999999',
                'email'         => 'joao@email.com',
                'start_time'    => '25:00',
                'end_time'      => '15:00',
                'session_value' => '100.00',
                'recurrence'    => 'semanal',
            ];

            expect(function () use ($method, $data) {
                $method->invoke($this->job, $data, 1);
            })->toThrow(InvalidArgumentException::class, 'Horários inválidos. Formato HH:MM (ex: 14:30).');
        });

        it('rejeita valor negativo', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('validatePatientData');
            $method->setAccessible(true);

            $data = [
                'name'          => 'João Silva',
                'whatsapp'      => '5511999999999',
                'email'         => 'joao@email.com',
                'start_time'    => '14:00',
                'end_time'      => '15:00',
                'session_value' => '-100.00',
                'recurrence'    => 'semanal',
            ];

            expect(function () use ($method, $data) {
                $method->invoke($this->job, $data, 1);
            })->toThrow(InvalidArgumentException::class, 'Valor da sessão inválido. -100.00');
        });

        it('rejeita recorrência inválida', function () {
            $reflection = new ReflectionClass($this->job);
            $method     = $reflection->getMethod('validatePatientData');
            $method->setAccessible(true);

            $data = [
                'name'          => 'João Silva',
                'whatsapp'      => '5511999999999',
                'email'         => 'joao@email.com',
                'start_time'    => '14:00',
                'end_time'      => '15:00',
                'session_value' => '100.00',
                'recurrence'    => 'invalida',
            ];

            expect(function () use ($method, $data) {
                $method->invoke($this->job, $data, 1);
            })->toThrow(InvalidArgumentException::class);
        });
    });
});
