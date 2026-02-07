<?php

use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\User;
use App\Services\Tools\AuraCalendar\Events\CalendarEventService;
use Illuminate\Support\Facades\Auth;

beforeEach(function () {
    $this->user = User::factory()->create();
    Auth::login($this->user);
    $this->service = new CalendarEventService();
});

describe('CalendarEventService', function () {
    describe('allEvents', function () {
        it('returns all events for authenticated user', function () {
            // Create events for the authenticated user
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

            $result = $this->service->allEvents();

            expect($result)->toHaveCount(3);
            expect($result->pluck('id')->sort()->values())
                ->toEqual($userEvents->pluck('id')->sort()->values());
        });

        it('returns empty collection when user has no events', function () {
            $result = $this->service->allEvents();

            expect($result)->toBeEmpty();
        });

        it('returns events with correct user_id', function () {
            AuraCalendarEvent::factory()
                ->count(3)
                ->forUser($this->user)
                ->create();

            $result = $this->service->allEvents();

            foreach ($result as $event) {
                expect($event->user_id)->toBe($this->user->id);
            }
        });
    });

    describe('getEventsFrom', function () {
        it('returns events from specific month and year', function () {
            $year  = 2024;
            $month = 12;

            // Create events in the target month
            $targetEvents = AuraCalendarEvent::factory()
                ->count(3)
                ->forUser($this->user)
                ->forMonth($year, $month)
                ->create();

            // Create events in different month
            AuraCalendarEvent::factory()
                ->count(2)
                ->forUser($this->user)
                ->forMonth($year, $month + 1)
                ->create();

            $result = $this->service->getEventsFrom($year, $month);

            expect($result)->toHaveCount(3);
            expect($result->pluck('id')->sort()->values())
                ->toEqual($targetEvents->pluck('id')->sort()->values());
        });

        it('returns only authenticated user events from month', function () {
            $year  = 2024;
            $month = 12;

            // Create events for authenticated user
            $userEvents = AuraCalendarEvent::factory()
                ->count(2)
                ->forUser($this->user)
                ->forMonth($year, $month)
                ->create();

            // Create events for other user in same month
            $otherUser = User::factory()->create();
            AuraCalendarEvent::factory()
                ->count(3)
                ->forUser($otherUser)
                ->forMonth($year, $month)
                ->create();

            $result = $this->service->getEventsFrom($year, $month);

            expect($result)->toHaveCount(2);
            expect($result->pluck('id')->sort()->values())
                ->toEqual($userEvents->pluck('id')->sort()->values());
        });

        it('handles string month parameter', function () {
            $year  = 2024;
            $month = '12'; // String instead of int

            $targetEvents = AuraCalendarEvent::factory()
                ->count(2)
                ->forUser($this->user)
                ->forMonth($year, 12)
                ->create();

            $result = $this->service->getEventsFrom($year, $month);

            expect($result)->toHaveCount(2);
            expect($result->pluck('id')->sort()->values())
                ->toEqual($targetEvents->pluck('id')->sort()->values());
        });

        it('handles single digit month correctly', function () {
            $year  = 2024;
            $month = 8; // August

            $targetEvents = AuraCalendarEvent::factory()
                ->count(2)
                ->forUser($this->user)
                ->forMonth($year, $month)
                ->create();

            $result = $this->service->getEventsFrom($year, $month);

            expect($result)->toHaveCount(2);
        });

        it('returns empty collection for month with no events', function () {
            $result = $this->service->getEventsFrom(2024, 12);

            expect($result)->toBeEmpty();
        });

        it('includes events from first and last day of month', function () {
            $year  = 2024;
            $month = 12;

            // Create event on first day
            $firstDayEvent = AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->state(['date' => '2024-12-01'])
                ->create();

            // Create event on last day
            $lastDayEvent = AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->state(['date' => '2024-12-31'])
                ->create();

            // Create event outside the month
            AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->state(['date' => '2025-01-01'])
                ->create();

            $result = $this->service->getEventsFrom($year, $month);

            expect($result)->toHaveCount(2);
            expect($result->pluck('id')->sort()->values())
                ->toEqual(collect([$firstDayEvent->id, $lastDayEvent->id])->sort()->values());
        });

        it('handles February in leap year correctly', function () {
            $year  = 2024; // Leap year
            $month = 2;

            // Create event on leap day
            $leapDayEvent = AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->state(['date' => '2024-02-29'])
                ->create();

            // Create event outside February
            AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->state(['date' => '2024-03-01'])
                ->create();

            $result = $this->service->getEventsFrom($year, $month);

            expect($result)->toHaveCount(1);
            expect($result->first()->id)->toBe($leapDayEvent->id);
        });

        it('handles February in non-leap year correctly', function () {
            $year  = 2023; // Non-leap year
            $month = 2;

            // Create event on last day of February in non-leap year
            $lastFebEvent = AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->state(['date' => '2023-02-28'])
                ->create();

            // Create event in March
            AuraCalendarEvent::factory()
                ->forUser($this->user)
                ->state(['date' => '2023-03-01'])
                ->create();

            $result = $this->service->getEventsFrom($year, $month);

            expect($result)->toHaveCount(1)
                ->and($result->first()->id)->toBe($lastFebEvent->id);
        });
    });

    describe('Service Dependencies', function () {
        it('uses authenticated user id from constructor', function () {
            expect($this->service->user_id)->toBe($this->user->id);
        });

        it('updates user_id when different user is authenticated', function () {
            $newUser = User::factory()->create();
            Auth::login($newUser);

            $newService = new CalendarEventService();

            expect($newService->user_id)->toBe($newUser->id);
            expect($newService->user_id)->not()->toBe($this->user->id);
        });
    });

    describe('Interface Compliance', function () {
        it('implements CalendarEventServiceInterface', function () {
            expect($this->service)->toBeInstanceOf(\App\Services\Tools\AuraCalendar\Events\CalendarEventServiceInterface::class);
        });

        it('has all required interface methods', function () {
            $reflection = new ReflectionClass($this->service);

            expect($reflection->hasMethod('allEvents'))->toBeTrue();
            expect($reflection->hasMethod('getEventsFrom'))->toBeTrue();
        });
    });
});
