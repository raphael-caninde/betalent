<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class PatientUpdateRequest extends FormRequest
{
    public $user;

    public function __construct()
    {
        $this->user = Auth::user();
    }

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
        $this_patient_id = (int) last(explode('/', $this->url()));

        return [
            'name'           => ['required', 'min:3'],
            'birthdate'      => ['nullable', 'regex:/^\d{2}\/\d{2}\/\d{4}$/'],
            'cpf'            => ['nullable', 'string', 'max:11', 'min:11'],
            'email'          => ['nullable', 'email', Rule::unique('patients', 'email')->ignore($this_patient_id)],
            'phone'          => ['required', Rule::unique('patients', 'phone')->ignore($this_patient_id)],
            'country'        => ['required', 'string'],
            'state'          => ['nullable', 'string'],
            'city'           => ['nullable', 'string'],
            'completed_data' => ['required', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'phone.unique'    => 'Já existe um paciente cadastrado com esse telefone.',
            'email.unique'    => 'Já existe um paciente cadastrado com esse e-mail.',
            'birthdate.regex' => 'A data de nascimento deve estar no formato DD/MM/AAAA.',
            // ...
        ];
    }

    protected function prepareForValidation(): void
    {
        $completedData = !empty($this->birthdate) || !empty($this->cpf) || !empty($this->city) || !empty($this->state);

        $this->merge([
            'cpf'            => $this->getSanitizedDocument(),
            'user_id'        => auth()->id(),
            'completed_data' => $completedData,
        ]);
    }

    private function getSanitizedDocument(): ?string
    {
        return $this->cpf ? preg_replace('/\D/', '', $this->cpf) : null;
    }

}
