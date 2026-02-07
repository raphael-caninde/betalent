<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;
use Illuminate\Validation\{Rule, Validator};

class FinanceUpdateRequest extends FormRequest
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
            'value'              => 'required|numeric|min:0',
            'automatic_reminder' => 'required|boolean',
            'notify_payment_at'  => [
                'nullable',
                Rule::requiredIf($this->automatic_reminder == true),
                'date',
            ],
            'notify_status' => 'required|string',
        ];
    }

    public function withValidator(Validator $validator)
    {
        $validator->after(function ($validator) {
            if ($this->automatic_reminder) {
                // Verificar se a data da cobrança já passou
                $notify_payment_at = Carbon::parse($this->notify_payment_at);

                if ($notify_payment_at->isPast()) {
                    return $validator->errors()->add("notify_payment_at", "O horário da cobrança não pode ser no passado.");
                }
            }
        });
    }
    public function messages()
    {
        return [
            'value.required'                => 'O valor da sessão é obrigatório.',
            'value.numeric'                 => 'O valor da sessão deve ser no formato XXX.XX!',
            'value.min'                     => 'O mínimo valor que você pode escolher é de R$ 0.00',
            'automatic_reminder.required'   => 'Por favor, escolha se a cobrança automática deve ser ativada ou não.',
            'automatic_reminder.boolean'    => 'O valor passado para a cobrança automática é inválido.',
            'notify_payment_at.required_if' => 'Quando a cobrança automática estiver ativada, a data do envio dessa cobrança é obrigatória.',
            'notify_payment_at.date'        => 'A data da cobrança automática precisa ser válida.',
            'status.required'               => 'O status do pagamento é obrigatório.',
            'status.string'                 => 'O status do pagamento precisa ser um texto.',
        ];
    }
}
