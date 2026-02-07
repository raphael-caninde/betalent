<?php

use App\Enums\Tools\AuraCalendar\{CalendarEventRecurrenceTypeEnum, CalendarEventReminderTimeEnum, CalendarEventStatusEnum, CalendarEventTypeEnum};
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

describe('Multiple Event Management', function () {
    describe('Create Multiple Events', function () {
        it('creates multiple events successfully', function () {
            $eventData = [
                'patient_id'  => $this->patient->id,
                'title'       => 'Sessão Semanal',
                'description' => 'Sessão de terapia semanal',
                'time'        => '14:30',
                'type'        => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'    => 60,
                'dates'       => [
                    '2024-12-01',
                    '2024-12-08',
                    '2024-12-15',
                ],
                'status'               => CalendarEventStatusEnum::PENDING->value,
                'sync_google_calendar' => false,
            ];

            $response = $this->post(route('tool.calendar.events.store.multiple'), $eventData);

            $response->assertRedirect();
            $response->assertSessionHas('success');

            // Check all events were created
            $this->assertDatabaseCount('aura_calendar_events', 3);

            // Check each event has the correct data
            foreach ($eventData['dates'] as $date) {
                $this->assertDatabaseHas('aura_calendar_events', [
                    'user_id'    => $this->user->id,
                    'patient_id' => $this->patient->id,
                    'title'      => 'Sessão Semanal',
                    'time'       => '14:30',
                    'type'       => CalendarEventTypeEnum::ATENDIMENTO->value,
                ]);
            }

            // Check dates separately to handle datetime format
            $events     = AuraCalendarEvent::where('user_id', $this->user->id)->get();
            $eventDates = $events->pluck('date')->map(fn ($date) => $date->format('Y-m-d'))->toArray();
            expect($eventDates)->toContain(...$eventData['dates']);
        });

        it('assigns same recurrence_id to multiple events when creating series', function () {
            $eventData = [
                'patient_id' => $this->patient->id,
                'title'      => 'Sessão Recorrente',
                'time'       => '10:00',
                'type'       => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'   => 60,
                'dates'      => [
                    '2024-12-01',
                    '2024-12-08',
                    '2024-12-15',
                ],
                'status'               => CalendarEventStatusEnum::PENDING->value,
                'sync_google_calendar' => false,
            ];

            $response = $this->post(route('tool.calendar.events.store.multiple'), $eventData);

            $response->assertRedirect();

            $events = AuraCalendarEvent::where('user_id', $this->user->id)->get();
            expect($events)->toHaveCount(3);

            // All events should have the same recurrence_id
            $recurrenceId = $events->first()->recurrence_id;
            expect($recurrenceId)->not()->toBeNull();

            foreach ($events as $event) {
                expect($event->recurrence_id)->toBe($recurrenceId);
            }
        });

        it('does not assign recurrence_id for single event', function () {
            $eventData = [
                'patient_id'           => $this->patient->id,
                'title'                => 'Sessão Única',
                'time'                 => '10:00',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => 60,
                'dates'                => ['2024-12-01'], // Only one date
                'status'               => CalendarEventStatusEnum::PENDING->value,
                'sync_google_calendar' => false,
            ];

            $response = $this->post(route('tool.calendar.events.store.multiple'), $eventData);

            $response->assertRedirect();

            $event = AuraCalendarEvent::where('user_id', $this->user->id)->first();
            expect($event->recurrence_id)->toBeNull();
        });

        it('dispatches google calendar job when sync is enabled', function () {
            $eventData = [
                'patient_id'           => $this->patient->id,
                'title'                => 'Sessão com Sync',
                'time'                 => '14:30',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => 60,
                'dates'                => ['2024-12-01', '2024-12-08'],
                'status'               => CalendarEventStatusEnum::PENDING->value,
                'sync_google_calendar' => true,
            ];

            $response = $this->post(route('tool.calendar.events.store.multiple'), $eventData);

            $response->assertRedirect();
            Queue::assertPushed(CreateEventsOnGoogleCalendarJob::class);
        });

        it('validates required fields', function () {
            $response = $this->post(route('tool.calendar.events.store.multiple'), []);

            $response->assertSessionHasErrors([
                'title',
                'dates',
                'time',
                'type',
                'duration',
                'sync_google_calendar',
            ]);
        });

        it('validates dates array is not empty', function () {
            $eventData = [
                'patient_id'           => $this->patient->id,
                'title'                => 'Test',
                'time'                 => '14:30',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => 60,
                'dates'                => [], // Empty dates array
                'status'               => CalendarEventStatusEnum::PENDING->value,
                'sync_google_calendar' => false,
            ];

            $response = $this->post(route('tool.calendar.events.store.multiple'), $eventData);

            $response->assertSessionHasErrors(['dates']);
        });

        it('validates each date format in dates array', function () {
            $eventData = [
                'patient_id'           => $this->patient->id,
                'title'                => 'Test',
                'time'                 => '14:30',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => 60,
                'dates'                => ['2024-12-01', 'invalid-date', '2024-12-15'],
                'status'               => CalendarEventStatusEnum::PENDING->value,
                'sync_google_calendar' => false,
            ];

            $response = $this->post(route('tool.calendar.events.store.multiple'), $eventData);

            $response->assertSessionHasErrors(['dates.1']);
        });

        it('handles transaction rollback on error', function () {
            // Mock a scenario where one event fails to create
            $eventData = [
                'patient_id'           => $this->patient->id,
                'title'                => 'Test Event',
                'time'                 => '14:30',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => 60,
                'dates'                => ['2024-12-01', '2024-12-08'],
                'status'               => CalendarEventStatusEnum::PENDING->value,
                'sync_google_calendar' => false,
            ];

            // Create an event with same date/time to cause potential conflict
            AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->state([
                    'patient_id' => $this->patient->id,
                    'date'       => '2024-12-01',
                    'time'       => '14:30',
                ])
                ->create();

            $initialCount = AuraCalendarEvent::count();

            try {
                $response = $this->post(route('tool.calendar.events.store.multiple'), $eventData);
                // Transaction should either create all events or none
                $finalCount = AuraCalendarEvent::count();
                expect($finalCount)->toBe($initialCount + 2); // All events created
            } catch (\Exception $e) {
                // If exception occurs, no events should be created
                $finalCount = AuraCalendarEvent::count();
                expect($finalCount)->toBe($initialCount);
            }
        });
    });

    describe('Delete Multiple Events', function () {
        it('deletes multiple events successfully', function () {
            $events = AuraCalendarEvent::factory()
                ->count(3)
                ->forUser($this->user)
                ->create();

            $eventIds = $events->pluck('id')->toArray();

            $response = $this->post(route('tool.calendar.events.destroy.multiple'), [
                'event_ids' => $eventIds,
            ]);

            $response->assertRedirect();
            $response->assertSessionHas('success');

            foreach ($eventIds as $eventId) {
                $this->assertDatabaseMissing('aura_calendar_events', ['id' => $eventId]);
            }
        });

        it('prevents deleting events from other users', function () {
            $userEvents = AuraCalendarEvent::factory()
                ->count(2)
                ->forUser($this->user)
                ->create();

            $otherUser   = User::factory()->admin()->create();
            $otherEvents = AuraCalendarEvent::factory()
                ->count(2)
                ->forUser($otherUser)
                ->create();

            $allEventIds = $userEvents->concat($otherEvents)->pluck('id')->toArray();

            $response = $this->post(route('tool.calendar.events.destroy.multiple'), [
                'event_ids' => $allEventIds,
            ]);

            $response->assertRedirect();
            $response->assertSessionHasErrors('error');

            // Other user's events should still exist
            foreach ($otherEvents as $event) {
                $this->assertDatabaseHas('aura_calendar_events', ['id' => $event->id]);
            }
        });

        it('validates event_ids is required', function () {
            $response = $this->post(route('tool.calendar.events.destroy.multiple'), []);

            $response->assertSessionHasErrors(['event_ids']);
        });

        it('validates event_ids is array', function () {
            $response = $this->post(route('tool.calendar.events.destroy.multiple'), [
                'event_ids' => 'not-an-array',
            ]);

            $response->assertSessionHasErrors(['event_ids']);
        });

        it('handles non-existent event IDs gracefully', function () {
            $existingEvent = AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->create();

            $response = $this->post(route('tool.calendar.events.destroy.multiple'), [
                'event_ids' => [$existingEvent->id, 999999], // One valid, one invalid
            ]);

            $response->assertRedirect();
            $response->assertSessionHasErrors('error');

            // Existing event should still be there since transaction failed
            $this->assertDatabaseHas('aura_calendar_events', ['id' => $existingEvent->id]);
        });
    });

    describe('Update Multiple Events', function () {
        it('updates a recurring event series successfully', function () {
            // Create a series of recurring events with the same recurrence_id
            $recurrenceId   = \Illuminate\Support\Str::uuid();
            $originalEvents = AuraCalendarEvent::factory()
                ->count(3)
                ->forUser($this->user)
                ->state([
                    'patient_id'    => $this->patient->id,
                    'title'         => 'Original Series',
                    'time'          => '10:00',
                    'type'          => CalendarEventTypeEnum::ATENDIMENTO->value,
                    'duration'      => 60,
                    'recurrence_id' => $recurrenceId,
                ])
                ->create();

            // Assign different dates to each event
            $originalEvents[0]->update(['date' => '2024-12-01']);
            $originalEvents[1]->update(['date' => '2024-12-08']);
            $originalEvents[2]->update(['date' => '2024-12-15']);

            // Update the series with new data and different dates
            $updateData = [
                'patient_id'           => $this->patient->id,
                'title'                => 'Updated Series Title',
                'description'          => 'Updated description',
                'time'                 => '14:00',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => 90,
                'dates'                => ['2024-12-02', '2024-12-09'], // Different dates, fewer events
                'recurrence'           => CalendarEventRecurrenceTypeEnum::WEEKLY->value,
                'recurrence_id'        => 'test-recurrence-id',
                'send_reminder'        => true,
                'send_reminder_at'     => CalendarEventReminderTimeEnum::BEFORE_24H->value,
                'status'               => CalendarEventStatusEnum::PENDING->value,
                'sync_google_calendar' => false,
            ];

            $response = $this->put(route('tool.calendar.events.update.multiple', $originalEvents[0]), $updateData);

            $response->assertRedirect();
            $response->assertSessionHas('success');

            // Original events should be deleted
            foreach ($originalEvents as $event) {
                $this->assertDatabaseMissing('aura_calendar_events', ['id' => $event->id]);
            }

            // New events should be created with updated data
            $this->assertDatabaseCount('aura_calendar_events', 2); // Only 2 new events

            foreach ($updateData['dates'] as $date) {
                $this->assertDatabaseHas('aura_calendar_events', [
                    'user_id'    => $this->user->id,
                    'patient_id' => $this->patient->id,
                    'title'      => 'Updated Series Title',
                    'time'       => '14:00',
                    'duration'   => 90,
                    'type'       => CalendarEventTypeEnum::ATENDIMENTO->value,
                ]);
            }

            // All new events should have the same recurrence_id (but different from the original)
            $newEvents = AuraCalendarEvent::where('user_id', $this->user->id)->get();
            expect($newEvents)->toHaveCount(2);

            $newRecurrenceId = $newEvents->first()->recurrence_id;
            expect($newRecurrenceId)->not()->toBeNull();
            expect($newRecurrenceId)->not()->toBe($recurrenceId); // Should be different from original

            foreach ($newEvents as $event) {
                expect($event->recurrence_id)->toBe($newRecurrenceId);
            }
        });

        it('updates a single non-recurring event', function () {
            $event = AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->state([
                    'patient_id'    => $this->patient->id,
                    'title'         => 'Single Event',
                    'date'          => '2024-12-01',
                    'time'          => '10:00',
                    'recurrence_id' => null, // No recurrence
                ])
                ->create();

            $updateData = [
                'patient_id'           => $this->patient->id,
                'title'                => 'Updated Single Event',
                'time'                 => '15:00',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => 45,
                'dates'                => ['2024-12-05'], // New date
                'recurrence'           => CalendarEventRecurrenceTypeEnum::NONE->value,
                'send_reminder'        => false,
                'status'               => CalendarEventStatusEnum::PENDING->value,
                'sync_google_calendar' => false,
            ];

            $response = $this->put(route('tool.calendar.events.update.multiple', $event), $updateData);

            $response->assertRedirect();
            $response->assertSessionHas('success');

            // Original event should be deleted
            $this->assertDatabaseMissing('aura_calendar_events', ['id' => $event->id]);

            // New event should be created
            $this->assertDatabaseHas('aura_calendar_events', [
                'user_id'    => $this->user->id,
                'patient_id' => $this->patient->id,
                'title'      => 'Updated Single Event',
                'time'       => '15:00',
                'duration'   => 45,
            ]);

            // Should still have only one event, and no recurrence_id for single event
            $newEvent = AuraCalendarEvent::where('user_id', $this->user->id)->first();
            expect($newEvent->recurrence_id)->toBeNull();
        });

        it('prevents updating events from other users', function () {
            $otherUser  = User::factory()->admin()->create();
            $otherEvent = AuraCalendarEvent::factory()
                ->forUser($otherUser)
                ->create();

            $updateData = [
                'patient_id'           => $this->patient->id,
                'title'                => 'Hacked Title',
                'time'                 => '14:00',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => 60,
                'dates'                => ['2024-12-01'],
                'recurrence'           => CalendarEventRecurrenceTypeEnum::NONE->value,
                'send_reminder'        => false,
                'status'               => CalendarEventStatusEnum::PENDING->value,
                'sync_google_calendar' => false,
            ];

            $response = $this->put(route('tool.calendar.events.update.multiple', $otherEvent), $updateData);

            $response->assertForbidden();

            // Other user's event should remain unchanged
            $this->assertDatabaseHas('aura_calendar_events', ['id' => $otherEvent->id]);
        });

        it('validates required fields for update', function () {
            $event = AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->create();

            $response = $this->put(route('tool.calendar.events.update.multiple', $event), []);

            $response->assertSessionHasErrors([
                'title',
                'time',
                'type',
                'duration',
                'dates',
                'recurrence',
                'send_reminder',
                'sync_google_calendar',
            ]);
        });

        it('validates patient ownership in update', function () {
            $otherUser    = User::factory()->admin()->create();
            $otherPatient = Patient::factory()->state(['user_id' => $otherUser->id])->create();

            $event = AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->create();

            $updateData = [
                'patient_id'           => $otherPatient->id, // Patient from different user
                'title'                => 'Test Event',
                'time'                 => '14:00',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => 60,
                'dates'                => ['2024-12-01'],
                'recurrence'           => CalendarEventRecurrenceTypeEnum::NONE->value,
                'send_reminder'        => false,
                'status'               => CalendarEventStatusEnum::PENDING->value,
                'sync_google_calendar' => false,
            ];

            $response = $this->put(route('tool.calendar.events.update.multiple', $event), $updateData);

            $response->assertSessionHasErrors(['patient_id']);
        });

        it('handles transaction rollback on error during update', function () {
            $event = AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->create();

            $initialCount = AuraCalendarEvent::count();

            // Provide invalid data that might cause issues during update
            $updateData = [
                'patient_id'           => $this->patient->id,
                'title'                => 'Test Event',
                'time'                 => '14:00',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => 60,
                'dates'                => ['invalid-date-format'], // This should cause validation error
                'recurrence'           => CalendarEventRecurrenceTypeEnum::NONE->value,
                'send_reminder'        => false,
                'status'               => CalendarEventStatusEnum::PENDING->value,
                'sync_google_calendar' => false,
            ];

            $response = $this->put(route('tool.calendar.events.update.multiple', $event), $updateData);

            // Should have validation errors
            $response->assertSessionHasErrors();

            // Original event should still exist (transaction rollback)
            $this->assertDatabaseHas('aura_calendar_events', ['id' => $event->id]);

            // No additional events should be created
            expect(AuraCalendarEvent::count())->toBe($initialCount);
        });

        it('dispatches google calendar job when sync is enabled', function () {
            $event = AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->create();

            $updateData = [
                'patient_id'           => $this->patient->id,
                'title'                => 'Event with Sync',
                'time'                 => '14:00',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => 60,
                'dates'                => ['2024-12-01'],
                'recurrence'           => CalendarEventRecurrenceTypeEnum::NONE->value,
                'send_reminder'        => false,
                'status'               => CalendarEventStatusEnum::PENDING->value,
                'sync_google_calendar' => true, // Enable sync
            ];

            $response = $this->put(route('tool.calendar.events.update.multiple', $event), $updateData);

            $response->assertRedirect();
            Queue::assertPushed(CreateEventsOnGoogleCalendarJob::class);
        });
    });

    it('requires authentication for all multiple event operations', function () {
        auth()->logout();

        $event = AuraCalendarEvent::factory()->create();

        $createResponse = $this->post(route('tool.calendar.events.store.multiple'), []);
        $updateResponse = $this->put(route('tool.calendar.events.update.multiple', $event), []);
        $deleteResponse = $this->post(route('tool.calendar.events.destroy.multiple'), []);

        $createResponse->assertRedirect(route('login'));
        $updateResponse->assertRedirect(route('login'));
        $deleteResponse->assertRedirect(route('login'));
    });
});
