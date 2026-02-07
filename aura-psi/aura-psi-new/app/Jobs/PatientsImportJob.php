<?php

namespace App\Jobs;

use App\Enums\Cache\CacheKeysEnum;

use App\Events\{PatientImportCompletedEvent, PatientImportProgressEvent};
use App\Models\Patients\{Patient, PatientSetting};
use Illuminate\Bus\Queueable;

use Illuminate\Contracts\Queue\{ShouldBeUnique, ShouldQueue};
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\{InteractsWithQueue, SerializesModels};
use Illuminate\Support\Facades\{Cache, Log, Storage};
use Illuminate\Support\Facades\DB;

class PatientsImportJob implements ShouldQueue, ShouldBeUnique
{
    use Dispatchable;
    use Queueable;
    use InteractsWithQueue;
    use SerializesModels;

    protected $filePath;

    protected $originalName;

    protected $mimeType;

    protected $size;

    protected $userId;

    protected $ip;

    private const EXPECTED_HEADERS = [
        'Nome',
        'WhatsApp',
        'Email',
        'Horario de inicio',
        'Horario de fim',
        'Valor da sessão',
        'Recorrência'
    ];

    private const MAX_LINES        = 500;

    private const RECURRENCE_MAPPING = [
        'semanal'   => 'weekly',
        'quinzenal' => 'biweekly',
        'mensal'    => 'monthly',
        'livre'     => 'custom',
        'única'     => 'unique',
        'unica'     => 'unique',
        'custom'    => 'custom',
    ];

    public function __construct($userId, $filePath, $originalName, $mimeType, $size, $ip)
    {
        $this->userId       = $userId;
        $this->filePath     = $filePath;
        $this->originalName = $originalName;
        $this->mimeType     = $mimeType;
        $this->size         = $size;
        $this->ip           = $ip;
    }

    public function handle(): void
    {
        try {
            Log::info('📥 Iniciando importação de pacientes', [
                'nome'    => $this->originalName,
                'tamanho' => $this->size,
                'tipo'    => $this->mimeType,
                'path'    => $this->filePath,
                'user_id' => $this->userId,
                'ip'      => $this->ip,
            ]);

            $fullPath = storage_path("app/{$this->filePath}");

            if (!file_exists($fullPath)) {
                throw new \Exception('Arquivo não encontrado para importação.');
            }

            $result        = $this->processCsvFile($fullPath);
            $importedCount = $result['imported_count'];

            if (!Storage::delete($this->filePath)) {
                Log::warning("⚠️ Falha ao apagar arquivo após importação", [
                    'path'    => $this->filePath,
                    'user_id' => $this->userId,
                ]);
            }

            $this->clearPatientsCache();

            $this->dispatchEvent(
                true,
                null,
                "Importação concluída! $importedCount paciente(s) importado(s) com sucesso."
            );

        } catch (\InvalidArgumentException $error) {
            $this->dispatchEvent(false, $error, $error->getMessage());
        } catch (\Exception $error) {
            $this->dispatchEvent(false, $error, $error->getMessage());
        }
    }

    private function processCsvFile(string $filePath): array
    {
        $handle = fopen($filePath, 'r');

        if ($handle === false) {
            throw new \InvalidArgumentException('Erro ao abrir o arquivo CSV.');
        }

        try {
            $lineCount     = 0;
            $importedCount = 0;
            $totalLines    = $this->getCsvLineCount($filePath) - 1;
            $headers       = fgetcsv($handle);

            if (!$headers) {
                throw new \InvalidArgumentException('O arquivo CSV não possui cabeçalho válido.');
            }

            $cleanHeaders = $this->cleanCsvHeaders($headers);

            if (!$this->compareHeaders($cleanHeaders, self::EXPECTED_HEADERS)) {
                throw new \InvalidArgumentException(
                    'Os cabeçalhos do CSV não estão corretos. Baixe o modelo fornecido e use exatamente a mesma estrutura.'
                );
            }

            // Fase 1: Coletar e validar todos os dados
            $patientsData = [];
            $errors       = [];
            $tempPhones   = []; // Armazena phones temporários do arquivo
            $tempEmails   = []; // Armazena emails temporários do arquivo

            while (($row = fgetcsv($handle)) !== false && $lineCount < self::MAX_LINES) {
                $lineCount++;
                $sanitizedRow = array_map([$this, 'sanitizeField'], $row);

                try {
                    $patientData = $this->extractPatientData($sanitizedRow, $lineCount);
                    $this->validatePatientData($patientData, $lineCount);

                    $phone = $patientData['whatsapp'];
                    $email = $patientData['email'] ?: null;

                    // Verificar duplicatas dentro do próprio arquivo
                    if (isset($tempPhones[$phone])) {
                        throw new \InvalidArgumentException("WhatsApp duplicado no mesmo arquivo.");
                    }

                    if ($email && isset($tempEmails[$email])) {
                        throw new \InvalidArgumentException("E-mail duplicado no mesmo arquivo.");
                    }

                    // Verificar duplicatas no banco de dados
                    if ($this->isDuplicate($phone, $email)) {
                        $duplicatedField = $this->getDuplicatedField($phone, $email);

                        throw new \InvalidArgumentException("Já existe um paciente com o mesmo $duplicatedField");
                    }

                    // Adicionar aos temporários
                    $tempPhones[$phone] = true;

                    if ($email) {
                        $tempEmails[$email] = true;
                    }

                    $patientsData[] = $patientData;

                    // Atualiza progresso
                    if ($lineCount % 10 === 0) {
                        $progress = round(($lineCount / $totalLines) * 100);
                        PatientImportProgressEvent::dispatch(
                            $this->userId,
                            $progress,
                            $totalLines,
                            $lineCount
                        );
                    }
                } catch (\InvalidArgumentException $e) {
                    $errors[0] = $e->getMessage();
                }
            }

            // Se houver erros, cancela toda a importação
            if (!empty($errors)) {
                throw new \InvalidArgumentException(implode("\n", $errors));
            }

            // Fase 2: Inserção atômica de todos os pacientes
            DB::transaction(function () use ($patientsData, &$importedCount) {
                foreach ($patientsData as $data) {
                    $this->createPatientWithSettings($data);
                    $importedCount++;
                }
            });

            if ($lineCount >= self::MAX_LINES && fgetcsv($handle) !== false) {
                throw new \InvalidArgumentException("Arquivo muito grande. Máximo de " . self::MAX_LINES . " linhas permitido.");
            }

            if ($lineCount === 0) {
                throw new \InvalidArgumentException('O arquivo CSV não contém dados de pacientes.');
            }

            return ['imported_count' => $importedCount];

        } finally {
            fclose($handle);
        }
    }

    private function createPatientWithSettings(array $data): void
    {
        $patient = Patient::create([
            'user_id' => $this->userId,
            'name'    => $data['name'],
            'email'   => $data['email'] ?: null,
            'phone'   => $data['whatsapp'],
        ]);

        PatientSetting::create([
            'patient_id'               => $patient->id,
            'recurrence'               => self::RECURRENCE_MAPPING[$data['recurrence']],
            'value'                    => floatval($data['session_value']),
            'automatic_billing'        => false,
            'automatic_reminder'       => false,
            'billing_type'             => 'individual',
            'synchronize_with_finance' => false,
            'appointment_start'        => $data['start_time'],
            'appointment_end'          => $data['end_time'],
            'filled'                   => true,
        ]);

        Log::info('🔍 Paciente criado com sucesso! ID: ' . $patient->id, [
            'patient_id' => $patient->id,
            'user_id'    => $this->userId,
            'name'       => $data['name'],
            'email'      => $data['email'],
            'phone'      => $data['whatsapp'],
        ]);
    }

    private function isDuplicate(string $whatsapp, ?string $email): bool
    {
        $query = Patient::where('user_id', $this->userId)
            ->where(function ($q) use ($whatsapp, $email) {
                $q->where('phone', $whatsapp);

                if (!empty($email)) {
                    $q->orWhere('email', $email);
                }
            });

        return $query->exists();
    }

    private function getDuplicatedField(string $whatsapp, ?string $email): string
    {
        $existsByWhatsapp = Patient::where('user_id', $this->userId)
            ->where('phone', $whatsapp)
            ->exists();

        if ($existsByWhatsapp) {
            return 'WhatsApp';
        }

        $existsByEmail = Patient::where('user_id', $this->userId)
            ->where('email', $email)
            ->exists();

        if ($existsByEmail) {
            return 'e-mail';
        }

        return 'campo';
    }

    private function getCsvLineCount(string $filePath): int
    {
        $lineCount = 0;
        $handle    = fopen($filePath, 'r');

        if (!$handle) {
            return 0;
        }

        while (fgets($handle) !== false) {
            $lineCount++;
        }

        fclose($handle);

        return $lineCount;
    }

    private function validatePatientData(array $data, int $lineNumber): void
    {
        if (empty($data['name'])) {
            throw new \InvalidArgumentException("Nome é obrigatório.");
        }

        if (!empty($data['email']) && !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            throw new \InvalidArgumentException("Email inválido.");
        }

        if (!$this->validateTime($data['start_time']) || !$this->validateTime($data['end_time'])) {
            throw new \InvalidArgumentException("Horários inválidos. Formato HH:MM (ex: 14:30).");
        }

        if (!is_numeric($data['session_value']) || floatval($data['session_value']) <= 0) {
            throw new \InvalidArgumentException("Valor da sessão inválido. " . $data['session_value']);
        }

        if (!isset(self::RECURRENCE_MAPPING[$data['recurrence']])) {
            $validOptions = implode(', ', array_keys(self::RECURRENCE_MAPPING));

            throw new \InvalidArgumentException("Recorrência inválida. Opções: {$validOptions}");
        }
    }

    private function extractPatientData(array $row, int $lineNumber): array
    {
        if (count($row) < 7) {
            throw new \InvalidArgumentException("Dados incompletos. Verifique todos os campos.");
        }

        return [
            'name'          => $this->sanitizeName(trim($row[0])),
            'whatsapp'      => $this->sanitizePhone(trim($row[1])),
            'email'         => $this->sanitizeEmail(trim($row[2])),
            'start_time'    => $this->sanitizeTime(trim($row[3])),
            'end_time'      => $this->sanitizeTime(trim($row[4])),
            'session_value' => $this->sanitizeValue(trim($row[5])),
            'recurrence'    => $this->sanitizeRecurrence(trim($row[6])),
        ];
    }

    private function sanitizeField(?string $field): string
    {
        if (!$field) {
            return '';
        }

        // Remove control characters
        $input = preg_replace('/[[:cntrl:]]/', '', $field);
        // Trim whitespace
        $input = trim($input);
        // Limit length
        $input = mb_substr($input, 0, 500);
        // Escape HTML
        return htmlspecialchars($input, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }

    private function sanitizeName(string $name): string
    {
        $name = preg_replace('/[^a-zA-ZÀ-ÿ\s\'-]/u', '', $name);

        return mb_substr(trim($name), 0, 100);
    }

    private function sanitizePhone(string $phone): string
    {
        return preg_replace('/\D/', '', $phone);
    }

    private function sanitizeEmail(string $email): string
    {
        $email = filter_var($email, FILTER_SANITIZE_EMAIL);

        return mb_substr($email, 0, 254);
    }

    private function sanitizeTime(string $time): string
    {
        return preg_replace('/[^0-9:]/', '', $time);
    }

    private function sanitizeValue(string $value): string
    {
        $value = preg_replace('/[^0-9,.]/', '', $value);

        return str_replace(',', '.', $value);
    }

    private function sanitizeRecurrence(string $recurrence): string
    {
        $recurrence = preg_replace('/[^a-zà-ÿ]/u', '', mb_strtolower($recurrence));

        return mb_substr($recurrence, 0, 20);
    }

    private function cleanCsvHeaders(array $headers): array
    {
        return array_map(function ($header) {
            $header = (string) $header;
            $header = str_replace(["\xEF\xBB\xBF", "\xFF\xFE", "\xFE\xFF"], '', $header);

            if (!mb_check_encoding($header, 'UTF-8')) {
                $header = mb_convert_encoding($header, 'UTF-8', 'auto');
            }

            $header = trim($header);
            $header = preg_replace('/\s+/', ' ', $header);

            return preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $header);
        }, $headers);
    }

    private function compareHeaders(array $received, array $expected): bool
    {
        if (count($received) !== count($expected)) {
            return false;
        }

        $normalizedExpected = array_map([$this, 'normalizeForComparison'], $expected);
        $normalizedReceived = array_map([$this, 'normalizeForComparison'], $received);

        return $normalizedExpected === $normalizedReceived;
    }

    private function normalizeForComparison(string $str): string
    {
        $str = mb_strtolower($str, 'UTF-8');
        $str = str_replace(
            ['á', 'à', 'ã', 'â', 'é', 'ê', 'í', 'ó', 'ô', 'õ', 'ú', 'ç'],
            ['a', 'a', 'a', 'a', 'e', 'e', 'i', 'o', 'o', 'o', 'u', 'c'],
            $str
        );

        return preg_replace('/\s+/', ' ', trim($str));
    }

    private function validateTime(string $time): bool
    {
        return preg_match('/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/', $time);
    }

    public function uniqueId()
    {
        return $this->userId;
    }

    private function dispatchEvent(bool $success, ?\Exception $error = null, ?string $message = null): void
    {
        $context = [
            'user_id' => $this->userId,
            'arquivo' => $this->originalName,
            'ip'      => $this->ip,
            'path'    => $this->filePath,
        ];

        if ($success) {
            Log::info("✅ Importação de pacientes concluída", array_merge($context, [
                'mensagem' => $message,
            ]));
        } else {
            Log::error("❌ Falha na importação", array_merge($context, [
                'mensagem' => $message,
                'erro'     => $error ? $error->getMessage() : null,
            ]));
        }

        PatientImportCompletedEvent::dispatch($this->userId, $message, $success);
    }

    private function clearPatientsCache(): void
    {
        $cacheKey = CacheKeysEnum::PATIENTS->key($this->userId);
        Log::info('🧹 Limpando cache de pacientes', ['cache_key' => $cacheKey]);
        Cache::forget($cacheKey);
    }
}
