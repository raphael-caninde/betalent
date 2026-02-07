<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\{Rule, Validator};

class AppointmentUpdateRequest extends FormRequest
{
    public $user;

    public function __construct()
    {
        $this->user = Auth::user();
    }

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'appointment_date'  => 'required|date',
            'appointment_start' => [
                'required',
                'date_format:H:i',
                //                "after_or_equal:{$this->user->open_hour}", // Validação de horário de abertura
                //                function ($attribute, $value, $fail) {
                //
                //                    $date = $this->input('appointment_date') ?? null;
                //
                //                    $dateNow   = Carbon::parse($date);
                //                    $startTime = Carbon::now();
                //                    $value     = Carbon::parse($value);
                //
                //                    // Verifique se a data do agendamento é igual a hoje
                //                    if ($dateNow->isToday()) {
                //
                //                        if ($value->lessThanOrEqualTo($startTime)) {
                //                            $fail('O horário de início já passou.');
                //                        }
                //                    }
                //                },
            ],
            'appointment_end' => [
                'required',
                'date_format:H:i',
                //                "before_or_equal:{$this->user->close_hour}",
                //                function ($attribute, $value, $fail) {
                //                    $date = $this->input('appointment_date') ?? null;
                //
                //                    if (!$date) {
                //                        return;
                //                    }
                //
                //                    $startTime = $this->input('appointment_start') ?? null;
                //                    $date      = $this->input('appointment_date') ?? null;
                //
                //                    if (!$startTime || !$date) {
                //                        return;
                //                    }
                //
                //                    if ($value <= $startTime) {
                //                        $fail('O horário de término deve ser maior que o horário de início.');
                //                    }
                //                },
            ],
            'automatic_reminder' => 'required|boolean',
            'notify_at'          => [
                'nullable',
                Rule::requiredIf($this->input('automatic_reminder')),
                'date',
            ],
        ];
    }

    public function withValidator(Validator $validator)
    {
        // $validator->after(function ($validator) {

        //     if ($this->automatic_reminder) {

        //         $notificationDate = $this->notify_at;
        //         $appointmentDate  = $this->appointment_date;

        //         $notificationDate = Carbon::parse($notificationDate);
        //         $appointmentDate  = Carbon::parse($appointmentDate);

        //         $appointment_start = Carbon::parse($this->appointment_start);

        //         //                if (is_null($notificationDate) || empty($notificationDate)) {
        //         //                    return $validator->errors()->add("notify_at", 'Por favor, escolha uma data.');
        //         //                }

        //         if ($notificationDate->isToday()) {

        //             $notificationOnlyTime = $notificationDate->format('H:i'); // Obtém apenas o horário no formato 'H:i'
        //             $notificationOnlyTime = Carbon::parse($notificationOnlyTime);

        //             if ($appointmentDate->isToday() && !$appointment_start->greaterThan($notificationOnlyTime)) {
        //                 return $validator->errors()->add("notify_at", "O horário do lembrete não pode ser posterior ao inicio da sessão.");
        //             }

        //             if ($appointment_start->greaterThan($notificationOnlyTime)) {

        //                 $currentDateTime = Carbon::now()->format('H:i');

        //                 //                        if (!$notificationOnlyTime->greaterThan($currentDateTime)) {
        //                 //                            return $validator->errors()->add("notify_at", "O lembrete nao pode estar no passado.");
        //                 //                        }

        //             }

        //         } else if ($notificationDate->isFuture()) {

        //             // Formate ambas as datas para 'Y-m-d' para comparação
        //             $appointmentDateFormatted  = $appointmentDate->format('Y-m-d');
        //             $notificationDateFormatted = $notificationDate->format('Y-m-d');

        //             // Verifique se a data de notificação é maior que a data do agendamento
        //             if ($notificationDateFormatted > $appointmentDateFormatted) {

        //                 // dd("A data de notificação não pode ser posterior à data do agendamento.");
        //                 return $validator->errors()->add("notify_at", "A data de notificação não pode ser posterior à data do agendamento.");

        //             } else if ($notificationDateFormatted == $appointmentDateFormatted) {
        //                 //se a data da sessão for no mesmo dia do lembrete
        //                 $notificationOnlyTime = $notificationDate->format('H:i'); // Obtém apenas o horário no formato 'H:i'
        //                 $notificationOnlyTime = Carbon::parse($notificationOnlyTime);

        //                 //verificar se o horario de inicio da sessão é maior que o horario do lembrete
        //                 if (!$appointment_start->greaterThan($notificationOnlyTime)) {
        //                     return $validator->errors()->add("notify_at", "O horário do lembrete não pode ser posterior ao inicio da sessão.");
        //                 }

        //             }

        //         } else {
        //             // A notificação está no passado
        //             return $validator->errors()->add("notify_at", "A data do lembrete nao pode ser no passado.");
        //         }

        //     }
        // });
    }

    public function messages()
    {
        return [
            'appointment_id.required' => 'Sessão não identificada.',
            'appointment_id.integer'  => 'Identificador da sessão está em formato inválido.',

            'appointment_date.required'       => 'Por favor, escolha uma data.',
            'appointment_date.date'           => 'A data do agendamento deve ser uma data válida.',
            'appointment_date.after_or_equal' => 'A data da sessão não pode ser no passado.',

            'appointment_start.required'       => 'O horário de início é obrigatório.',
            'appointment_start.date_format'    => 'O formato do horário de início deve ser HH:mm.',
            'appointment_start.after_or_equal' => "O seu horário de atendimento começa às {$this->user->open_hour}",

            'appointment_end.required'        => 'O horário de término é obrigatório.',
            'appointment_end.date_format'     => 'O formato do horário de término deve ser HH:mm.',
            'appointment_end.before_or_equal' => "O seu horário de atendimento é até às {$this->user->close_hour}.",

            'automatic_reminder.required' => 'Defina se o lembrete automático deva ser ativado ou desativado.',
            'automatic_reminder.boolean'  => 'Formato inválido.',

            'notify_at.required'    => 'Escolha a data do lembrete.',
            'notify_at.date_format' => 'O formato da data do lembrete deve ser DD/MM/YYYY HH:mm.',
        ];
    }
}
