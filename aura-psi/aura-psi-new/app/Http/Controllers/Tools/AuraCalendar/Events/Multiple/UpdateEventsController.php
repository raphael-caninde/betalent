<?php

namespace App\Http\Controllers\Tools\AuraCalendar\Events\Multiple;

use App\Enums\Tools\Appointments\ToolAppointmentEnum;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\AuraCalendar\Events\Multiple\UpdateEventsRequest;
use App\Jobs\{SendNotifyWhatsapp, SendRescheduleNotificationJob};
use App\Jobs\Tools\AuraCalendar\UpdateEventsOnGoogleCalendarJob;
use App\Models\Patients\Patient;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Services\Tools\Notification\NotificationService;
use App\Traits\SetLogTrait;
use Carbon\Carbon;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\{Arr, Str};
use Illuminate\Support\Facades\{Auth, DB};

class UpdateEventsController extends Controller
{
    use AuthorizesRequests;
    use SetLogTrait;

    /**
     * Handle the incoming request to update multiple events.
     *
     * This method updates a series of events or a single event based on the provided event.
     * If the event has a recurrence_id, it will update all events in that series.
     * If the event has no recurrence_id, it will update only that single event.
     *
     * The method:
     * 1. Validates authorization (user must own the event)
     * 2. Deletes the old events
     * 3. Creates new events based on the provided dates
     * 4. Handles Google Calendar synchronization if enabled
     * 5. Uses database transactions for data consistency
     *
     * @param  UpdateEventsRequest  $request  The validated request containing event data
     * @param  AuraCalendarEvent  $event  The event to update (represents the series if recurring)
     * @return RedirectResponse
     */
    public function __invoke(UpdateEventsRequest $request, AuraCalendarEvent $event)
    {
        // Check if the event belongs to the authenticated user
        $this->authorize('update', $event);

        try {
            // 2. GET VALIDATED DATA
            $validatedData    = $request->validated();
            $updatedEvents    = [];
            $originalEvents   = [];
            $payload          = [];
            $success_message  = '';
            $shouldSyncGoogle = $validatedData['sync_google_calendar'];

            // 3. EXECUTE THE UPDATE WITHIN A TRANSACTION
            // The transaction ensures that either all events are updated, or none are.
            DB::transaction(function () use ($validatedData, $event, &$updatedEvents, &$payload, &$success_message, &$shouldSyncGoogle) {
                $user = auth()->user();

                // Extract dates and base event data
                $datesToCreate          = $validatedData['dates'];
                $baseEventData          = Arr::except($validatedData, ['dates', 'event_ids']);
                $shouldSendNotification = $validatedData['send_reminder'];

                // Determine which events to update based on event_ids or recurrence_id
                $eventsToUpdate = collect();

                if (isset($validatedData['event_ids']) && ! empty($validatedData['event_ids'])) {
                    // Use specific event IDs provided by the frontend
                    $eventsToUpdate = AuraCalendarEvent::whereIn('id', $validatedData['event_ids'])
                        ->where('user_id', $user->id)
                        ->with(['patient', 'user'])
                        ->get();
                } elseif ($event->recurrence_id) {
                    // This is part of a series - update all events with the same recurrence_id
                    $eventsToUpdate = AuraCalendarEvent::where('recurrence_id', $event->recurrence_id)
                        ->where('user_id', $user->id)
                        ->with(['patient', 'user'])
                        ->get();
                } else {
                    $eventsToUpdate = collect([$event->load('patient', 'user')]);
                }

                $originalEvents = $eventsToUpdate->map(function ($originalEvent) {
                    return [
                        'date'    => $originalEvent->date,
                        'time'    => $originalEvent->time,
                        'patient' => $originalEvent->patient,
                        'user'    => $originalEvent->user,
                    ];
                })->toArray();

                $eventsToUpdate->each(function ($oldEvent) {
                    $oldEvent->delete();
                });

                $isSeries        = count($datesToCreate) > 1;
                $newRecurrenceId = $isSeries ? (string) Str::uuid() : null;

                // Create new events for each date
                foreach ($datesToCreate as $date) {
                    $eventSpecificData = array_merge($baseEventData, [
                        'date'                 => $date,
                        'recurrence_id'        => $newRecurrenceId,
                        'status'               => 'pending',
                        'sync_google_calendar' => $shouldSyncGoogle,
                        'event_id'             => $event->event_id ?? null,
                    ]);

                    $newEvent = $user->calendarEvents()->create($eventSpecificData);
                    $newEvent->load('patient', 'user');
                    $updatedEvents[] = $newEvent;
                }

                // if ($shouldSendNotification && ! empty($updatedEvents)) {
                //      $this->handleNotifications($originalEvents, $updatedEvents, $baseEventData);
                // }

                if (empty($updatedEvents)) {
                    throw new \RuntimeException('No events were updated. Please check the data sent.');
                }

                // Prepare payload for response and synchronization job
                $firstEvent = $updatedEvents[0];
                $patient    = Patient::select('name', 'phone')->find($firstEvent->patient_id);

                $payload = [
                    'psi'     => $user->only('id', 'name', 'email', 'phone', 'google_calendar_access_token', 'google_calendar_refresh_token'),
                    'patient' => $patient,
                    'events'  => $updatedEvents,
                ];

                if (count($updatedEvents) > 1) {
                    $success_message = "Sessões atualizadas com sucesso para {$patient->name}!";
                } else {
                    $success_message = "Sessão atualizada com sucesso para {$patient->name}!";
                }
            });

            // Dispatch Google Calendar synchronization job AFTER transaction if applicable
            if ($shouldSyncGoogle && ! empty($updatedEvents)) {
                $user = Auth::user();

                foreach ($updatedEvents as $event) {
                    UpdateEventsOnGoogleCalendarJob::dispatch($event, $user->id);
                }

                $this->setLog(
                    channel: 'aura_calendar',
                    message: '✅ Eventos atualizados e enviados para sincronização.',
                    data: ['request' => $validatedData, 'events_count' => count($updatedEvents)],
                    type: 'info'
                );
            }

            // 4. RETURN SUCCESS RESPONSE
            return redirect()->back()->with('success', [
                'message' => $success_message,
                'events'  => $updatedEvents,
            ]);

        } catch (\Throwable $th) {
            $this->setLog(
                channel: 'aura_calendar',
                message: '❌ Erro ao atualizar eventos',
                data: ['request' => $request->validated()],
                error: $th,
            );

            // Return error response
            return redirect()->back()->withErrors('error', 'Ocorreu um erro ao atualizar os eventos...');
        }
    }

    private function handleNotifications(array $originalEvents, array $updatedEvents, array $baseEventData): void
    {
        if (empty($originalEvents) || empty($updatedEvents)) {
            $this->sendEventNotifications($updatedEvents);

            return;
        }

        $originalEvent = $originalEvents[0];
        $newEvent      = $updatedEvents[0];

        $oldDate = Carbon::parse($originalEvent['date'])->format('d/m/Y');
        $oldTime = Carbon::parse($originalEvent['time'])->format('H:i');
        $newDate = Carbon::parse($newEvent->date)->format('d/m/Y');
        $newTime = Carbon::parse($newEvent->time)->format('H:i');

        if ($oldDate !== $newDate || $oldTime !== $newTime) {
            SendRescheduleNotificationJob::dispatch(
                patientName: $originalEvent['patient']->name,
                patientPhone: $originalEvent['patient']->phone,
                userName: $originalEvent['user']->name,
                userPhone: $originalEvent['user']->phone,
                oldDate: $oldDate,
                oldTime: $oldTime,
                newDate: $newDate,
                newTime: $newTime,
                automaticReminder: $baseEventData['send_reminder'] ?? false
            );
        } else {
            $this->sendEventNotifications($updatedEvents);
        }
    }

    private function sendEventNotifications(array $events): void
    {
        try {
            if (empty($events)) {
                return;
            }

            $firstEvent = $events[0];

            $firstEvent->load([
                'patient:id,name,phone,email',
                'user.notifications' => function ($query) {
                    $query->where('type', ToolAppointmentEnum::KEY->value);
                },
            ]);

            $user         = $firstEvent->user;
            $notification = $user->notifications->first();

            if (! $notification || ! $notification->whatsapp) {
                return;
            }

            $message = NotificationService::AppointmentMessage(
                user_id: $user->id,
                patient_name: $firstEvent->patient->name,
                name: $user->name,
                date: $firstEvent->date,
                start_time: $firstEvent->time,
                meet_conference_link: $firstEvent->meet_url,
            );

            SendNotifyWhatsapp::dispatch(
                user_id: $user->id,
                appointment_id: $firstEvent->id,
                finance_id: null,
                phone: $firstEvent->patient->phone,
                message: $message,
                patient_id: $firstEvent->patient->id
            );

        } catch (\Throwable $exception) {
            \Log::channel('aura_calendar')->error('Erro ao enviar notificações de eventos', [
                'error'        => $exception->getMessage(),
                'events_count' => count($events),
            ]);
        }
    }
}
