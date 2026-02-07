<?php

use App\Enums\Tools\AuraCalendar\{CalendarEventDurationEnum, CalendarEventRecurrenceTypeEnum, CalendarEventReminderTimeEnum, CalendarEventStatusEnum, CalendarEventTypeEnum};
use App\Jobs\Tools\AuraCalendar\CreateEventsOnGoogleCalendarJob;
use App\Models\Patients\Patient;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\User;
use Illuminate\Support\Facades\Queue;

beforeEach(function () {
    $this->user    = User::factory()->admin()->create();
    $this->patient = Patient::factory()->state(['user_id' => $this->user->id])->create();
    $this->actingAs($this->user);
    Queue::fake();
});

describe('Single Event Management', function () {
    describe('Create Single Event', function () {
        it('creates a single event successfully', function () {
            $eventData = [
                'patient_id'           => $this->patient->id,
                'title'                => 'Consulta de Terapia',
                'description'          => 'Sessão de terapia cognitiva',
                'date'                 => '2024-12-01',
                'time'                 => '14:30',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => CalendarEventDurationEnum::MINUTES_50->value,
                'recurrence'           => CalendarEventRecurrenceTypeEnum::WEEKLY->value,
                'send_reminder'        => true,
                'send_reminder_at'     => CalendarEventReminderTimeEnum::BEFORE_24H->value,
                'status'               => CalendarEventStatusEnum::PENDING->value,
                'sync_google_calendar' => false,
            ];

            $response = $this->post(route('tool.calendar.events.store.single'), $eventData);

            $response->assertRedirect();
            $response->assertSessionHas('success');

            $this->assertDatabaseHas('aura_calendar_events', [
                'user_id'              => $this->user->id,
                'patient_id'           => $this->patient->id,
                'title'                => 'Consulta de Terapia',
                'time'                 => '14:30',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => 50,
                'send_reminder'        => 1,
                'sync_google_calendar' => 0,
            ]);
        });

        it('dispatches google calendar job when sync is enabled', function () {
            $eventData = [
                'patient_id'           => $this->patient->id,
                'title'                => 'Consulta de Terapia',
                'date'                 => '2024-12-01',
                'time'                 => '14:30',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => CalendarEventDurationEnum::MINUTES_50->value,
                'recurrence'           => CalendarEventRecurrenceTypeEnum::WEEKLY->value,
                'send_reminder'        => true,
                'send_reminder_at'     => CalendarEventReminderTimeEnum::BEFORE_24H->value,
                'status'               => CalendarEventStatusEnum::PENDING->value,
                'sync_google_calendar' => true,
            ];

            $response = $this->post(route('tool.calendar.events.store.single'), $eventData);

            $response->assertRedirect();
            Queue::assertPushed(CreateEventsOnGoogleCalendarJob::class);
        });

        it('does not dispatch google calendar job when sync is disabled', function () {
            $eventData = [
                'patient_id'           => $this->patient->id,
                'title'                => 'Consulta de Terapia',
                'date'                 => '2024-12-01',
                'time'                 => '14:30',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => CalendarEventDurationEnum::MINUTES_50->value,
                'recurrence'           => CalendarEventRecurrenceTypeEnum::WEEKLY->value,
                'send_reminder'        => true,
                'send_reminder_at'     => CalendarEventReminderTimeEnum::BEFORE_24H->value,
                'status'               => CalendarEventStatusEnum::PENDING->value,
                'sync_google_calendar' => false,
            ];

            $response = $this->post(route('tool.calendar.events.store.single'), $eventData);

            $response->assertRedirect();
            Queue::assertNotPushed(CreateEventsOnGoogleCalendarJob::class);
        });

        it('validates required fields', function () {
            $response = $this->post(route('tool.calendar.events.store.single'), []);

            $response->assertSessionHasErrors([
                'title',
                'date',
                'time',
                'type',
                'duration',
                'recurrence',
                'send_reminder',
                'sync_google_calendar',
            ]);
        });

        it('validates patient belongs to authenticated user', function () {
            $otherUser    = User::factory()->admin()->create();
            $otherPatient = Patient::factory()->state(['user_id' => $otherUser->id])->create();

            $eventData = [
                'patient_id'           => $otherPatient->id,
                'title'                => 'Consulta de Terapia',
                'date'                 => '2024-12-01',
                'time'                 => '14:30',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => CalendarEventDurationEnum::MINUTES_50->value,
                'recurrence'           => CalendarEventRecurrenceTypeEnum::WEEKLY->value,
                'send_reminder'        => true,
                'send_reminder_at'     => CalendarEventReminderTimeEnum::BEFORE_24H->value,
                'status'               => CalendarEventStatusEnum::PENDING->value,
                'sync_google_calendar' => false,
            ];

            $response = $this->post(route('tool.calendar.events.store.single'), $eventData);

            $response->assertSessionHasErrors(['patient_id']);
        });

        it('validates date format', function () {
            $eventData = [
                'patient_id' => $this->patient->id,
                'title'      => 'Consulta de Terapia',
                'date'       => 'invalid-date',
                'time'       => '14:30',
                'type'       => CalendarEventTypeEnum::ATENDIMENTO->value,
            ];

            $response = $this->post(route('tool.calendar.events.store.single'), $eventData);

            $response->assertSessionHasErrors(['date']);
        });

        it('validates time format', function () {
            $eventData = [
                'patient_id' => $this->patient->id,
                'title'      => 'Consulta de Terapia',
                'date'       => '2024-12-01',
                'time'       => 'invalid-time',
                'type'       => CalendarEventTypeEnum::ATENDIMENTO->value,
            ];

            $response = $this->post(route('tool.calendar.events.store.single'), $eventData);

            $response->assertSessionHasErrors(['time']);
        });

        it('validates event type enum', function () {
            $eventData = [
                'patient_id' => $this->patient->id,
                'title'      => 'Consulta de Terapia',
                'date'       => '2024-12-01',
                'time'       => '14:30',
                'type'       => 'invalid-type',
            ];

            $response = $this->post(route('tool.calendar.events.store.single'), $eventData);

            $response->assertSessionHasErrors(['type']);
        });
    });

    describe('Update Single Event', function () {
        it('updates event successfully', function () {
            $event = AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->state(['patient_id' => $this->patient->id])
                ->create();

            $updateData = [
                'patient_id'           => $this->patient->id,
                'title'                => 'Updated Title',
                'description'          => 'Updated description',
                'date'                 => '2024-12-02',
                'time'                 => '15:00',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => CalendarEventDurationEnum::MINUTES_50->value,
                'recurrence'           => CalendarEventRecurrenceTypeEnum::WEEKLY->value,
                'send_reminder'        => true,
                'send_reminder_at'     => CalendarEventReminderTimeEnum::BEFORE_24H->value,
                'status'               => CalendarEventStatusEnum::PENDING->value,
                'sync_google_calendar' => false,
            ];

            $response = $this->put(route('tool.calendar.events.update.single', $event), $updateData);

            $response->assertRedirect();

            $event->refresh();
            expect($event->title)->toBe('Updated Title');
            expect($event->description)->toBe('Updated description');
            expect($event->date->format('Y-m-d'))->toBe('2024-12-02');
            expect($event->time)->toBe('15:00');
            expect($event->duration)->toBe(50.0);
        });

        it('prevents updating other users events', function () {
            $otherUser  = User::factory()->admin()->create();
            $otherEvent = AuraCalendarEvent::factory()
                ->forUser($otherUser)
                ->create();

            $updateData = [
                'patient_id'           => $this->patient->id,
                'title'                => 'Hacked Title',
                'description'          => 'Hacked description',
                'date'                 => '2024-12-02',
                'time'                 => '15:00',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => CalendarEventDurationEnum::MINUTES_50->value,
                'recurrence'           => CalendarEventRecurrenceTypeEnum::WEEKLY->value,
                'send_reminder'        => true,
                'send_reminder_at'     => CalendarEventReminderTimeEnum::BEFORE_24H->value,
                'status'               => CalendarEventStatusEnum::PENDING->value,
                'sync_google_calendar' => false,
            ];

            $response = $this->put(route('tool.calendar.events.update.single', $otherEvent), $updateData);

            $response->assertForbidden();
        });

        it('validates update data', function () {
            $event = AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->create();

            $updateData = [
                'date' => 'invalid-date',
                'time' => 'invalid-time',
            ];

            $response = $this->put(route('tool.calendar.events.update.single', $event), $updateData);

            $response->assertSessionHasErrors(['date', 'time']);
        });
    });

    describe('Delete Single Event', function () {
        it('deletes event successfully', function () {
            $event = AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->create();

            $response = $this->delete(route('tool.calendar.events.destroy.single', $event));

            $response->assertRedirect();
            $response->assertSessionHas('success');

            $this->assertDatabaseMissing('aura_calendar_events', [
                'id' => $event->id,
            ]);
        });

        it('prevents deleting other users events', function () {
            $otherUser  = User::factory()->admin()->create();
            $otherEvent = AuraCalendarEvent::factory()
                ->forUser($otherUser)
                ->create();

            $response = $this->delete(route('tool.calendar.events.destroy.single', $otherEvent));

            $response->assertForbidden();

            $this->assertDatabaseHas('aura_calendar_events', [
                'id' => $otherEvent->id,
            ]);
        });

        it('returns 404 for non-existent event', function () {
            $response = $this->delete(route('tool.calendar.events.destroy.single', 999999));

            $response->assertNotFound();
        });
    });

    it('requires authentication for all single event operations', function () {
        auth()->logout();

        $event = AuraCalendarEvent::factory()->create();

        $createResponse = $this->post(route('tool.calendar.events.store.single'), []);
        $updateResponse = $this->put(route('tool.calendar.events.update.single', $event), []);
        $deleteResponse = $this->delete(route('tool.calendar.events.destroy.single', $event));

        $createResponse->assertRedirect(route('login'));
        $updateResponse->assertRedirect(route('login'));
        $deleteResponse->assertRedirect(route('login'));
    });
});
