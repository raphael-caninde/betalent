<?php

namespace App\Services\Trail;

use App\Models\Trail;

class TrailService implements TrailServiceContract
{
    protected const PERCENTAGE_ENTRY_VALUE = 0.2;
    /**
     * @param Trail $trail
     * @return mixed
     */
    public function getTicketValue(Trail $trail): mixed
    {
        $property = $trail->property;
        $totalEntryValue = $property->projected_value * self::PERCENTAGE_ENTRY_VALUE;
        $totalValueTrail = $totalEntryValue - $trail->value_paid;
        //$totalCommissionValue = $property->projected_value * ($trail->commission_tax / 100);
        $totalBalloon = $trail->balloon_amount * $trail->balloon_value;

        $totalInstallments = $totalValueTrail - $totalBalloon;
        $ticketValue = $totalInstallments / $trail->installments;
        return $ticketValue + $trail->trail_tax;
    }
}
