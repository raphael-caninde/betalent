<?php

namespace App\Http\Requests;

use App\Rules\{CpfCnpjRule, CreditCardCcvRule, CreditCardExpiryMonthRule, CreditCardExpiryYearRule, CreditCardRule};
use Illuminate\Foundation\Http\FormRequest;

class PaymentCreditCardRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'userId'        => 'required',
            'description'   => 'required',
            'name'          => 'required|min:3',
            'value'         => 'required|numeric|min:1.00',
            'cpfCnpj'       => ['required', new CpfCnpjRule()],
            'email'         => 'required|email',
            'postalCode'    => 'required',
            'addressNumber' => 'required',
            'phone'         => 'required',
            'holderName'    => 'required',
            'number'        => ['required', new CreditCardRule()],
            'expiryMonth'   => ['required', new CreditCardExpiryMonthRule()],
            'expiryYear'    => ['required', new CreditCardExpiryYearRule()],
            'ccv'           => ['required', new CreditCardCcvRule()],
            'customer'      => 'nullable',
            'toolId'        => 'required',
            'toolName'      => 'required',
        ];
    }

    public function messages(): array
    {
        return [
            'cpfCnpj.required'       => 'O CPF é obrigatório.',
            'name.required'          => 'O Nome do titular do cartão é obrigatório.',
            'email.required'         => 'O Email do titular do cartão é obrigatório.',
            'postalCode.required'    => 'O CEP é obrigatório.',
            'addressNumber.required' => 'O Número do endereço é obrigatório.',
            'phone.required'         => 'O Telefone é obrigatório.',
            'value.required'         => 'O Valor é obrigatório.',
            'holderName.required'    => 'O Nome do titular é obrigatório.',
            'number.required'        => 'O Número do cartão é obrigatório.',
            'number.digits'          => 'O Número do cartão deve ter 16 dígitos.',
            'expiryMonth.required'   => 'O Mês é obrigatório.',
            'expiryMonth.digits'     => 'O Mês deve ter 2 dígitos, Ex: 05',
            'expiryYear.required'    => 'O Ano é obrigatório.',
            'expiryYear.digits'      => 'O Ano deve ter 4 dígitos, Ex: 2027',
            'ccv.required'           => 'O CVV é obrigatório.',
            'ccv.digits'             => 'O CVV deve ter 3 dígitos.',
        ];
    }
}
