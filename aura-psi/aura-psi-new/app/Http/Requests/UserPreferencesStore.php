<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UserPreferencesStore extends FormRequest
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
            'crp' => ['required', Rule::unique('users', 'crp')->ignore($this->user()->id), 'string'],
            'preferences' => 'required|boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'phone.required'             => 'Informe seu WhatsApp.',
            'phone.unique'               => 'Já existe um usuário com esse número de WhatsApp.',
            'appointment_value.required' => 'Informe o valor da sessão.',
            'open_hour.required'         => 'Informe o horário de inicio do seu atendimento.',
            'close_hour.required'        => 'Informe o horário do final do seu atendimento.',
        ];
    }
}
