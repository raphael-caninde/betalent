<?php

namespace App\Http\Requests\Tools\AuraCalendar\Events\Multiple;

use App\Enums\Tools\AuraCalendar\{CalendarEventRecurrenceDurationEnum, CalendarEventRecurrenceTypeEnum, CalendarEventReminderTimeEnum, CalendarEventStatusEnum, CalendarEventTypeEnum};
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMultipleEventsRequest extends FormRequest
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
            'dates'                => 'required|array|min:1', // Garante que 'dates' seja um array e não esteja vazio
            'dates.*'              => 'required|date_format:Y-m-d', // Garante que CADA item dentro de 'dates' seja uma data válida
            'time'                 => 'required|date_format:H:i',
            'type'                 => ['required', Rule::enum(CalendarEventTypeEnum::class)],
            'duration'             => 'required|numeric|min:1',
            'recurrence'           => ['nullable', Rule::enum(CalendarEventRecurrenceTypeEnum::class)],
            'recurrence_duration'  => ['nullable', Rule::enum(CalendarEventRecurrenceDurationEnum::class)],
            'send_reminder'        => 'nullable|boolean',
            'send_reminder_at'     => ['nullable', 'required_if:send_reminder,true', Rule::enum(CalendarEventReminderTimeEnum::class)],
            'status'               => ['required', Rule::enum(CalendarEventStatusEnum::class)],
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
            'time.required'     => 'O horário é obrigatório.',
            'time.date_format'  => 'O formato do horário deve ser Hora:Minuto (Ex: 15:30).',
            'type.required'     => 'O tipo (categoria) é obrigatório.',
            'duration.required' => 'A duração é obrigatória.',

            // Novas mensagens para o campo 'dates'
            'dates.required'      => 'A data é obrigatória.',
            'dates.array'         => 'O campo de datas deve ser uma lista.',
            'dates.min'           => 'É necessário fornecer pelo menos uma data para o agendamento.',
            'dates.*.required'    => 'Todas as datas na lista são obrigatórias.',
            'dates.*.date_format' => 'Todas as datas devem estar no formato Ano-Mês-Dia (Ex: 2025-07-25).',
        ];
    }
}
