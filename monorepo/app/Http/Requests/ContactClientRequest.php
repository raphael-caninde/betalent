<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ContactClientRequest extends FormRequest
{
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
            'value_act' => 'nullable|numeric',
            'monthly_installment' => 'required|numeric',
        ];
    }
}
