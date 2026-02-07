<?php

namespace App\Http\Controllers\Tools;

use App\Enums\Tools\Alerts\AlertCreateWithIAEnum;
use App\Http\Controllers\Controller;
use App\Jobs\GenerateAppointmentDataJob;
use App\Models\Alert;
use App\Models\Patients\Patient;
use App\Traits\CacheableTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Auth, Cache};
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class IAController extends Controller
{
    use CacheableTrait;

    public function createWithAi(Request $request)
    {
        $user = Auth::user();

        $key      = $this->getCacheKeyPatientsInCreateWithIA($user->id);
        $patients = Cache::remember($key, now()->addDays(7), function () use ($user) {
            return $user->patients()->with('settings')->orderBy('id', 'desc')->get();
        });

        // Verificar se temos dados do agendamento gerado pela IA no cache para este usuário
        $existingReview = Cache::get($this->getCacheKeyExistingReview($user->id));
        $reviewData     = Cache::get($this->getCacheKeyReviewData($user->id));

        $isGenerating = Cache::get($this->getCacheKeyJobStatus($user->id));

        //dd($isGenerating);

        //dd($existingReview, $reviewData,$reviewData['patient_id']);
        // Registrar informações de debug
        Log::channel('AI')->info('Acessando createWithAi', [
            'user_id'            => $user->id,
            'has_existingReview' => !empty($existingReview),
            'has_reviewData'     => !empty($reviewData),
            'patient_id'         => $reviewData['patient_id'] ?? null,
        ]);

        return Inertia::render('Tools/Appointment/Components/Create/CreateWithIA', [
            'existingReview' => $existingReview,
            'reviewData'     => $reviewData,
            'patients'       => $patients,
            'patient_id'     => $reviewData['patient_id'] ?? null,
            'is_generating'  => $isGenerating,
        ]);
    }

    public function generateAppointmentData(Request $request)
    {

        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'prompt'     => 'required|string',
        ]);

        Log::channel('AI')->info('Acessando generateAppointmentData', [
            'user_id'    => Auth::id(),
            'patient_id' => $validated['patient_id'],
            'prompt'     => $validated['prompt'],
        ]);

        $user = Auth::user();
        Alert::updateOrCreate(
            ['user_id' => $user->id, 'title' => AlertCreateWithIAEnum::TITLE->value, 'is_read' => false],
            [
                'type'    => 'info',
                'title'   => AlertCreateWithIAEnum::TITLE->value,
                'message' => AlertCreateWithIAEnum::DESCRIPTION->value,
                'url'     => null,
            ]
        );

        //adiciona no cache o status do job
        $cacheKeyStatusJob = $this->getCacheKeyJobStatus($user->id);
        Cache::forever($cacheKeyStatusJob, true);

        $cacheKey = $this->getCacheKeyAlerts($user->id);
        Cache::forget($cacheKey);

        // Verifica se o paciente existe e pertence ao usuário
        $patient = Patient::query()
            ->with('settings')
            ->where('id', $validated['patient_id'])
            ->whereHas('user', function ($query) {
                $query->where('id', Auth::id());
            })
            ->first();

        if (!$patient) {
            return response()->json([
                'error' => 'Paciente não encontrado ou não pertence ao usuário atual',
            ], 404);
        }

        // Disparar o job para processamento assíncrono
        GenerateAppointmentDataJob::dispatch(
            $validated['patient_id'],
            $validated['prompt'],
            Auth::id()
        );

        // Retornar resposta imediata para o cliente
        return response()->json([
            'message' => 'Solicitação de geração de agendamento recebida. Os resultados serão entregues em breve.',
            'status'  => 'processing',
        ]);
    }

    public function cancelReview()
    {
        $user     = Auth::user();
        $cacheKey = $this->getCacheKeyAlerts($user->id);
        Cache::forget($cacheKey);

        $cacheKey = $this->getCacheKeyExistingReview($user->id);
        Cache::forget($cacheKey);

        $cacheKey = $this->getCacheKeyReviewData($user->id);
        Cache::forget($cacheKey);

        return redirect()->route('sessions.index');
    }
}
