<?php

namespace App\Http\Requests;

use App\Enums\Custom\Calendar\CalendarEnum;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProfileUpdateRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\Rule|array|string>
     */
    public function rules(): array
    {
        return [
            'name'  => ['required', 'string', 'max:255', 'min:3'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique(User::class)->ignore($this->user()->id)],
            'value' => ['required', 'numeric'],
            'phone' => ['required', Rule::unique(User::class, 'phone')->ignore($this->user()->id)],
            //            'open_hour'          => 'required',
            //            'close_hour'         => 'required',
            'show_digits_values' => 'required',
            'calendar_theme'     => [Rule::enum(CalendarEnum::class), 'required'],
        ];
    }

    public function messages(): array
    {
        return [
            'phone.required' => 'Informe seu WhatsApp.',
            'phone.unique'   => 'Já existe um usuário com esse número de WhatsApp.',
        ];
    }
}
