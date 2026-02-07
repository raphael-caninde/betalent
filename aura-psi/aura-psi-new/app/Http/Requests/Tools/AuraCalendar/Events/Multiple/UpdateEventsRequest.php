<?php

namespace App\Http\Requests\Tools\AuraCalendar\Events\Multiple;

use App\Enums\Tools\AuraCalendar\{
    CalendarEventRecurrenceDurationEnum,
    CalendarEventRecurrenceTypeEnum,
    CalendarEventReminderTimeEnum,
    CalendarEventStatusEnum,
    CalendarEventTypeEnum
};
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateEventsRequest extends FormRequest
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
            'dates'                => 'required|array',
            'time'                 => 'required|date_format:H:i',
            'type'                 => ['required', Rule::enum(CalendarEventTypeEnum::class)],
            'duration'             => 'required|numeric|min:0',
            'recurrence'           => ['required', Rule::enum(CalendarEventRecurrenceTypeEnum::class)],
            'recurrence_id'        => ['nullable', 'string', Rule::requiredIf($this->recurrence !== CalendarEventRecurrenceTypeEnum::NONE->value)],
            'recurrence_duration'  => ['nullable', Rule::enum(CalendarEventRecurrenceDurationEnum::class)],
            'send_reminder'        => 'required|boolean',
            'send_reminder_at'     => ['nullable', 'required_if:*.send_reminder,true', Rule::enum(CalendarEventReminderTimeEnum::class)],
            'status'               => ['required', Rule::enum(CalendarEventStatusEnum::class)],
            'sync_google_calendar' => 'required|boolean',
            'update_type'          => 'nullable|string',
            'event_ids'            => 'nullable|array',
            'event_ids.*'          => 'nullable|int|exists:aura_calendar_events,id',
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
            'patient_id.exists' => 'Um dos pacientes selecionados não é válido.',
            'title.required'    => 'O campo título é obrigatório para todas as sessões.',
            // 'date.required'       => 'A data é obrigatória para todas as sessões.',
            // 'date.date_format'    => 'O formato da data deve ser Ano-Mês-Dia (Ex: 2025-07-25).',
            'time.required'       => 'O horário é obrigatório para todas as sessões.',
            'time.date_format'    => 'O formato do horário deve ser Hora:Minuto (Ex: 15:30).',
            'type.required'       => 'O tipo (categoria) é obrigatório para todas as sessões.',
            'duration.required'   => 'A duração é obrigatória para todas as sessões.',
            'duration.numeric'    => 'O valor da duração deve ser um número.',
            'recurrence.required' => 'A regra de recorrência é obrigatória para todas as sessões.',
        ];
    }
}
