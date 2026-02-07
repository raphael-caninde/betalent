<?php

declare(strict_types = 1);

namespace App\Http\Requests;

use App\Enums\Tools\AuraCalendar\CalendarEventStatusEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;

class UpdateSessionPaymentStatusRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        // Check if user is authenticated
        if (!Auth::check()) {
            return false;
        }

        $event = $this->route('event');

        if (!$event) {
            return false;
        }

        return $event->user_id === Auth::id();
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'status' => 'required|boolean',
        ];
    }

    /**
     * Get custom error messages for validation rules.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'status.required' => 'O status é obrigatório.',
            'status.boolean'  => 'O status deve ser verdadeiro ou falso.',
        ];
    }

    /**
     * Configure the validator instance.
     */
    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $event = $this->route('event');

            if ($event && $event->status === CalendarEventStatusEnum::CANCELED) {
                $validator->errors()->add(
                    'event',
                    'Não é possível atualizar o status de pagamento para uma sessão cancelada.'
                );
            }
        });
    }
}
