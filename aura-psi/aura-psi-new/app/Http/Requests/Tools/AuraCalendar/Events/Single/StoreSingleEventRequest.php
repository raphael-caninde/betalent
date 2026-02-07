<?php

namespace App\Http\Requests\Tools\AuraCalendar\Events\Single;

use App\Enums\Tools\AuraCalendar\{CalendarEventDurationEnum, CalendarEventRecurrenceTypeEnum, CalendarEventReminderTimeEnum, CalendarEventStatusEnum, CalendarEventTypeEnum};
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSingleEventRequest extends FormRequest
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
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array|string>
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
            'duration'             => 'required|numeric|min:1',
            'recurrence'           => ['required', Rule::enum(CalendarEventRecurrenceTypeEnum::class)],
            'send_reminder'        => 'required|boolean',
            'send_reminder_at'     => ['nullable', 'required_if:send_reminder,true', Rule::enum(CalendarEventReminderTimeEnum::class)],
            'status'               => ['required', 'string', Rule::enum(CalendarEventStatusEnum::class)],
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
            'patient_id.exists' => 'O paciente selecionado não é válido.',
            'title.required'    => 'O campo título é obrigatório.',
            'date.required'     => 'A data é obrigatória.',
            'date.date_format'  => 'O formato da data deve ser Ano-Mês-Dia (Ex: 2025-07-25).',
            'time.required'     => 'O horário é obrigatório.',
            'time.date_format'  => 'O formato do horário deve ser Hora:Minuto (Ex: 15:30).',
            'type.required'     => 'O tipo (categoria) é obrigatório.',
            'duration.required' => 'A duração é obrigatória.',
        ];
    }
}
