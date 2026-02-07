<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class CreditCardExpiryYearRule implements ValidationRule
{
    /**
     * Run the validation rule.
     *
     * @param  \Closure(string): \Illuminate\Translation\PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        // Verifica se o valor é um ano válido
        if (!is_numeric($value) || strlen($value) !== 4) {
            $fail('Ano inválido.');

            return;
        }

        // Remove caracteres não numéricos (se houver)
        $year = (int) preg_replace('/\D/', '', $value);

        // Obtém o ano atual
        $currentYear = (int) date('Y');

        // Verifica se o ano informado é menor que o ano atual
        if ($year < $currentYear) {
            $fail('Ano inválido.');
        }
    }
}
