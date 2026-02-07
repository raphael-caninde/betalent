<?php

namespace App\Services\Enterprise;

class EnterpriseService implements EnterpriseServiceContract
{
    public function formatFeatures(array $enterprise): array
    {
        return [
            'size' => [
                'active' => ($enterprise['units_min_size'] != 0 && $enterprise['units_max_size'] != 0),
                'label' => $this->formatSizeLabel($enterprise['units_min_size'], $enterprise['units_max_size']),
            ],
            'bedroom' => [
                'active' => ($enterprise['units_min_bedroom'] != 0 || $enterprise['units_max_bedroom'] != 0),
                'label' => $this->formatFeatureGenericLabel($enterprise['units_min_bedroom'], $enterprise['units_max_bedroom'])
            ],
            'bathroom' => [
                'active' => ($enterprise['units_min_bathroom'] != 0 || $enterprise['units_max_bathroom'] != 0),
                'label' => $this->formatFeatureGenericLabel($enterprise['units_min_bathroom'], $enterprise['units_max_bathroom'])
            ],
            'parking' => [
                'active' => ($enterprise['units_min_parking'] != 0 || $enterprise['units_max_parking'] != 0),
                'label' => $this->formatFeatureGenericLabel($enterprise['units_min_parking'], $enterprise['units_max_parking'])
            ],
        ];
    }

    private function formatFeatureGenericLabel(string $minValue, string $maxValue): string
    {
        if ($minValue == $maxValue) {
            return $minValue;
        }

        return "$minValue e $maxValue";
    }

    private function formatSizeLabel(string $minValue, string $maxValue): string
    {
        $label = $minValue;

        if ($minValue != $maxValue) {
            $label = $minValue . " a " . $maxValue;
        }

        return $label;
    }
}
