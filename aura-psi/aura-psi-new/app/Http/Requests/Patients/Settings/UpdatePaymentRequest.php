<?php

namespace App\Http\Requests\Patients\Settings;

use App\Enums\Patients\Settings\Payment\Recurrence;
use App\Enums\Patients\Settings\Payment\RecurrenceCycle;
use App\Enums\Patients\Settings\Payment\SendBillingPeriod;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePaymentRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'price' => ['required', 'numeric'],
            'recurrence' => ['required', Rule::enum(Recurrence::class)],
            'recurrence_cycle' => [
                Rule::requiredIf($this->recurrence == Recurrence::PACKAGE_OF_APPOINTMENTS->value),
                Rule::enum(RecurrenceCycle::class),
                'nullable'
            ],
            'recurrence_duration' => [
                Rule::requiredIf($this->recurrence_cycle == RecurrenceCycle::NUMBER_OF_APPOINTMENTS->value),
                'numeric',
                'nullable',
                'min:2'
            ],
            'send_billing' => ['required', 'boolean'],
            'send_billing_at' => ['nullable', Rule::enum(SendBillingPeriod::class)],
            'billing_date' => ['nullable']
        ];
    }

    /**
     * Get the custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        // As chaves das mensagens também devem usar a notação de ponto
        return [
            'price.required' => 'O valor da sessão é obrigatório.',
            'price.numeric'  => 'O valor da sessão deve ser um número.',
            'price.min'      => 'O valor da sessão deve ser maior que zero.',
            'recurrence_duration.min' => 'Aqui precisa ser pelo menos à cada 2 sessões...'
        ];
    }
}
