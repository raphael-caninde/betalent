<?php

namespace App\Rules;

use app\Libraries\ValidaCpfCnpj\ValidaCPFCNPJ;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class IsCpfCnpjValid implements ValidationRule
{
    /**
     * Run the validation rule.
     *
     * @param  \Closure(string): \Illuminate\Translation\PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {

        $value = preg_replace('/\D/', '', $value);

        $cpf_cnpj = new ValidaCPFCNPJ($value);
    
        if (!$cpf_cnpj->formata()) {
            $fail("O campo deve ser um CPF ou CNPJ válido.");
        }
    }
}
