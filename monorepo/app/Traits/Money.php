<?php

namespace App\Traits;

trait Money
{
    /**
     * @param string $money
     * @param bool $decimal
     * @return string
     */
    public static function convertToDatabase(string $money, bool $decimal = true): string
    {
        $multiple = 1;

        if ($decimal) {
            $multiple = 100;
        }

        $clearValue = str_replace([',', '.'], '', $money);
        $value = intval($clearValue) / 100;

        return number_format($value, 2, '.', '') * $multiple;
    }

    public static function stringToDecimal(string $money): string
    {
        $roundedNumber = floor($money * 100) / 100;

        return number_format($roundedNumber, 2, '.', '');
    }

    public static function rawStringToDecimal(string $value): float
    {
        $value = str_replace(',', '', $value);

        return (float) $value;
    }

    public static function convertStringToFloat(string $value): float
    {
        return str_replace(',', '.', str_replace('.', '', $value));
    }

    public static function normalizeToFloat($value) {
        if (is_string($value)) {
            $value = str_replace(['.', ','], ['', '.'], $value);
        }
        return (float)$value;
    }
}
