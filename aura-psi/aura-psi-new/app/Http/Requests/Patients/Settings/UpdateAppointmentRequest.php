<?php

namespace App\Http\Requests\Patients\Settings;

use App\Enums\DayOfTheWeek;
use App\Enums\Patients\Settings\Appointment\Recurrence;
use App\Enums\Patients\Settings\Appointment\ReminderTime;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAppointmentRequest extends FormRequest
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
            'recurrence' => ['required', 'string', Rule::enum(Recurrence::class)],
            'start_time' => ['required', 'date_format:H:i'],
            'send_reminder' => ['required', 'boolean'],
            'weekday' => ['required', 'string', Rule::enum(DayOfTheWeek::class)],
            'send_reminder_at' => ['required', 'string',  Rule::enum(ReminderTime::class)],
        ];
    }
}
