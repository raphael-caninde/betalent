<?php

namespace App\Http\Requests\Tools\AuraCalendar\Events\Multiple;

use App\Enums\Tools\AuraCalendar\CalendarEventStatusEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ToggleEventStatusRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     * A autorização já é feita no controller, então aqui podemos retornar true.
     *
     * @return bool
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array|string>
     */
    public function rules(): array
    {
        return [
            'status' => [
                'required',
                'string',
                Rule::in([
                    CalendarEventStatusEnum::PENDING->value,
                    CalendarEventStatusEnum::CONFIRMED->value,
                    CalendarEventStatusEnum::CANCELED->value,
                    CalendarEventStatusEnum::DONE->value, 
                    CalendarEventStatusEnum::PATIENT_ABSENT->value
                ])
            ]
        ];
    }
}
