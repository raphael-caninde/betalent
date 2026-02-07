<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class CpfCnpjRule implements ValidationRule
{
    /**
     * Run the validation rule.
     *
     * @param  \Closure(string): \Illuminate\Translation\PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $value = preg_replace('/\D/', '', $value); // Remove caracteres não numéricos

        if (!$this->isCpf($value) && !$this->isCnpj($value)) {
            $fail('CPF ou CNPJ é inválido.');
        }
    }

    /**
     * Verifica se o valor é um CPF válido.
     *
     * @param  string  $cpf  O CPF a ser validado.
     */
    private function isCpf(string $cpf): bool
    {
        if (strlen($cpf) !== 11 || !preg_match('/^\d+$/', $cpf)) {
            return false;
        }

        // CPF com todos os dígitos iguais são inválidos
        if (preg_match('/^(\d)\1+$/', $cpf)) {
            return false;
        }

        // Validação dos dígitos verificadores
        $sum = 0;

        for ($i = 0; $i < 9; $i++) {
            $sum += $cpf[$i] * (10 - $i); /** @phpstan-ignore-line */
        }
        $remainder  = $sum % 11;
        $firstDigit = ($remainder < 2) ? 0 : 11 - $remainder;

        if ($cpf[9] != $firstDigit) {
            return false;
        }

        $sum = 0;

        for ($i = 0; $i < 10; $i++) {
            $sum += $cpf[$i] * (11 - $i); /** @phpstan-ignore-line */
        }
        $remainder   = $sum % 11;
        $secondDigit = ($remainder < 2) ? 0 : 11 - $remainder;

        return $cpf[10] == $secondDigit;
    }

    /**
     * Verifica se o valor é um CNPJ válido.
     *
     * @param  string  $cnpj  O CNPJ a ser validado.
     */
    private function isCnpj(string $cnpj): bool
    {
        if (strlen($cnpj) !== 14 || !preg_match('/^\d+$/', $cnpj)) {
            return false;
        }

        // CNPJ com todos os dígitos iguais são inválidos
        if (preg_match('/^(\d)\1+$/', $cnpj)) {
            return false;
        }

        // Validação dos dígitos verificadores
        $sum      = 0;
        $weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

        for ($i = 0; $i < 12; $i++) {
            $sum += $cnpj[$i] * $weights1[$i]; /** @phpstan-ignore-line */
        }
        $remainder  = $sum % 11;
        $firstDigit = ($remainder < 2) ? 0 : 11 - $remainder;

        if ($cnpj[12] != $firstDigit) {
            return false;
        }

        $sum      = 0;
        $weights2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

        for ($i = 0; $i < 13; $i++) {
            $sum += $cnpj[$i] * $weights2[$i]; /** @phpstan-ignore-line */
        }
        $remainder   = $sum % 11;
        $secondDigit = ($remainder < 2) ? 0 : 11 - $remainder;

        return $cnpj[13] == $secondDigit;
    }
}
