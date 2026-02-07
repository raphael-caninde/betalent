<?php

namespace App\Jobs;

use App\Enums\Tools\AuraCalendar\CalendarEventReminderTimeEnum;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Services\Tools\Notification\NotificationService;
use App\Traits\CacheableTrait;
use Carbon\Carbon;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\{DB, Log};
use Illuminate\Support\Str;

class CheckAppointmentRemindersJob implements ShouldQueue
{
    use CacheableTrait;
    use Queueable;

    public $tries = 3;

    public $maxExceptions = 2;

    public $timeout = 300;

    protected string $jobId;

    public function __construct()
    {
        $this->jobId = Str::uuid()->toString();
    }

    public function handle(): void
    {
        try {
            DB::transaction(function () {
                $this->processReminders();
            });

        } catch (\Exception $e) {

            Log::error('Falha crítica no processamento de lembretes de consulta', [
                'job_id'        => $this->jobId,
                'timestamp'     => Carbon::now()->format('Y-m-d H:i:s'),
                'error_code'    => $e->getCode(),
                'error_message' => $e->getMessage(),
                'error_file'    => $e->getFile(),
                'error_line'    => $e->getLine(),
                'trace'         => $e->getTraceAsString(),
            ]);

            throw $e;
        }
    }

    protected function processReminders(): void
    {
        $now              = Carbon::now();
        $toleranceMinutes = config('app.appointment_reminder_tolerance', 5);

        $reminderTimeValues = array_map(fn ($case) => $case->value, CalendarEventReminderTimeEnum::cases());

        $query = AuraCalendarEvent::query()
            ->with([
                'user:id,name',
                'patient:id,name,phone',
            ])
            ->where('send_reminder', true)
            ->whereIn('send_reminder_at', $reminderTimeValues)
            ->whereNull('reminder_sent_at')
            ->where(function ($query) use ($now, $toleranceMinutes) {
                foreach (CalendarEventReminderTimeEnum::cases() as $reminderTime) {
                    $targetTime = $this->calculateReminderTime($now, $reminderTime);

                    $query->orWhere(function ($subQuery) use ($reminderTime, $targetTime, $toleranceMinutes) {
                        $subQuery->where('send_reminder_at', $reminderTime->value)
                            ->whereBetween(
                                DB::raw("CONCAT(date, ' ', time)"),
                                [
                                    $targetTime->copy()->subMinutes($toleranceMinutes)->format('Y-m-d H:i:s'),
                                    $targetTime->copy()->addMinutes($toleranceMinutes)->format('Y-m-d H:i:s'),
                                ]
                            );
                    });
                }
            })
            ->lockForUpdate();

        $processedCount = 0;
        $failedCount    = 0;

        $query->chunk(100, function ($reminders) use (&$processedCount, &$failedCount) {
            foreach ($reminders as $reminder) {
                try {
                    if ($this->shouldSendReminder($reminder)) {
                        $this->processReminderNotify($reminder);
                        $processedCount++;
                    }
                } catch (\Exception $e) {
                    $failedCount++;
                    $this->handleReminderError($reminder, $e);
                }
            }
        });
    }

    protected function shouldSendReminder(AuraCalendarEvent $event): bool
    {
        $now = Carbon::now();

        $dateOnly = $event->date instanceof Carbon
            ? $event->date->format('Y-m-d')
            : Carbon::parse($event->date)->format('Y-m-d');

        $eventDateTime = Carbon::createFromFormat('Y-m-d H:i:s', $dateOnly . ' ' . $event->time);

        $reminderTime = $event->send_reminder_at;

        $targetReminderTime = $this->calculateEventReminderTime($eventDateTime, $reminderTime);

        $toleranceMinutes = config('app.appointment_reminder_tolerance', 5);

        return $now->between(
            $targetReminderTime->copy()->subMinutes($toleranceMinutes),
            $targetReminderTime->copy()->addMinutes($toleranceMinutes)
        );
    }

    protected function calculateReminderTime(Carbon $now, CalendarEventReminderTimeEnum $reminderTime): Carbon
    {
        return match ($reminderTime) {
            CalendarEventReminderTimeEnum::BEFORE_36H   => $now->copy()->addHours(36),
            CalendarEventReminderTimeEnum::BEFORE_24H   => $now->copy()->addHours(24),
            CalendarEventReminderTimeEnum::BEFORE_12H   => $now->copy()->addHours(12),
            CalendarEventReminderTimeEnum::BEFORE_01H   => $now->copy()->addHour(),
            CalendarEventReminderTimeEnum::BEFORE_30MIN => $now->copy()->addMinutes(30),
        };
    }

    protected function calculateEventReminderTime(Carbon $eventDateTime, CalendarEventReminderTimeEnum $reminderTime): Carbon
    {
        return match ($reminderTime) {
            CalendarEventReminderTimeEnum::BEFORE_36H   => $eventDateTime->copy()->subHours(36),
            CalendarEventReminderTimeEnum::BEFORE_24H   => $eventDateTime->copy()->subHours(24),
            CalendarEventReminderTimeEnum::BEFORE_12H   => $eventDateTime->copy()->subHours(12),
            CalendarEventReminderTimeEnum::BEFORE_01H   => $eventDateTime->copy()->subHour(),
            CalendarEventReminderTimeEnum::BEFORE_30MIN => $eventDateTime->copy()->subMinutes(30),
        };
    }

    protected function processReminderNotify(AuraCalendarEvent $reminder): void
    {
        try {
            $message = NotificationService::AppointmentMessage(
                $reminder->user->id,
                $reminder->patient->name,
                $reminder->user->name,
                $reminder->date,
                $reminder->time,
                $reminder->meet_url
            );

            $this->dispatchNotification($reminder, $message);

            $reminder->update(['reminder_sent_at' => Carbon::now()]);

        } catch (\Exception $e) {
            Log::channel('appointment_reminders')->error('Falha no processamento do lembrete', [
                'job_id'        => $this->jobId,
                'timestamp'     => Carbon::now()->format('Y-m-d H:i:s'),
                'event_id'      => $reminder->id,
                'patient_id'    => $reminder->patient->id,
                'user_id'       => $reminder->user->id,
                'event_date'    => $reminder->date,
                'event_time'    => $reminder->time,
                'error_code'    => $e->getCode(),
                'error_message' => $e->getMessage(),
                'error_file'    => $e->getFile(),
                'error_line'    => $e->getLine(),
                'trace'         => $e->getTraceAsString(),
            ]);

            throw $e;
        }
    }

    protected function dispatchNotification(AuraCalendarEvent $reminder, string $message): void
    {
        SendNotifyWhatsapp::dispatch(
            $reminder->user->id,
            $reminder->id,
            null,
            $reminder->patient->phone,
            $message,
            $reminder->patient->id
        );
    }

    protected function handleReminderError(AuraCalendarEvent $reminder, \Exception $exception): void
    {
        Log::channel('appointment_reminders')->error('Falha no processamento do lembrete', [
            'job_id'        => $this->jobId,
            'event_id'      => $reminder->id,
            'patient_id'    => $reminder->patient->id,
            'user_id'       => $reminder->user->id,
            'event_date'    => $reminder->date,
            'event_time'    => $reminder->time,
            'error_code'    => $exception->getCode(),
            'error_message' => $exception->getMessage(),
            'error_file'    => $exception->getFile(),
            'error_line'    => $exception->getLine(),
            'trace'         => $exception->getTraceAsString(),
        ]);
    }

    public function backoff(): array
    {
        return [1, 5, 10];
    }

    public function failed(\Throwable $exception): void
    {
        Log::channel('appointment_reminders')->emergency('Falha no job de lembretes de consulta', [
            'job_id'        => $this->jobId,
            'error_code'    => $exception->getCode(),
            'error_message' => $exception->getMessage(),
            'error_file'    => $exception->getFile(),
            'error_line'    => $exception->getLine(),
            'trace'         => $exception->getTraceAsString(),
            'timestamp'     => Carbon::now()->toIso8601String(),
        ]);
    }
}
