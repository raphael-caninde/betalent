<?php

namespace App\Services\PropertySimulator;

class PropertyService implements PropertyServiceContract
{
    /**
     * @param int $monthlyIncome
     * @return string
     */
    public function approximatePropertyValue(int $monthlyIncome): string
    {
        $limits = [
            6000 => 200000,
            7000 => 240000,
            8000 => 270000,
            9000 => 300000,
            10000 => 340000,
            11000 => 370000,
            12000 => 410000,
            13000 => 440000,
            14000 => 470000,
            15000 => 500000,
            16000 => 550000,
            17000 => 580000,
            18000 => 620000,
            19000 => 650000,
        ];

        foreach ($limits as $limit => $value) {
            if ($monthlyIncome <= $limit) {
                return $value;
            }
        }

        return 690000;
    }
}
