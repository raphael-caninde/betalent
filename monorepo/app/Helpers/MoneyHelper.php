<?php
/**
 * converts BRL to float representation
 *
 * @param string|null $value monetary value to be converted
 * @param float $default default value if not provided
 * @return float return float converted value 
 */
function convertCurrencyToFloat($value, float $default = 0): float
{
    if (empty($value)) {
        return $default;
    }
    
    $cleanValue = str_replace(['.', ','], ['', '.'], $value);
    
    return floatval($cleanValue);
}