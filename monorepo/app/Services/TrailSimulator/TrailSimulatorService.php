<?php

namespace App\Services\TrailSimulator;

use App\Services\PropertySimulator\PropertyServiceContract;
use Exception;

class TrailSimulatorService implements TrailSimulatorServiceContract
{
    private PropertyServiceContract $propertyService;

    public function __construct(PropertyServiceContract $propertyServiceContract)
    {
        $this->propertyService = $propertyServiceContract;
    }

    public function simulateInstallment(
        float $actValue = 0,
        float $propertyValue = null,
        float $grossMonthlyIncome = null,
        int $installments = 24,
        int $totalBalloons = 0
    ): float {
        if (! $propertyValue && ! $grossMonthlyIncome) {
            throw new Exception("Invalid parameters >> ".json_encode([$actValue, $propertyValue, $grossMonthlyIncome, $installments]));
        }

        if (! $propertyValue) {
            $propertyValue = $this->propertyService->approximatePropertyValue($grossMonthlyIncome);
        }

        $totalEntryValue = $propertyValue * pow((1 + config('trail.parameters.monthly_adjustments')), $installments);
        $totalEntryValue = $totalEntryValue * config('trail.parameters.percentage_entry_value');
        $totalValueTrail = $totalEntryValue - $actValue;

        $totalInstallments = $totalValueTrail - $totalBalloons;
        $ticketValue = $totalInstallments / $installments;

        return $ticketValue + config("trail.parameters.trail_tax_value");
    }

    public function estimatePropertyValueFromInstallment(
        float $ticketValue = 0,
    ): float {
        $ticketValue = $ticketValue - config("trail.parameters.trail_tax_value");
        $totalInstallments = $ticketValue * 24;
        $totalEntryValue = $totalInstallments / config('trail.parameters.percentage_entry_value');
        $propertyValue = $totalEntryValue / pow((1 + config('trail.parameters.monthly_adjustments')), 24);

        return $propertyValue;
    }

    public function valueToBePayedOnTrail(float $projectedValue): float
    {
        return $projectedValue * config('trail.parameters.percentage_entry_value');
    }

    public function getTrailManagementValueByProjectedValue(float $propertyValueProjected, bool $round = false): float
    {
        $value = $propertyValueProjected * 0.001;

        if ($value < config('trail.parameters.trail_tax_value')) {
            return config('trail.parameters.trail_tax_value');
        }

        if ($round) {
            $value = round($value, 2);
        }

        return $value;
    }

    public function calculatePropertyValueProjected(float $propertyValue, int $installments): float
    {
        return $propertyValue * (1 + config('trail.parameters.monthly_adjustments')) ** $installments;
    }

    public function calculateInstallmentValue(float $propertyValueProjected, float $balloonsTotalValue, int $installments): float
    {
        $twentyPercentEntrance = 0.2;
        $trailManagementValue = $this->getTrailManagementValueByProjectedValue($propertyValueProjected);

        $entranceResidualValue = ($propertyValueProjected * $twentyPercentEntrance) - $balloonsTotalValue;

        $valueWithoutManagementTax = $entranceResidualValue / $installments;

        return $trailManagementValue + $valueWithoutManagementTax;
    }

    public function getTrailDefaultCommission(float $propertyValueProjected, int $installments): float
    {
        return ($propertyValueProjected * config('trail.parameters.default_percentage_commission')) / $installments;
    }
}
