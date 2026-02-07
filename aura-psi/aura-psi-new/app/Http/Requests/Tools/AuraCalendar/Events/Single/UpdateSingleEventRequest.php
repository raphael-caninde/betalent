<?php

namespace App\Http\Requests\Tools\AuraCalendar\Events\Single;

use App\Enums\Tools\AuraCalendar\{CalendarEventDurationEnum, CalendarEventRecurrenceTypeEnum, CalendarEventReminderTimeEnum, CalendarEventTypeEnum};
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSingleEventRequest extends FormRequest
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
     * @return array<string, ValidationRule|array|string>
     */
    public function rules(): array
    {
        return [
            'patient_id'           => 'nullable|exists:patients,id,user_id,' . auth()->id(),
            'title'                => 'required|string|max:255',
            'description'          => 'nullable|string',
            'date'                 => 'required|string|date_format:Y-m-d',
            'time'                 => 'required|date_format:H:i',
            'type'                 => ['required', Rule::enum(CalendarEventTypeEnum::class)],
            'duration'             => ['required', Rule::enum(CalendarEventDurationEnum::class)],
            'recurrence'           => ['required', Rule::enum(CalendarEventRecurrenceTypeEnum::class)],
            'send_reminder'        => 'required|boolean',
            'send_reminder_at'     => ['nullable', 'required_if:send_reminder,true', Rule::enum(CalendarEventReminderTimeEnum::class)],
            'sync_google_calendar' => 'required|boolean',
        ];
    }

    /**
     * Get the error messages for the defined validation rules.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            //
        ];
    }
}
