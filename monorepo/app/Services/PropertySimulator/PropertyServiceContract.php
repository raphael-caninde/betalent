<?php

namespace App\Services\PropertySimulator;

interface PropertyServiceContract
{
    public function approximatePropertyValue(int $monthlyIncome): string;
}
