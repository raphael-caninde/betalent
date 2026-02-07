<?php

namespace App\Http\Controllers\Patients;

use App\Events\PatientImportCompletedEvent;
use App\Http\Controllers\Controller;
use App\Jobs\PatientsImportJob;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Auth, Cache, Log};
use Inertia\Inertia;

class PatientImportController extends Controller
{
    public function index()
    {
        return Inertia::render('Patients/PatientImport/Import');
    }

    public function store(Request $request)
    {

        // Validar o arquivo de upload
        $request->validate([
            'file' => 'required|file|mimes:csv,txt,xlsx,xls|max:20480', // max 20MB
        ]);

        $file = $request->file('file');

        try {
            // Verificar se o usuário não está fazendo muitas requisições
            $this->checkRateLimit($request->ip());

            $this->performSecurityValidations($file);

            // Garante nome único e armazena
            $filename = uniqid('import_') . '_' . $file->getClientOriginalName();
            $path     = $file->storeAs('imports', $filename); // Em storage/app/imports

            PatientsImportJob::dispatch(
                Auth::id(),
                $path,
                $file->getClientOriginalName(),
                $file->getMimeType(),
                $file->getSize(),
                $request->ip()
            );

            return redirect()->back()->with('success', 'Pacientes importados com sucesso!');

        } catch (\InvalidArgumentException $error) {
            return redirect()->back()->withErrors(['file' => $error->getMessage()]);
        } catch (\Exception $error) {
            Log::error('Erro ao importar pacientes', [
                'error' => $error->getMessage(),
                'trace' => $error->getTraceAsString(),
            ]);

            return redirect()->back()->with('error', 'Falha ao importar pacientes.');
        }
    }

    /**
     * Perform additional security validations on the uploaded file
     */
    private function performSecurityValidations($file): void
    {
        // Verificar se o arquivo realmente existe
        if (!$file->isValid()) {
            throw new \InvalidArgumentException('Arquivo corrompido ou inválido.');
        }

        // Verificar extensão real do arquivo (não apenas MIME type)
        $realExtension = strtolower($file->getClientOriginalExtension());

        if (!in_array($realExtension, ['csv', 'txt'])) {
            throw new \InvalidArgumentException('Extensão de arquivo não permitida.');
        }

        // Verificar se o arquivo não contém caracteres suspeitos no nome
        $filename = $file->getClientOriginalName();

        if (preg_match('/[<>:"\/\\|?*\x00-\x1F]/', $filename)) {
            throw new \InvalidArgumentException('Nome de arquivo contém caracteres inválidos.');
        }

        // Verificar tamanho mínimo (evitar arquivos completamente vazios)
        // if ($file->getSize() < 10) {
        //     throw new \InvalidArgumentException('Arquivo muito pequeno ou vazio.');
        // }

        // Ler primeiros bytes para validar formato
        $handle = fopen($file->path(), 'r');

        if ($handle === false) {
            throw new \InvalidArgumentException('Não foi possível ler o arquivo.');
        }

        $firstLine = fgets($handle);
        fclose($handle);

        if ($firstLine === false || empty(trim($firstLine))) {
            throw new \InvalidArgumentException('Arquivo vazio ou formato inválido.');
        }

        // Verificar se parece com CSV (tem vírgulas ou aspas)
        if (!preg_match('/[,;"]/', $firstLine)) {
            throw new \InvalidArgumentException('Arquivo não parece ser um CSV válido.');
        }
    }

    public function dispatchEvent(bool $success, ?\Exception $error = null, ?string $message = null)
    {

        $this->logEvent($success, $error, $message, Auth::id());

        PatientImportCompletedEvent::dispatch(Auth::id(), $message, $success);
    }

    public function logEvent(bool $success, ?\Exception $error = null, ?string $message = null, ?int $userId = null)
    {
        Log::info('✅ ' . $message, [
            'user_id'    => $userId,
            'message'    => $message,
            'channel'    => "patient-import-completed.{$userId}",
            'event_name' => 'patient-import-completed',
        ]);

        if (!$success) {

            Log::error('❌ ' . $message, [
                'user_id'    => $userId,
                'message'    => $message,
                'error'      => $error ? $error->getMessage() : null,
                'channel'    => "patient-import-completed.{$userId}",
                'event_name' => 'patient-import-completed',
                'trace'      => $error ? $error->getTraceAsString() : null,

            ]);

        }
    }

    /**
    * Check rate limiting for file uploads
    */
    private function checkRateLimit(string $ip): void
    {
        $userId       = Auth::id();
        $cacheKey     = "import_rate_limit_{$userId}";
        $maxAttempts  = 3; // Máximo 3 tentativas
        $decayMinutes = 2; // Por 2 minutos

        $attempts = Cache::get($cacheKey, 0);

        if ($attempts < $maxAttempts) {

            // Incrementar contador
            Cache::put($cacheKey, $attempts + 1, $decayMinutes * 60);

            return;

        }

        Log::warning('Rate limit excedido para importação', [
            'user_id'    => $userId,
            'ip_address' => $ip,
            'attempts'   => $attempts,
        ]);

        throw new \InvalidArgumentException('Muitas tentativas de importação. Tente novamente em 1 hora.');

    }

}
