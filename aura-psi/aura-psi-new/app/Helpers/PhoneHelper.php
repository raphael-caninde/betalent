<?php

namespace App\Helpers;

use libphonenumber\PhoneNumberUtil;
use libphonenumber\PhoneNumberFormat;
use libphonenumber\NumberParseException;

class PhoneHelper
{
    public static function sanitize($phone, $country = 'BR')
    {
        if (empty($phone)) return null;
        $phone = self::normalizeNumber($phone, $country);

        $phoneUtil = PhoneNumberUtil::getInstance();

        try {
            $parsed = $phoneUtil->parse($phone, $country);

            if (self::isValidForRegion($parsed, $country, $phoneUtil)) {
                $formatted = $phoneUtil->format($parsed, PhoneNumberFormat::E164);
                return preg_replace('/\D/', '', $formatted);
            }

            return null;
        } catch (NumberParseException $e) {
            return null;
        }
    }

    // Exemplo de métodos auxiliares:

    private static function normalizeNumber($phone, $country)
    {
        // Regra para Brasil: adicionar nono dígito para celulares se faltando
        if ($country === 'BR') {
            // Celulares antigos sem o nono dígito
            if (preg_match('/^\(?(\d{2})\)?\s?(8\d{3})-(\d{4})$/', $phone)) {
                $phone = preg_replace('/^\(?(\d{2})\)?\s?(8\d{3})-(\d{4})$/', '($1) 9$2-$3', $phone);
            }
        }
        // Outras normalizações por país podem ser adicionadas aqui!
        return $phone;
    }

    private static function isValidForRegion($parsed, $country, $phoneUtil)
    {
        // Validação combinada para tornar extensível
        return $phoneUtil->isValidNumberForRegion($parsed, $country)
            && $phoneUtil->isValidNumber($parsed);
    }
}

