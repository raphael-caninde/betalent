<?php

namespace Tests\Unit;

use App\Models\Property;
use App\Models\Trail;
use App\Services\Trail\TrailServiceContract;
use Tests\TestCase;

class TrailServiceTest extends TestCase
{
    public function testGetTicketValue()
    {
        $property = Property::factory()
            ->create([
                'projected_value' => 352413.27
            ]);

        $trail = Trail::factory()
                    ->for($property)
                    ->create([
                        'value_paid' => 15000,
                        'balloon_amount' => 5,
                        'balloon_value' => 3500,
                        'installments' => 24,
                        'trail_tax' => 126.61
                    ]);

        $trailService = app()->make(TrailServiceContract::class);

        $ticketValue = $trailService->getTicketValue($trail);

        $this->assertEquals(1709.22, round($ticketValue, 2));
    }
}
