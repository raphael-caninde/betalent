<?php

namespace App\Http\Requests;

use App\Enums\Patients\PatientCountryEnum;
use App\Enums\Patients\Settings\Appointment\{Recurrence as AppointmentRecurrence, Weekday};
use App\Enums\Patients\Settings\Payment\{Recurrence as PaymentRecurrence, RecurrenceCycle as PaymentCycle};
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule; // Importe a classe Rule para regras mais complexas

class PatientStoreRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        // Geralmente true se o usuário já estiver autenticado.
        // Você pode adicionar lógicas mais complexas aqui se necessário.
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        // As regras agora usam notação de ponto para corresponder à estrutura do formulário Vue/Inertia
        return [
            // --- Dados do Paciente (Passo 1) ---
            'patient_data.name'      => 'required|string|min:3|max:255',
            'patient_data.birthdate' => 'required|string|regex:/^\d{2}\/\d{2}\/\d{4}$/',
            'patient_data.country'   => ['required', 'string', Rule::enum(PatientCountryEnum::class)],
            'patient_data.phone'     => 'required|string|unique:patients,phone', // É uma boa prática especificar a coluna
            'patient_data.email'     => 'nullable|email|max:255|unique:patients,email',

            // --- Configurações da Sessão (Passo 2) ---
            'appointment_settings.weekday'          => ['required', 'string', Rule::enum(Weekday::class)],
            'appointment_settings.time'             => 'required|date_format:H:i',
            'appointment_settings.recurrence'       => ['required', 'string', Rule::enum(AppointmentRecurrence::class)],
            'appointment_settings.send_reminder'    => 'nullable|boolean',
            'appointment_settings.send_reminder_at' => ['required_if:appointment_settings.send_reminder,true', 'nullable'],

            // --- Configurações de Pagamento (Passo 3) ---
            'payment_settings.price'            => 'required|numeric|min:0.00',
            'payment_settings.recurrence'       => ['required', 'string', Rule::enum(PaymentRecurrence::class)], // Adicione outras opções se houver
            'payment_settings.recurrence_cycle' => [
                Rule::requiredIf($this->payment_settings['recurrence'] == PaymentRecurrence::PACKAGE_OF_APPOINTMENTS->value),
                Rule::enum(PaymentCycle::class),
                'nullable',
            ],
            'payment_settings.recurrence_duration' => [
                Rule::requiredIf($this->payment_settings["recurrence_cycle"] == PaymentCycle::NUMBER_OF_APPOINTMENTS->value),
                'numeric',
                'nullable',
                'min:2',
            ],
            'payment_settings.send_billing'    => 'nullable|boolean',
            'payment_settings.send_billing_at' => ['required_if:payment_settings.send_billing,true', 'nullable'],
            'payment_settings.billing_date' => 'nullable'
        ];
    }

    /**
     * Get the custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        // As chaves das mensagens também devem usar a notação de ponto
        return [
            'patient_data.name.required'      => 'O nome do paciente é obrigatório.',
            'patient_data.name.min'           => 'O nome do paciente deve ter pelo menos 3 caracteres.',
            'patient_data.birthdate.required' => 'A data de nascimento é obrigatória.',
            'patient_data.birthdate.regex'    => 'A data de nascimento deve estar no formato DD/MM/AAAA.',
            'patient_data.country.required'   => 'A seleção do país é obrigatória.',
            'patient_data.country.in'         => 'Selecione um país válido.',
            'patient_data.phone.required'     => 'O telefone é obrigatório.',
            'patient_data.phone.unique'       => 'Já existe um paciente cadastrado com este telefone.',
            'patient_data.email.email'        => 'Forneça um endereço de e-mail válido.',
            'patient_data.email.unique'       => 'Já existe um paciente cadastrado com este e-mail.',

            'appointment_settings.weekday.required'             => 'O dia da semana da sessão é obrigatório.',
            'appointment_settings.time.required'                => 'O horário da sessão é obrigatório.',
            'appointment_settings.time.date_format'             => 'O formato do horário deve ser HH:mm.',
            'appointment_settings.send_reminder_at.required_if' => 'É necessário definir quando enviar o lembrete de presença.',

            'payment_settings.price.required'          => 'O valor da sessão é obrigatório.',
            'payment_settings.price.numeric'           => 'O valor da sessão deve ser um número.',
            'payment_settings.price.min'               => 'O valor da sessão deve ser maior que zero.',
            'payment_settings.recurrence_duration.min' => 'Aqui precisa ser pelo menos à cada 2 sessões...',
        ];
    }
}
