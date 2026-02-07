<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class CreditCardExpiryMonthRule implements ValidationRule
{
    /**
     * Run the validation rule.
     *
     * @param  \Closure(string): \Illuminate\Translation\PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        // Verifica se o valor é um mês válido
        if (!is_numeric($value) || $value < 1 || $value > 12) {
            $fail('Mês inválido.');

            return;
        }

        // Remove caracteres não numéricos (se houver)
        $month = (int) preg_replace('/\D/', '', $value);

        //        // Obtém o mês atual
        //        $currentMonth = (int) date('m');
        //
        //        // Verifica se o mês informado é menor que o mês atual
        //        if ($month < $currentMonth) {
        //            $fail('Mês inválido.');
        //        }
    }
}
