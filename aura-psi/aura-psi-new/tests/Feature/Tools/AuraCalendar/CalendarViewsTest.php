<?php

use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\User;

beforeEach(function () {
    $this->user = User::factory()->admin()->create();
    $this->actingAs($this->user);
});

describe('Calendar Views', function () {
    describe('All Events View', function () {
        it('displays all events page', function () {
            $response = $this->get(route('tool.calendar.events.all'));

            $response->assertSuccessful();
            $response->assertInertia(function ($page) {
                $page->component('Tools/Calendar/UserEvents/SeeAllEvents')
                    ->has('allUserEvents');
            });
        });

        it('shows only authenticated user events', function () {
            // Create events for current user
            $userEvents = AuraCalendarEvent::factory()
                ->count(5)
                ->forUser($this->user)
                ->create();

            // Create events for another user
            $otherUser = User::factory()->create();
            AuraCalendarEvent::factory()
                ->count(3)
                ->forUser($otherUser)
                ->create();

            $response = $this->get(route('tool.calendar.events.all'));

            $response->assertSuccessful();
            $response->assertInertia(function ($page) use ($userEvents) {
                $page->where('allUserEvents', function ($events) use ($userEvents) {
                    expect($events)->toHaveCount(5);
                    expect(collect($events)->pluck('id')->sort()->values())
                        ->toEqual($userEvents->pluck('id')->sort()->values());

                    return true;
                });
            });
        });

        it('displays events in correct format', function () {
            $event = AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->state([
                    'title' => 'Test Session',
                    'date'  => '2024-12-01',
                    'time'  => '14:30',
                ])
                ->create();

            $response = $this->get(route('tool.calendar.events.all'));

            $response->assertSuccessful();
            $response->assertInertia(function ($page) use ($event) {
                $page->where('allUserEvents.0', function ($eventData) use ($event) {
                    expect($eventData['id'])->toBe($event->id)
                        ->and($eventData['title'])->toBe('Test Session')
                        ->and($eventData['date'])->toBe('2024-12-01')
                        ->and($eventData['time'])->toBe('14:30');

                    return true;
                });
            });
        });
    });

    describe('Month Events View', function () {
        it('displays month events page', function () {
            $year  = 2024;
            $month = 12;

            $response = $this->get(route('tool.calendar.events.month', [$year, $month]));

            $response->assertSuccessful();
            $response->assertInertia(function ($page) use ($year, $month) {
                $page->component('Tools/Calendar/UserEvents/SeeMonthEvents')
                    ->has('events')
                    ->where('year', $year)
                    ->where('month', $month);
            });
        });

        it('shows only events from specified month', function () {
            $year  = 2024;
            $month = 12;

            // Create events for the specified month
            $monthEvents = AuraCalendarEvent::factory()
                ->count(3)
                ->forUser($this->user)
                ->forMonth($year, $month)
                ->create();

            // Create events for different month
            AuraCalendarEvent::factory()
                ->count(2)
                ->forUser($this->user)
                ->forMonth($year, $month + 1)
                ->create();

            $response = $this->get(route('tool.calendar.events.month', [$year, $month]));

            $response->assertSuccessful();
            $response->assertInertia(function ($page) use ($monthEvents) {
                $page->where('events', function ($events) use ($monthEvents) {
                    expect($events)->toHaveCount(3);
                    expect(collect($events)->pluck('id')->sort()->values())
                        ->toEqual($monthEvents->pluck('id')->sort()->values());

                    return true;
                });
            });
        });

        it('shows only authenticated user events for the month', function () {
            $year  = 2024;
            $month = 12;

            // Create events for current user in specified month
            $userEvents = AuraCalendarEvent::factory()
                ->count(2)
                ->forUser($this->user)
                ->forMonth($year, $month)
                ->create();

            // Create events for another user in same month
            $otherUser = User::factory()->create();
            AuraCalendarEvent::factory()
                ->count(3)
                ->forUser($otherUser)
                ->forMonth($year, $month)
                ->create();

            $response = $this->get(route('tool.calendar.events.month', [$year, $month]));

            $response->assertSuccessful();
            $response->assertInertia(function ($page) use ($userEvents) {
                $page->where('events', function ($events) use ($userEvents) {
                    expect($events)->toHaveCount(2);
                    expect(collect($events)->pluck('id')->sort()->values())
                        ->toEqual($userEvents->pluck('id')->sort()->values());

                    return true;
                });
            });
        });

        it('handles invalid month gracefully', function () {
            $response = $this->get(route('tool.calendar.events.month', [2024, 13]));

            // Should still return a response (Laravel will handle the invalid date)
            $response->assertSuccessful();
        });

        it('handles invalid year gracefully', function () {
            $response = $this->get(route('tool.calendar.events.month', [1800, 1]));

            $response->assertSuccessful();
        });
    });

    it('requires authentication for all views', function () {
        auth()->logout();

        $allEventsResponse   = $this->get(route('tool.calendar.events.all'));
        $monthEventsResponse = $this->get(route('tool.calendar.events.month', [2024, 12]));

        $allEventsResponse->assertRedirect(route('login'));
        $monthEventsResponse->assertRedirect(route('login'));
    });
});
