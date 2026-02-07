<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class CpfExistsRoleValid implements ValidationRule
{

    protected $model;
    protected $role;


    /**
     * Criar uma nova instância da regra de validação.
     *
     * @param string $model
     * @return void
     */
    public function __construct(string $model, $role)
    {
        $this->model = $model;
        $this->role = $role;
        

    }

    /**
     * Run the validation rule.
     *
     * @param  \Closure(string): \Illuminate\Translation\PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {

        $query = $this->model::with('roles')->where('cpf', $value);

        $model = $query->first();
        if($model){
            if ($model->roles->contains('name', $this->role)) {
                $fail('Já existe CPF cadastrado com essa função');
            }
        }
    }
}
