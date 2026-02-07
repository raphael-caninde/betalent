<?php

namespace App\Http\Controllers\Tools\AuraCalendar\Events\Multiple;

use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\AuraCalendar\Events\Multiple\DeleteEventsRequest;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Traits\SetLogTrait;
use Illuminate\Support\Facades\Auth;

class DeleteEventsController extends Controller
{
    use SetLogTrait;

    /**
     * Handle the incoming request.
     */
    public function __invoke(DeleteEventsRequest $request)
    {
        $eventIds = $request->validated('event_ids');

        try {
            $userId = Auth::id();

            // Check if all events exist and belong to the authenticated user
            $existingEvents = AuraCalendarEvent::whereIn('id', $eventIds)->where('user_id', $userId)->get();

            if ($existingEvents->count() !== count($eventIds)) {
                return redirect()->back()->withErrors(['error' => 'Alguns eventos não foram encontrados ou não pertencem a você.']);
            }

            // Delete each event individually to trigger the Observer
            $deletedCount = 0;
            foreach ($existingEvents as $event) {
                \Log::channel('google_calendar')->info('Deletando evento', [
                    'event_id'              => $event->id,
                    'google_event_id'       => $event->event_id,
                    'shouldSyncWithGoogle'  => $event->shouldSyncWithGoogle(),
                ]);
                
                if ($event->delete()) {
                    $deletedCount++;
                }
            }

            // Cria o log do evento
            $this->setLog(
                channel: 'aura_calendar',
                message: '✅ Eventos deletados com sucesso',
                data: ['event_ids' => $eventIds, 'deleted_count' => $deletedCount],
                type: 'info'
            );

            return redirect()->back()->with('success', 'Eventos deletados com sucesso!');
        } catch (\Throwable $th) {
            // Cria o log do erro
            $this->setLog(
                channel: 'aura_calendar',
                message: '❌ Erro ao deletar eventos',
                data: ['event_ids' => $eventIds],
                error: $th
            );

            return redirect()->back()->withErrors(['error' => 'Ocorreu um erro ao deletar os eventos...']);
        }
    }
}
