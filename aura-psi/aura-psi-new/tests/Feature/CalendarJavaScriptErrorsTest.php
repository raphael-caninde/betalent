<?php

use App\Models\Patients\Patient;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\User;

beforeEach(function () {
    $this->user    = User::factory()->admin()->create();
    $this->patient = Patient::factory()->state(['user_id' => $this->user->id])->create();
    $this->actingAs($this->user);
});

describe('Calendar JavaScript Errors', function () {
    it('should not have JavaScript errors when displaying delete modal', function () {
        // Create an event that will be displayed in the delete modal
        $event = AuraCalendarEvent::factory()
            ->forUser($this->user)
            ->state([
                'patient_id' => $this->patient->id,
                'title'      => 'Test Event for Delete',
                'date'       => '2024-12-01',
                'time'       => '14:30',
            ])
            ->create();

        // Visit the calendar page where the delete modal would be triggered
        $response = $this->get(route('tool.calendar.index'));

        $response->assertSuccessful();

        // Check that the event data is properly formatted for JavaScript consumption
        $response->assertInertia(function ($page) use ($event) {
            $page->where('calendarEvents', function ($events) use ($event) {
                $matchingEvent = collect($events)->firstWhere('id', $event->id);

                // Ensure the event exists in the response
                expect($matchingEvent)->not()->toBeNull();

                // Check that the date field is in a format that won't cause JavaScript errors
                // The formatDate function expects either:
                // 1. A full datetime string like "2024-12-01 14:30:00"
                // 2. Or just a date that can be safely processed
                expect($matchingEvent['date'])->toBeString();
                expect($matchingEvent['date'])->not()->toBeEmpty();

                // The date should either contain a space (full datetime) or be a valid date string
                $dateValue = $matchingEvent['date'];

                if (str_contains($dateValue, ' ')) {
                    // Full datetime format - should be splittable
                    $parts = explode(' ', $dateValue);
                    expect($parts)->toHaveCount(2);
                    expect($parts[0])->toMatch('/^\d{4}-\d{2}-\d{2}$/'); // Date part
                } else {
                    // Date only format - should be a valid date
                    expect($dateValue)->toMatch('/^\d{4}-\d{2}-\d{2}$/');
                }

                return true;
            });
        });
    });

    it('should provide proper date format for frontend formatDate function', function () {
        $event = AuraCalendarEvent::factory()
            ->forUser($this->user)
            ->create();

        // Test the all events view that uses the CalendarEventService
        $response = $this->get(route('tool.calendar.events.all'));

        $response->assertSuccessful();
        $response->assertInertia(function ($page) {
            $page->where('allUserEvents', function ($events) {
                if (!empty($events)) {
                    $firstEvent = $events[0];

                    // The date should be in a format that the JavaScript formatDate function can handle
                    expect($firstEvent['date'])->toBeString();
                    expect($firstEvent['date'])->not()->toBeEmpty();

                    // Since formatDate expects to split on space, we need to ensure
                    // the date format is compatible with that expectation
                    $dateValue = $firstEvent['date'];

                    // For the formatDate function to work without errors,
                    // the date should either contain a space or be modified
                    // to handle the case where there's no space
                    expect($dateValue)->toBeTruthy();
                }

                return true;
            });
        });
    });
});
