<?php

namespace App\Http\Controllers\Tools\AuraCalendar\Events\Multiple;

use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\AuraCalendar\Events\Multiple\ToggleEventStatusRequest;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Traits\SetLogTrait;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Support\Facades\DB;

class ToggleEventStatusController extends Controller
{
    use SetLogTrait;
    use AuthorizesRequests;

    /**
     * Handle the incoming request to toggle the status of an event.
     *
     * This method:
     * 1. Validates authorization (user must own the event).
     * 2. Validates the incoming 'status' field.
     * 3. Updates the event's status within a database transaction.
     * 4. Logs the operation.
     * 5. Returns a redirect response with the updated event.
     *
     * @param ToggleEventStatusRequest $request The validated request
     * @param AuraCalendarEvent $event The event to update (injected by Route-Model Binding)
     * @return \Illuminate\Http\RedirectResponse
     */
    public function __invoke(ToggleEventStatusRequest $request, AuraCalendarEvent $event)
    {
        // 1. VERIFY AUTHORIZATION
        // Garante que o usuário logado é o dono do evento.
        $this->authorize('update', $event);

        try {
            // 2. GET VALIDATED DATA
            $validatedData = $request->validated();

            // 3. EXECUTE THE UPDATE WITHIN A TRANSACTION
            DB::transaction(function () use ($validatedData, $event) {
                $event->update([
                    'status' => $validatedData['status']
                ]);
            });

            // 4. LOG THE SUCCESSFUL OPERATION
            $this->setLog(
                channel: 'aura_calendar',
                message: '✅ Status do evento alterado com sucesso.',
                data: ['event_id' => $event->id, 'new_status' => $validatedData['status']],
                type: 'info'
            );

            // 5. RETURN SUCCESS RESPONSE
            // Retorna para a página anterior com uma mensagem de sucesso e o evento atualizado.
            // O frontend (Inertia.js) usará esses dados para atualizar a tela.
            return redirect()->back()->with('success', [
                'message' => 'Status da sessão alterado!',
                'event'   => $event->fresh(), // .fresh() recarrega o modelo do banco de dados
            ]);

        } catch (\Throwable $th) {
            // LOG THE ERROR
            $this->setLog(
                channel: 'aura_calendar',
                message: '❌ Erro ao alterar o status do evento.',
                data: ['event_id' => $event->id, 'request_data' => $request->validated()],
                error: $th
            );

            // RETURN ERROR RESPONSE
            return redirect()->back()->withErrors('error', 'Ocorreu um erro ao alterar o status da sessão.');
        }
    }
}
