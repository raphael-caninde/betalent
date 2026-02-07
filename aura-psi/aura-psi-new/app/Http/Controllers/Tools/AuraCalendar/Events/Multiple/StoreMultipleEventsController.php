<?php

namespace App\Http\Controllers\Tools\AuraCalendar\Events\Multiple;

use App\Enums\Patients\Settings\Payment\Recurrence;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\AuraCalendar\Events\Multiple\StoreMultipleEventsRequest;
use App\Models\Patients\Patient;
use App\Traits\SetLogTrait;
use Illuminate\Support\{Arr, Str};
use Illuminate\Support\Facades\{Auth, DB, Log};

class StoreMultipleEventsController extends Controller
{
    use SetLogTrait;

    /**
     * Handle the incoming request.
     */
    public function __invoke(StoreMultipleEventsRequest $request)
    {
        try {
            // 1. OBTER DADOS VALIDADOS
            $validatedData = $request->validated();

            // Inicializa as variáveis que serão preenchidas dentro da transação.
            $createdEvents    = [];
            $payload          = [];
            $success_message  = '';

            // 2. EXECUTAR A CRIAÇÃO DOS EVENTOS DENTRO DE UMA TRANSAÇÃO
            DB::transaction(function () use ($validatedData, &$createdEvents, &$payload, &$success_message) {
                /** @var User */
                $user = Auth::user();

                $patient = Patient::findOrFail($validatedData['patient_id']);

                $paymentSetting = $patient->paymentSetting;
                $baseValue = $paymentSetting->price;

                // Extrai as datas e os dados base do evento.
                $datesToCreate = $validatedData['dates'];
                $baseEventData = Arr::except($validatedData, ['dates']);
                $numberOfSessions = count($datesToCreate);

                $value = $baseValue;

                if ($paymentSetting->recurrence === Recurrence::MONTHLY_FEE->value) {
                    $value = $baseValue / $numberOfSessions;
                }

                // Gera um ID de recorrência único se for uma série de eventos.
                $isSeries     = count($datesToCreate) > 1;
                $recurrenceId = $isSeries ? (string) Str::uuid() : null;

                // Itera sobre cada data para criar os eventos.
                foreach ($datesToCreate as $date) {
                    $eventSpecificData = array_merge($baseEventData, [
                        'date'          => $date,
                        'recurrence_id' => $recurrenceId,
                        'status'        => 'pending',
                        'value'         => $value,
                    ]);

                    $event = $user->calendarEvents()->create($eventSpecificData);

                    $event->patient;
                    $createdEvents[] = $event;
                }

                if (empty($createdEvents)) {
                    throw new \RuntimeException('Nenhum evento foi criado. Verifique os dados enviados.');
                }

                // Prepara o payload para a resposta e para o job de sincronização.
                $firstEvent = $createdEvents[0];
                $patient    = Patient::select('name', 'phone')->find($firstEvent->patient_id);

                $payload = [
                    "psi"     => $user->only('id', 'name', 'email', 'phone', 'google_calendar_access_token', 'google_calendar_refresh_token'),
                    "patient" => $patient,
                    "events"  => $createdEvents,
                ];

                if (count($createdEvents) > 1) {
                    $success_message = "Sessões geradas com sucesso para {$patient->name}!";
                } else {
                    $success_message = "Sessão gerada com sucesso para {$patient->name}!";
                }
            });

            DB::commit();

            // 3. RETORNAR RESPOSTA DE SUCESSO PARA O INERTIA
            return redirect()->back()->with('success', [
                'message' => $success_message,
                'events'  => $createdEvents,
            ]);

        } catch (\Throwable $th) {
            $this->setLog(
                channel: 'aura_calendar',
                message: '❌ Erro ao agendar evento',
                data: ['request' => $request->validated()],
                error: $th,
            );

            // Retorna a resposta de erro para o Inertia.
            return redirect()->back()->withErrors('error', 'Ocorreu um erro ao agendar os eventos...');
        }
    }
}
