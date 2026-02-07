<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class CreditCardCcvRule implements ValidationRule
{
    /**
     * Run the validation rule.
     *
     * @param  \Closure(string): \Illuminate\Translation\PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        // Remove caracteres não numéricos
        $cvv = preg_replace('/\D/', '', $value);

        // Verifica se o CVV é de 3 ou 4 dígitos
        if (strlen($cvv) < 3 || strlen($cvv) > 4) {
            $fail('CVV deve ter 3 ou 4 dígitos.');

            return;
        }

        // Verifica se o CVV contém apenas números
        if (!preg_match('/^\d+$/', $cvv)) {
            $fail('CVV deve conter apenas números.');

            return;
        }
    }
}
