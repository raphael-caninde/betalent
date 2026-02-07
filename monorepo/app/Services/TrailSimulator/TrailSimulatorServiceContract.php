<?php

namespace App\Services\TrailSimulator;

interface TrailSimulatorServiceContract
{
    public function simulateInstallment(
        float $actValue = 0,
        float $propertyValue = null,
        float $grossMonthlyIncome = null,
        int $installments = 24,
        int $totalBalloons = 0
    );

    public function estimatePropertyValueFromInstallment(
        float $ticketValue = 0,
    ): float;

    public function valueToBePayedOnTrail(float $projectedValue): float;

    public function getTrailManagementValueByProjectedValue(float $propertyValueProjected, bool $round = false): float;

    public function getTrailDefaultCommission(float $propertyValueProjected, int $installments): float;

    public function calculatePropertyValueProjected(float $propertyValue, int $installments): float;

    public function calculateInstallmentValue(float $propertyValueProjected, float $balloonsTotalValue, int $installments): float;
}
