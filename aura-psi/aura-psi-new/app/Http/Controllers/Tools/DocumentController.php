<?php

namespace App\Http\Controllers\Tools;

use App\Http\Controllers\Controller;
use App\Jobs\SendUserNotificationJob;
use App\Models\{AppointmentNote, User};
use App\Models\{MedicalRecord};
use App\Services\MedicalRecord\MedicalRecordServiceInterface;
use App\Services\Patients\PatientServiceInterface;
use App\Services\User\UserServiceInterface;
use App\Traits\CacheableTrait;
use Illuminate\Http\{Request};
use Illuminate\Support\Facades\{Auth, Cache};
use Illuminate\Support\Facades\{Hash, RateLimiter};
use Illuminate\Support\Facades\{Log};
use Illuminate\Support\Facades\{Password};
use Illuminate\Support\Facades\{Storage, Validator};
use Illuminate\Support\Str;
use Inertia\Inertia;
use Mpdf\Mpdf;
use PhpOffice\PhpWord\{IOFactory, PhpWord};

class DocumentController extends Controller
{
    use CacheableTrait;

    public function __construct(
        protected UserServiceInterface $userService,
        protected MedicalRecordServiceInterface $medicalRecordService,
        protected PatientServiceInterface $patientService,
    ) {
    }

    /**
     * Exibe a página inicial de documentos
     */
    public function index()
    {
        $user            = Auth::user();
        $hasAppointments = $user->appointments->count() > 0;
        $patients        = $this->patientService->all();

        $notes       = $this->medicalRecordService->getAllAppointmentNotesWithPatientsAndAppointments();
        $prontuarios = $this->medicalRecordService->getAllMedicalRecordsWithPatientsAndAppointments();

        // Merge notes and prontuarios and order them by created_at
        $documents = $notes->concat($prontuarios);
        $documents = $documents->sortByDesc('created_at');

        $documents = $documents->map(function ($document) {
            // Diferenciar prontuarios e notas
            if ($document instanceof MedicalRecord) {
                $document->type = 'prontuario'; /** @phpstan-ignore-line */
            } else {
                $document->type = 'registro_sessao';
            }

            return $document;
        });

        return Inertia::render('Tools/Document/Index', [
            'documents'       => $documents,
            'hasAppointments' => $hasAppointments,
            'patients'        => $patients,
        ]);
    }

    public function download(Request $request)
    {
        try {
            $validated = $request->validate([
                'document_type' => 'required',
                'content'       => 'required',
            ]);

            $content  = $validated['content'];
            $fileType = $validated['document_type'];

            if ($fileType === 'PDF') {
                // lib https://mpdf.github.io/
                $filename = 'documento_' . time() . '.pdf'; // Nome único para evitar conflitos
                $filePath = storage_path('app/public/pdfs/' . $filename);

                // Certifique-se de que o diretório existe
                if (!Storage::exists('public/pdfs')) {
                    Storage::makeDirectory('public/pdfs');
                }

                $mpdf = new Mpdf();
                // $mpdf->SetProtection(
                //     [
                //         'print',
                //         'print-highres',
                //         'modify',
                //         'copy',
                //         'annot-forms',
                //     ],
                //     '12345678', // Senha do usuário
                //     '12345678', // Senha do admin
                //     128 // Nível de criptografia (128-bit)
                // );

                $mpdf->WriteHTML($this->formatHtmlContent($content));
                $mpdf->Output($filePath, 'F');

                // Gera o link público
                $publicPath = Storage::url('public/pdfs/' . $filename);

                // Agenda a exclusão do arquivo após 2 minutos
                dispatch(function () use ($filename) {
                    if (Storage::exists('public/pdfs/' . $filename)) {
                        Storage::delete('public/pdfs/' . $filename);
                    }
                })->delay(now()->addMinutes(2));

                // Retorna o link para download
                return response()->json([
                    'success'      => true,
                    'download_url' => asset($publicPath),
                    'message'      => 'O arquivo será excluído automaticamente após 2 minutos',
                ]);
            }

            if ($fileType === 'DOCX') {
                // lib https://github.com/PHPOffice/PHPWord
                // Gera DOCX
                $filename = 'documento_' . time() . '.docx';
                $filePath = storage_path('app/public/pdfs/' . $filename);

                // Certifique-se de que o diretório existe
                if (!Storage::exists('public/pdfs')) {
                    Storage::makeDirectory('public/pdfs');
                }

                // Cria um documento Word
                $phpWord = new PhpWord();
                $section = $phpWord->addSection();

                // Adiciona o conteúdo HTML ao documento (suporte limitado a HTML simples)
                \PhpOffice\PhpWord\Shared\Html::addHtml($section, $content);

                // Salva o arquivo
                $objWriter = IOFactory::createWriter($phpWord, 'Word2007');
                $objWriter->save($filePath);

                // Gera o link público
                $publicPath = Storage::url('public/pdfs/' . $filename);

                // Agenda a exclusão do arquivo após 2 minutos
                dispatch(function () use ($filename) {
                    if (Storage::exists('public/pdfs/' . $filename)) {
                        Storage::delete('public/pdfs/' . $filename);
                    }
                })->delay(now()->addMinutes(2));

                // Retorna o link para download
                return response()->json([
                    'success'      => true,
                    'download_url' => asset($publicPath),
                    'message'      => 'O arquivo será excluído automaticamente após 2 minutos',
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Tipo de documento não suportado',
            ], 400);

        } catch (\Throwable $th) {
            Log::error('Erro ao gerar o documento: ' . $th->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Erro ao gerar o documento. Se o problema persistir, entre em contato com o suporte.',
            ], 500);
        }
    }

    private function formatHtmlContent(string $content): string
    {
        return <<<HTML
        <!DOCTYPE html>
        <html lang="pt-BR">
            <head>
                <meta charset="UTF-8">
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; }
                    h1 { color: #333; font-size: 1.5em; }
                    p { margin: 0.5em 0; }
                    .container { max-width: 800px; margin: 0 auto; }
                    .footer { font-size: 0.8em; color: #666; text-align: center; }
                    .divider { border-top: 1px solid #ccc; margin: 20px 0; }
                </style>
            </head>
            <body>
                <div class="page">
                    <div class="content">
                        $content
                    </div>
                    
                    <!-- Divider -->
                    <div class="divider"></div>

                    <div class="footer">
                        Documento gerado por Aura · www.aurapsi.com.br
                    </div>
                </div>
            </body>
        </html>
        HTML;
    }

    /**
     * Renderiza a logo ou um fallback caso a imagem não esteja disponível
     */
    /**
     * @phpstan-ignore-next-line
     */
    private function renderLogo(string $logoSrc): string
    {
        if (!empty($logoSrc)) {
            return '<img src="' . $logoSrc . '" alt="Aura Logo" class="logo">';
        } else {
            return '<div class="logo-fallback">AURA</div>';
        }
    }

    /**
     * @phpstan-ignore-next-line
     */
    private function getCurrentDate(): string
    {
        return date('d/m/Y');
    }

    // ANOTAÇÕES
    public function createAppointmentNote()
    {
        $user = Auth::user();
        //$tients = $this->userService->userWithPatientsAndAppointments()->patients;

        $patients = $this->patientService->getPatientsWithAppointments();

        return Inertia::render('Tools/Document/AppointmentNote/Create', [
            'patients' => $patients,
        ]);
    }

    public function storeAppointmentNote(Request $request)
    {
        $this->medicalRecordService->createAppointmentNote($request);

        return redirect()->route('documents.index');
    }

    public function showAppointmentNote(AppointmentNote $appointment_note)
    {
        $appointmentNote = $this->medicalRecordService->getAppointmentNoteById($appointment_note->id);

        return Inertia::render('Tools/Document/AppointmentNote/SeeNote', [
            'appointmentNote' => $appointmentNote,
        ]);
    }

    public function editAppointmentNote(AppointmentNote $appointment_note)
    {

        $appointmentNote = $this->medicalRecordService->getAppointmentNoteById($appointment_note->id);
        $patient         = $appointmentNote->patient;
        $appointment     = $appointmentNote->appointment;

        return Inertia::render('Tools/Document/AppointmentNote/Edit', [
            'appointmentNote' => $appointmentNote,
            'patient'         => $patient,
            'appointment'     => $appointment,
        ]);
    }

    public function updateAppointmentNote(Request $request, AppointmentNote $appointment_note)
    {
        $this->medicalRecordService->updateAppointmentNote($appointment_note->id, $request->all());

        return redirect()->route('documents.show.appointmentNote', $appointment_note->id);
    }

    public function destroyAppointmentNote(AppointmentNote $appointment_note)
    {
        $this->medicalRecordService->deleteAppointmentNote($appointment_note->id);

        return redirect()->route('documents.index');
    }

    // PRONTUARIO

    public function seeProntuario(MedicalRecord $prontuario)
    {
        $prontuario = $this->medicalRecordService->getAMedicalRecordByIdWithAppointment($prontuario->id);

        return Inertia::render('Tools/Document/Prontuario/SeeProntuario', [
            'prontuario' => $prontuario,
        ]);
    }
    public function createProntuarioWithAi()
    {
        $user            = Auth::user();
        $hasAppointments = $user->appointments->count() > 0;
        $notes           = $this->medicalRecordService->getAllAppointmentNotesWithPatientsAndAppointments();
        $patients        = $this->patientService->all();

        return Inertia::render('Tools/Document/Prontuario/CreateWithAi', [
            'notes'           => $notes,
            'hasAppointments' => $hasAppointments,
            'patients'        => $patients,
        ]);
    }

    public function generateProntuarioWithAi(Request $request)
    {
        $this->medicalRecordService->generateProntuarioWithAi($request);

        return redirect()->back()->with('success', 'Prontuário está sendo gerado e estará disponível em breve.');
    }

    public function showGeneratedProntuarioWithAi(MedicalRecord $prontuario)
    {
        $prontuario = $this->medicalRecordService->getMedicalRecordById($prontuario->id);

        //dd($prontuario->note_content);

        // return Inertia::render('Tools/Document/Prontuario/Generating', [
        //     'prontuario' => $prontuario,
        // ]);

        return Inertia::render('Tools/Document/Prontuario/Generating', [
            'prontuario' => $prontuario,
        ]);
    }

    public function editProntuario(MedicalRecord $prontuario)
    {
        $prontuario = $this->medicalRecordService->getAMedicalRecordByIdWithAppointment($prontuario->id);

        return Inertia::render('Tools/Document/Prontuario/EditProntuario', [
            'prontuario' => $prontuario,
        ]);
    }

    public function updateProntuario(Request $request, MedicalRecord $prontuario)
    {
        $this->medicalRecordService->updateMedicalRecord($prontuario->id, $request->all());

        return redirect()->back()->with('success', 'Prontuário atualizado com sucesso');
    }

    public function deleteProntuario(MedicalRecord $prontuario)
    {
        $this->medicalRecordService->deleteMedicalRecord($prontuario->id);

        return redirect()->route('documents.index');
    }

    public function updatePasswordView()
    {
        return Inertia::render('Tools/Document/DocumentChangePassword');
    }

    /**
     * Atualiza a senha de acesso do usuário aos documentos
     *
     * @param Request $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function updateAccessPassword(Request $request, User $user)
    {

        try {
            // $validateData = $request->validate([
            //     'password'              => 'required|string|min:8',
            //     'password_confirmation' => 'required|string|same:password',
            // ]);

            $validateData = Validator::make($request->all(), [
                'password'              => 'required|string|min:8',
                'password_confirmation' => 'required|string|same:password',
            ]);

            if ($validateData->fails()) {
                return redirect()->back()->withErrors($validateData);
            }

            $data = $validateData->getData();

            $password = Hash::make($data['password']);

            $user->access_password = $password;
            $user->save();

            $key = $this->getCacheKeyUserWithRelationships($user->id);
            $this->forgetCache($key);

            return redirect()->route('documents.index');
        } catch (\Throwable $th) {

            Log::error('Erro ao atualizar a senha de acesso: ' . $th->getMessage());

            return redirect()->back()->withErrors(['access_password' => 'Erro ao atualizar a senha de acesso']);
        }
    }

    public function resetPassword(User $user)
    {
        try {
            //gerar uma senha aleatória
            $password              = Str::random(8);
            $user->access_password = Hash::make($password);
            $user->save();

            //enviar notificação para o usuário com a nova senha
            $message = "*Olá {$user->name}*,\n\nSua senha de acesso aos documentos foi resetada.\n\n*Sua nova senha é:* " . $password . "\n\n Após a página de documentos, você poderá alterar a senha clicando no incone de engrenagem no canto superior direito.\n\nAtenciosamente,\nAura 💙";
            SendUserNotificationJob::dispatch(
                $user->phone,
                $message
            );

            return redirect()->back()->with('success', 'Senha redefinida com sucesso');

        } catch (\Throwable $th) {
            Log::error('Erro ao redefinir a senha: ' . $th->getMessage());

            return redirect()->back()->withErrors(['access_password' => 'Erro ao redefinir a senha']);
        }
    }

    /**
     * Exibe a página para proteção de documentos
     *
     */
    public function protectDocument()
    {
        if ($this->hasDocumentAccess()) {
            return redirect()->route('documents.index');
        }

        $user           = Auth::user();
        $accessPassword = $user->access_password;

        return Inertia::render('Tools/Document/DocumentAccess', [
            'accessPassword' => $accessPassword,
        ]);
    }

    /**
     * Verifica se o usuário atual tem acesso aos documentos
     *
     * @return bool
     */
    public function hasDocumentAccess(): bool
    {
        $userId = Auth::id();

        return Cache::get("document_access_{$userId}") === true;
    }

    /**
     * Habilita a proteção de documentos removendo o acesso do cache
     *
     * @return \Illuminate\Http\RedirectResponse
     */
    public function enableDocumentProtection()
    {
        $userId = Auth::id();

        $this->removeDocumentAccessFromCache($userId);

        // Redireciona para a página de proteção de documentos
        return redirect()->route('documents.protect');
    }

    /**
     * Verifica se o usuário tem acesso aos documentos
     *
     * @param Request $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function verifyDocumentAccess(Request $request)
    {
        $validateData = $request->validate([
            'password' => 'required|string',
        ]);

        $user         = Auth::user();
        $userId       = $user->id;
        $rateLimitKey = "send-document_access:{$userId}";
        $maxAttempts  = 4;

        if ($this->isRateLimited($rateLimitKey, $maxAttempts)) {
            $seconds = RateLimiter::availableIn($rateLimitKey);

            return $this->createRateLimitErrorResponse($seconds);
        }

        RateLimiter::increment($rateLimitKey);

        if ($this->isPasswordValid($validateData['password'], $user->access_password)) {
            $this->grantDocumentAccess($userId);

            return redirect()->route('documents.index');
        }

        return redirect()->back()->withErrors(['password' => 'Senha inválida']);
    }

    /**
     * Verifica se o usuário excedeu o limite de tentativas
     *
     * @param string $key
     * @param int $maxAttempts
     * @return bool
     */
    private function isRateLimited(string $key, int $maxAttempts): bool
    {
        return RateLimiter::tooManyAttempts($key, $maxAttempts);
    }

    /**
     * Cria resposta de erro para limite de tentativas excedido
     *
     * @param int $seconds
     * @return \Illuminate\Http\RedirectResponse
     */
    private function createRateLimitErrorResponse(int $seconds)
    {
        return redirect()->back()->withErrors([
            'password' => "Você atingiu o limite de tentativas. Tente novamente em {$seconds} segundos.",
        ]);
    }

    /**
     * Verifica se a senha fornecida é válida
     *
     * @param string $providedPassword
     * @param string $userPassword
     * @return bool
     */
    private function isPasswordValid(string $providedPassword, string $userPassword): bool
    {
        return Hash::check($providedPassword, $userPassword);
    }

    /**
     * Concede acesso aos documentos armazenando no cache
     *
     * @param int $userId
     * @return void
     */
    private function grantDocumentAccess(int $userId): void
    {
        Cache::put("document_access_{$userId}", true);
    }

    /**
     * Remove o acesso aos documentos do cache
     *
     * @param int $userId
     * @return void
     */
    private function removeDocumentAccessFromCache(int $userId): void
    {
        $key = "document_access_{$userId}";
        Cache::forget($key);

        $documentAccess = Cache::get($key);
        Log::info('Document access limpo: ' . $documentAccess);
    }
}
