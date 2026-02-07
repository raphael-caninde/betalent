<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\{Rule, Validator};

class AppointmentStoreRequest extends FormRequest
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
        // dd($this->all());
        return [
            'create_manually'    => 'required|boolean',
            'patient_id'         => 'required|integer',
            'appointment_type'   => 'required|string|in:individual,package',
            'default_start_time' => 'required|date_format:H:i',
            'default_end_time'   => 'required|date_format:H:i',
            'recurrence'         => 'required|string',
            'session_price'      => [
                'required_if:appointment_type,individual',
                'numeric',
                'nullable',
            ],
            'package_price' => [
                Rule::requiredIf($this->appointment_type == 'package'),
                'numeric',
                'nullable',
            ],
            'package_charge_date' => [
                Rule::requiredIf($this->appointment_type == 'package'),
                'date',
                'nullable',
            ],
            'package_charge_due_date' => [
                Rule::requiredIf($this->sync_with_finance == true && $this->appointment_type == 'package' && $this->automatic_billing == true),
                'date',
                'nullable',
            ],
            'google_calendar_sync_enabled' => 'required|boolean',
            'meet_conference'              => 'required|boolean',
            'sync_with_finance'            => 'required|boolean',
            'automatic_reminder'           => 'required|boolean',
            'appointments'                 => 'required|array',
            'appointments.*.date'          => [
                'required',
                'date',
                //'after_or_equal:today',
            ],
            'appointments.*.start_time' => [
                'required',
                'date_format:H:i',
                // function ($attribute, $value, $fail) {
                //     if ($this->user->open_hour && $value < $this->user->open_hour) {
                //         $fail("O horário de início deve ser a partir de {$this->user->open_hour}");
                //     }
                // },
            ],
            'appointments.*.end_time' => [
                'required',
                'date_format:H:i',
                // function ($attribute, $value, $fail) {
                //     if ($this->user->close_hour && $value > $this->user->close_hour) {
                //         $fail("O horário de término deve ser até {$this->user->close_hour}");
                //     }

                //     $index = explode('.', $attribute)[1];
                //     $startTime = $this->input("appointments.$index.start_time");

                //     if ($startTime && $value <= $startTime) {
                //         $fail('O horário de término deve ser maior que o horário de início.');
                //     }
                // },
            ],
            'appointments.*.automatic_reminder_datetime' => [
                'nullable',
                Rule::requiredIf($this->automatic_reminder == true),
                // 'date_format:Y-m-d\TH:i',
                // function ($attribute, $value, $fail) {
                //     if (!$value) {
                //         return;
                //     }

                //     $index = explode('.', $attribute)[1];
                //     $date  = $this->input("appointments.$index.date");

                //     if (!$date) {
                //         return;
                //     }

                //     $appointmentDate = Carbon::createFromFormat('Y-m-d', $date);
                //     // Garante que o formato está exatamente como esperado
                //     $cleanValue   = preg_replace('/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}).*$/', '$1', $value);
                //     $reminderDate = Carbon::createFromFormat('Y-m-d\TH:i', $cleanValue);

                //     if ($reminderDate->toDateString() > $appointmentDate->toDateString()) {
                //         $fail('A data da confirmação de presença não pode ser posterior à data da sessão.');
                //     }
                // },
            ],
            'appointments.*.observation' => 'nullable|string',
        ];
    }

    public function withValidator(Validator $validator)
    {
        $validator->after(function ($validator) {
            foreach ($this->input('appointments', []) as $index => $appointment) {
                if ($this->automatic_reminder) {
                    $reminderDateTime = $appointment['automatic_reminder_datetime'] ?? null;

                    if (is_null($reminderDateTime)) {
                        $validator->errors()->add("appointments.$index.automatic_reminder_datetime", 'Por favor, escolha uma data para o lembrete.');
                    }
                }

                // Validar que o horário de início é antes do horário de término
                $startTime = $appointment['start_time'] ?? null;
                $endTime   = $appointment['end_time'] ?? null;

                if ($startTime && $endTime && $startTime >= $endTime) {
                    $validator->errors()->add("appointments.$index.end_time", 'O horário de término deve ser maior que o horário de início.');
                }
            }
        });
    }

    public function messages()
    {
        return [
            'patient_id.required'                                    => 'Por favor, escolha um paciente.',
            'appointment_type.required'                              => 'O tipo de agendamento é obrigatório.',
            'appointment_type.in'                                    => 'O tipo de agendamento deve ser individual ou em grupo.',
            'default_start_time.required'                            => 'O horário padrão de início é obrigatório.',
            'default_start_time.date_format'                         => 'O formato do horário padrão de início deve ser HH:mm.',
            'default_end_time.required'                              => 'O horário padrão de término é obrigatório.',
            'default_end_time.date_format'                           => 'O formato do horário padrão de término deve ser HH:mm.',
            'default_end_time.after'                                 => 'O horário padrão de término deve ser maior que o horário padrão de início.',
            'recurrence.required'                                    => 'Por favor, escolha uma recorrência.',
            'recurrence.in'                                          => 'A recorrência deve ser única, diária, semanal, quinzenal ou mensal.',
            'session_price.required'                                 => 'O valor da sessão é obrigatório.',
            'session_price.numeric'                                  => 'O valor da sessão deve ser no formato numérico.',
            'package_price.required'                                 => 'O valor do pacote é obrigatório',
            'package_price.numeric'                                  => 'O valor do pacote deve ser no formato numérico',
            'package_charge_date.required'                           => 'A data de cobrança do pacote é obrigatória',
            'package_charge_date.date'                               => 'A data de cobrança do pacote deve ser uma data válida',
            'google_calendar_sync_enabled.required'                  => 'A sincronização com o Google Calendar é obrigatória.',
            'google_calendar_sync_enabled.boolean'                   => 'A sincronização com o Google Calendar deve ser verdadeira ou falsa.',
            'meet_conference.required'                               => 'A opção de conferência Meet é obrigatória.',
            'meet_conference.boolean'                                => 'A opção de conferência Meet deve ser verdadeira ou falsa.',
            'sync_with_finance.required'                             => 'A sincronização com finanças é obrigatória.',
            'sync_with_finance.boolean'                              => 'A sincronização com finanças deve ser verdadeira ou falsa.',
            'automatic_reminder.required'                            => 'O lembrete automático é obrigatório.',
            'automatic_reminder.boolean'                             => 'O lembrete automático deve ser verdadeiro ou falso.',
            'appointments.required'                                  => 'Pelo menos um agendamento é obrigatório.',
            'appointments.array'                                     => 'Os agendamentos devem estar em formato de array.',
            'appointments.*.date.required'                           => 'Por favor, escolha uma data.',
            'appointments.*.date.date'                               => 'A data do agendamento deve ser uma data válida.',
            'appointments.*.date.after_or_equal'                     => 'A data da sessão não pode ser no passado.',
            'appointments.*.start_time.required'                     => 'O horário de início é obrigatório.',
            'appointments.*.start_time.date_format'                  => 'O formato do horário de início deve ser HH:mm.',
            'appointments.*.end_time.required'                       => 'O horário de término é obrigatório.',
            'appointments.*.end_time.date_format'                    => 'O formato do horário de término deve ser HH:mm.',
            'appointments.*.automatic_reminder_datetime.required'    => 'Escolha a data e hora do lembrete.',
            'appointments.*.automatic_reminder_datetime.date_format' => 'O formato da data e hora do lembrete deve ser YYYY-MM-DDTHH:mm.',
            'package_price.required_if'                              => 'O valor do pacote é obrigatório',
            'package_charge_date.required_if'                        => 'A data de cobrança do pacote é obrigatória',
            'package_charge_due_date.required_if'                    => 'A data de vencimento do pacote é obrigatória',
            'package_charge_due_date.date'                           => 'A data de vencimento do pacote deve ser uma data válida',
        ];
    }
}
