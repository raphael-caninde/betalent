<?php

namespace App\Rules;

use App\Enums\RolePersonEnum;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class EmailAlreadyExists implements ValidationRule
{
    protected $model;
    protected $role;

    /**
     * Criar uma nova instância da regra de validação.
     *
     * @param string $model
     * @return void
     */
    public function __construct(string $model, string $role)
    {
        $this->model = $model;
        $this->role = $role;
    }

   /**
     * Run the validation rule.
     *
     * @param  \Closure(string): \Illuminate\Translation\PotentiallyTranslatedString  $fail
     */
    public function validate($attribute, $value, Closure $fail): void
    {

        $query = $this->model::with('roles')->where('email', $value);

        $model = $query->first();

        if($model){

            if (!$model->roles->contains('name', $this->role) || $this->role === RolePersonEnum::SPOUSE->value) {
                return ;   
            }
            if ($model->exists()) {
                $fail('Este email já está cadastrado.');
            }
        }
        
    }
}
 