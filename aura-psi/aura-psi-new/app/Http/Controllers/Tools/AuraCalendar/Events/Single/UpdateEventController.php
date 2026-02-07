<?php

namespace App\Http\Controllers\Tools\AuraCalendar\Events\Single;

use App\Enums\Tools\Appointments\ToolAppointmentEnum;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\AuraCalendar\Events\Single\UpdateSingleEventRequest;
use App\Jobs\{SendNotifyWhatsapp, SendRescheduleNotificationJob};
use App\Jobs\Tools\AuraCalendar\UpdateEventsOnGoogleCalendarJob;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Services\Tools\Notification\NotificationService;
use App\Traits\SetLogTrait;
use Carbon\Carbon;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Support\Facades\DB;

class UpdateEventController extends Controller
{
    use AuthorizesRequests;
    use SetLogTrait;

    /**
     * Handle the incoming request.
     */
    public function __invoke(UpdateSingleEventRequest $request, AuraCalendarEvent $event)
    {
        // Check if the event belongs to the authenticated user
        $this->authorize('update', $event);

        try {
            $validatedData          = $request->validated();
            $shouldSendNotification = $validatedData['send_reminder'] ?? false;

            $originalDate = $event->date;
            $originalTime = $event->time;
            $event->load(['patient', 'user']);

            $event->update($validatedData);

            // Google Calendar sync
            UpdateEventsOnGoogleCalendarJob::dispatch($event, auth()->id());

            // if ($shouldSendNotification) {
            //    DB::afterCommit(function () use ($event, $originalDate, $originalTime, $validatedData) {
            //        $this->handleEventNotification($event, $originalDate, $originalTime, $validatedData);
            //    });
            // }

            $this->setLog(
                channel: 'aura_calendar',
                message: '✅ Evento atualizado com sucesso',
                data: ['event' => $event->toArray()],
                type: 'info'
            );

            return redirect()->back()->with('success', 'Evento atualizado com sucesso!');

        } catch (\Throwable $th) {
            $this->setLog(
                channel: 'aura_calendar',
                message: '❌ Erro ao atualizar evento',
                data: ['request' => $request->validated()],
                error: $th,
            );

            return redirect()->back()->withErrors('error', 'Ocorreu um erro ao atualizar o evento...');
        }
    }

    private function handleEventNotification(AuraCalendarEvent $event, $originalDate, $originalTime, array $validatedData): void
    {
        try {
            $event->load([
                'patient:id,name,phone,email',
                'user.notifications' => function ($query) {
                    $query->where('type', ToolAppointmentEnum::KEY->value);
                },
            ]);

            $user         = $event->user;
            $notification = $user->notifications->first();

            if (! $notification || ! $notification->whatsapp) {
                return;
            }

            $oldDate = Carbon::parse($originalDate)->format('d/m/Y');
            $oldTime = Carbon::parse($originalTime)->format('H:i');
            $newDate = Carbon::parse($event->date)->format('d/m/Y');
            $newTime = Carbon::parse($event->time)->format('H:i');

            if ($oldDate !== $newDate || $oldTime !== $newTime) {
                SendRescheduleNotificationJob::dispatch(
                    patientName: $event->patient->name,
                    patientPhone: $event->patient->phone,
                    userName: $user->name,
                    userPhone: $user->phone,
                    oldDate: $oldDate,
                    oldTime: $oldTime,
                    newDate: $newDate,
                    newTime: $newTime,
                    automaticReminder: $validatedData['send_reminder'] ?? false
                );
            } else {
                $this->sendStandardEventNotification($event, $user, $notification);
            }

        } catch (\Throwable $th) {
            \Log::channel('aura_calendar')->error('Erro ao enviar notificação de evento', [
                'error'    => $th->getMessage(),
                'event_id' => $event->id,
            ]);
        }
    }

    private function sendStandardEventNotification(AuraCalendarEvent $event, $user, $notification): void
    {
        $message = NotificationService::AppointmentMessage(
            user_id: $user->id,
            patient_name: $event->patient->name,
            name: $user->name,
            date: $event->date,
            start_time: $event->time,
            meet_conference_link: $event->meet_url,
        );

        SendNotifyWhatsapp::dispatch(
            user_id: $user->id,
            appointment_id: $event->id,
            finance_id: null,
            phone: $event->patient->phone,
            message: $message,
            patient_id: $event->patient->id
        )->afterCommit();
    }
}
