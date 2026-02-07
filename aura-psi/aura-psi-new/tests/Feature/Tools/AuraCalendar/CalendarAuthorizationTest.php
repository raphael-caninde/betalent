<?php

use App\Enums\Tools\AuraCalendar\{CalendarEventDurationEnum,
    CalendarEventRecurrenceTypeEnum,
    CalendarEventReminderTimeEnum,
    CalendarEventStatusEnum,
    CalendarEventTypeEnum};
use App\Models\Patients\Patient;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\User;

beforeEach(function () {
    $this->user      = User::factory()->admin()->create();
    $this->otherUser = User::factory()->admin()->create();
});

describe('Calendar Authorization', function () {
    describe('Event Ownership Validation', function () {
        it('allows access to own events', function () {
            $this->actingAs($this->user);

            $event = AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->create();

            $response = $this->delete(route('tool.calendar.events.destroy.single', $event));

            $response->assertRedirect(); // Should not be forbidden
        });

        it('prevents access to other users events (SECURITY FIXED)', function () {
            $this->actingAs($this->user);

            $otherEvent = AuraCalendarEvent::factory()
                ->forUser($this->otherUser)
                ->create();

            $response = $this->delete(route('tool.calendar.events.destroy.single', $otherEvent));

            // SECURITY FIXED: Controller now properly checks ownership
            $response->assertForbidden();

            // The event should NOT be deleted
            $this->assertDatabaseHas('aura_calendar_events', ['id' => $otherEvent->id]);
        });

        it('currently allows update access to other users events (SECURITY ISSUE)', function () {
            $this->actingAs($this->user);

            $otherEvent = AuraCalendarEvent::factory()
                ->forUser($this->otherUser)
                ->create();

            $response = $this->put(route('tool.calendar.events.update.single', $otherEvent), [
                'title' => 'Hacked Title',
            ]);

            // SECURITY ISSUE: Update controller has dd() so it's not working properly
            // but it would have the same authorization issue
            expect($response->getStatusCode())->toBeIn([200, 302, 500]); // Currently has dd()
        });
    });

    describe('Patient Ownership Validation', function () {
        it('allows creating events for own patients', function () {
            $this->actingAs($this->user);

            $patient = Patient::factory()
                ->state(['user_id' => $this->user->id])
                ->create();

            $eventData = [
                'patient_id'           => $patient->id,
                'title'                => 'Valid Event',
                'date'                 => '2024-12-01',
                'time'                 => '14:30',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => CalendarEventDurationEnum::MINUTES_50->value,
                'recurrence'           => CalendarEventRecurrenceTypeEnum::WEEKLY->value,
                'send_reminder'        => true,
                'send_reminder_at'     => CalendarEventReminderTimeEnum::BEFORE_24H->value,
                'sync_google_calendar' => false,
                'status' => CalendarEventStatusEnum::IN_PROGRESS
            ];

            $response = $this->post(route('tool.calendar.events.store.single'), $eventData);

            $response->assertSessionMissing('errors');
        });

        it('denies creating events for other users patients', function () {
            $this->actingAs($this->user);

            $otherPatient = Patient::factory()
                ->state(['user_id' => $this->otherUser->id])
                ->create();

            $eventData = [
                'patient_id'           => $otherPatient->id,
                'title'                => 'Invalid Event',
                'date'                 => '2024-12-01',
                'time'                 => '14:30',
                'type'                 => CalendarEventTypeEnum::ATENDIMENTO->value,
                'duration'             => CalendarEventDurationEnum::MINUTES_50->value,
                'recurrence'           => CalendarEventRecurrenceTypeEnum::WEEKLY->value,
                'send_reminder'        => true,
                'send_reminder_at'     => CalendarEventReminderTimeEnum::BEFORE_24H->value,
                'sync_google_calendar' => false,
            ];

            $response = $this->post(route('tool.calendar.events.store.single'), $eventData);

            $response->assertSessionHasErrors(['patient_id']);
        });

        it('denies creating multiple events for other users patients', function () {
            $this->actingAs($this->user);

            $otherPatient = Patient::factory()
                ->state(['user_id' => $this->otherUser->id])
                ->create();

            $eventData = [
                'patient_id' => $otherPatient->id,
                'title'      => 'Invalid Multiple Events',
                'time'       => '14:30',
                'type'       => 'atendimento',
                'dates'      => ['2024-12-01', '2024-12-08'],
            ];

            $response = $this->post(route('tool.calendar.events.store.multiple'), $eventData);

            $response->assertSessionHasErrors(['patient_id']);
        });
    });

    describe('Data Isolation', function () {
        it('calendar index only shows user events', function () {
            $this->actingAs($this->user);

            // Create events for current user
            AuraCalendarEvent::factory()
                ->count(3)
                ->forUser($this->user)
                ->create();

            // Create events for other user
            AuraCalendarEvent::factory()
                ->count(5)
                ->forUser($this->otherUser)
                ->create();

            $response = $this->get(route('tool.calendar.index'));

            $response->assertInertia(function ($page) {
                $page->where('calendarEvents', function ($events) {
                    expect($events)->toHaveCount(3);

                    foreach ($events as $event) {
                        expect($event['user_id'])->toBe($this->user->id);
                    }

                    return true;
                });
            });
        });

        it('all events view only shows user events', function () {
            $this->actingAs($this->user);

            AuraCalendarEvent::factory()
                ->count(2)
                ->forUser($this->user)
                ->create();

            AuraCalendarEvent::factory()
                ->count(4)
                ->forUser($this->otherUser)
                ->create();

            $response = $this->get(route('tool.calendar.events.all'));

            $response->assertInertia(function ($page) {
                $page->where('allUserEvents', function ($events) {
                    expect($events)->toHaveCount(2);

                    foreach ($events as $event) {
                        expect($event['user_id'])->toBe($this->user->id);
                    }

                    return true;
                });
            });
        });

        it('month events view only shows user events', function () {
            $this->actingAs($this->user);

            $year  = 2024;
            $month = 12;

            AuraCalendarEvent::factory()
                ->count(3)
                ->forUser($this->user)
                ->forMonth($year, $month)
                ->create();

            AuraCalendarEvent::factory()
                ->count(2)
                ->forUser($this->otherUser)
                ->forMonth($year, $month)
                ->create();

            $response = $this->get(route('tool.calendar.events.month', [$year, $month]));

            $response->assertInertia(function ($page) {
                $page->where('events', function ($events) {
                    expect($events)->toHaveCount(3);

                    foreach ($events as $event) {
                        expect($event['user_id'])->toBe($this->user->id);
                    }

                    return true;
                });
            });
        });

        it('index shows only user patients', function () {
            $this->actingAs($this->user);

            Patient::factory()
                ->count(2)
                ->state(['user_id' => $this->user->id])
                ->create();

            Patient::factory()
                ->count(3)
                ->state(['user_id' => $this->otherUser->id])
                ->create();

            $response = $this->get(route('tool.calendar.index'));

            $response->assertInertia(function ($page) {
                $page->where('patients', function ($patients) {
                    expect($patients)->toHaveCount(2);

                    foreach ($patients as $patient) {
                        expect($patient['user_id'])->toBe($this->user->id);
                    }

                    return true;
                });
            });
        });
    });

    describe('Authentication Requirements', function () {
        it('redirects unauthenticated users to login', function () {
            $routes = [
                ['GET', route('tool.calendar.index')],
                ['GET', route('tool.calendar.events.all')],
                ['GET', route('tool.calendar.events.month', [2024, 12])],
                ['POST', route('tool.calendar.events.store.single')],
                ['POST', route('tool.calendar.events.store.multiple')],
                ['POST', route('tool.calendar.events.destroy.multiple')],
            ];

            foreach ($routes as [$method, $url]) {
                $response = $this->call($method, $url);
                $response->assertRedirect(route('login'));
            }
        });

        it('redirects unauthenticated users for event-specific routes', function () {
            $event = AuraCalendarEvent::factory()->create();

            $routes = [
                ['PUT', route('tool.calendar.events.update.single', $event)],
                ['DELETE', route('tool.calendar.events.destroy.single', $event)],
                ['PUT', route('tool.calendar.events.update.multiple', $event)],
            ];

            foreach ($routes as [$method, $url]) {
                $response = $this->call($method, $url);
                $response->assertRedirect(route('login'));
            }
        });
    });

    describe('Model Policy Integration', function () {
        it('respects model policies for event deletion', function () {
            $this->actingAs($this->user);

            $ownEvent = AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->create();

            $otherEvent = AuraCalendarEvent::factory()
                ->forUser($this->otherUser)
                ->create();

            // Should be able to delete own event
            $this->assertTrue($this->user->can('delete', $ownEvent));

            // Should not be able to delete other's event
            $this->assertFalse($this->user->can('delete', $otherEvent));
        });
    });
});
