<?php

namespace App\Http\Controllers\Tools\AuraCalendar\Events\Single;

use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\AuraCalendar\Events\Single\StoreSingleEventRequest;
use App\Models\Patients\Patient;
use App\Models\User;
use App\Traits\SetLogTrait;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\{Auth, DB};

class StoreSingleEventController extends Controller
{
    use SetLogTrait;

    /**
     * Handle the incoming request.
     *
     * @return RedirectResponse
     */
    public function __invoke(StoreSingleEventRequest $request)
    {
        try {
            // 1. OBTER DADOS VALIDADOS
            $validatedData = $request->validated();

            // Inicializa as variáveis que serão preenchidas dentro da transação.
            $event           = null;
            $success_message = '';

            DB::transaction(function () use ($validatedData, &$event, &$success_message) {
                /** @var User $user */
                $user = Auth::user();

                $patient = Patient::findOrFail($validatedData['patient_id']);

                $validatedDate['value'] = $patient->paymentSetting?->value;

                $event = $user->calendarEvents()->create($validatedData);
                $event->patient;

                $patient = Patient::select('name', 'phone')->find($event->patient_id);

                $success_message = "Sessão gerada com sucesso para {$patient->name}!";
            });

            DB::commit();

            // 3. RETORNAR RESPOSTA DE SUCESSO PARA O INERTIA
            return redirect()->back()->with('success', [
                'message' => $success_message,
                'event'   => $event,
            ]);
        } catch (\Throwable $th) {
            $this->setLog(
                channel: 'aura_calendar',
                message: '❌ Erro ao agendar evento',
                data: ['request' => $request->validated()],
                error: $th,
            );

            return redirect()->back()->with('error', 'Ocorreu um erro ao agendar a sessão. Tente novamente.');
        }
    }
}
