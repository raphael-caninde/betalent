<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SimulatorRequest extends FormRequest
{
    protected function prepareForValidation()
    {
        $this->merge([
            'monthly_income' => str_replace(',', '.', str_replace('.', '', $this->monthly_income)),
            'act_value' => (isset($this->act_value)) ? str_replace(',', '.', str_replace('.', '', $this->act_value)) : null,
            'balloon_value' => (isset($this->balloon_value)) ? str_replace(',', '.', str_replace('.', '', $this->balloon_value)) : null,
        ]);
    }

    /**
     * Determine if the user is authorized to make this request.
     *
     * @return bool
     */
    public function authorize()
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, mixed>
     */
    public function rules()
    {
        return [
            'name' => 'required|max:200|min:3',
            'phone' => 'required|max:200|min:3',
            'monthly_income' => 'required|max:200|min:3',
            'installment_number' => 'required|integer',
            'act_value' => 'nullable|max:200|min:3',
            'balloon_total' => 'required|integer',
            'balloon_value' => [Rule::requiredIf(function () {
                return $this->balloon_total > 0;
            })],
        ];
    }
}
