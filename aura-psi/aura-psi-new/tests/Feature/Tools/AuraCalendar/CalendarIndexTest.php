<?php

use App\Models\Patients\Patient;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\User;

beforeEach(function () {
    $this->user = User::factory()->admin()->create();
    $this->actingAs($this->user);
});

describe('Calendar Index', function () {
    it('displays calendar index page', function () {
        $response = $this->get(route('tool.calendar.index'));

        $response->assertSuccessful();
        $response->assertInertia(function ($page) {
            $page->component('Tools/Calendar/Index')
                ->has('calendarEvents')
                ->has('patients');
        });
    });

    it('loads calendar events for authenticated user only', function () {
        // Create events for current user
        $userEvents = AuraCalendarEvent::factory()
            ->count(3)
            ->forUser($this->user)
            ->create();

        // Create events for another user
        $otherUser = User::factory()->create();
        AuraCalendarEvent::factory()
            ->count(2)
            ->forUser($otherUser)
            ->create();

        $response = $this->get(route('tool.calendar.index'));

        $response->assertSuccessful();
        $response->assertInertia(function ($page) use ($userEvents) {
            $page->where('calendarEvents', function ($events) use ($userEvents) {
                expect($events)->toHaveCount(3);
                expect(collect($events)->pluck('id')->sort()->values())
                    ->toEqual($userEvents->pluck('id')->sort()->values());

                return true;
            });
        });
    });

    it('loads patients for authenticated user only', function () {
        // Create patients for current user
        $userPatients = Patient::factory()
            ->count(2)
            ->state(['user_id' => $this->user->id])
            ->create();

        // Create patient for another user
        $otherUser = User::factory()->create();
        Patient::factory()
            ->state(['user_id' => $otherUser->id])
            ->create();

        $response = $this->get(route('tool.calendar.index'));

        $response->assertSuccessful();
        $response->assertInertia(function ($page) use ($userPatients) {
            $page->where('patients', function ($patients) use ($userPatients) {
                expect($patients)->toHaveCount(2);
                expect(collect($patients)->pluck('id')->sort()->values())
                    ->toEqual($userPatients->pluck('id')->sort()->values());

                return true;
            });
        });
    });

    it('requires authentication', function () {
        auth()->logout();

        $response = $this->get(route('tool.calendar.index'));

        $response->assertRedirect(route('login'));
    });

    it('displays empty calendar when no events exist', function () {
        $response = $this->get(route('tool.calendar.index'));

        $response->assertSuccessful();
        $response->assertInertia(function ($page) {
            $page->component('Tools/Calendar/Index')
                ->where('calendarEvents', []);
        });
    });

    it('displays events with correct data structure', function () {
        $patient = Patient::factory()->state(['user_id' => $this->user->id])->create();
        $event   = AuraCalendarEvent::factory()
            ->state([
                'user_id'    => $this->user->id,
                'patient_id' => $patient->id,
                'title'      => 'Test Event',
                'date'       => '2024-12-01',
                'time'       => '10:00',
            ])
            ->create();

        $response = $this->get(route('tool.calendar.index'));

        $response->assertSuccessful();
        $response->assertInertia(function ($page) use ($event) {
            $page->where('calendarEvents.0', function ($eventData) use ($event) {
                expect($eventData['id'])->toBe($event->id);
                expect($eventData['title'])->toBe($event->title);
                expect($eventData['date'])->toContain('2024-12-01');
                expect($eventData['time'])->toBe($event->time);

                return true;
            });
        });
    });
});
