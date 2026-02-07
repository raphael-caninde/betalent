<?php

namespace App\Scopes;

use Illuminate\Database\Eloquent\{Builder, Model, Scope};
use Illuminate\Support\Facades\Auth;

class UserScope implements Scope
{
    public function apply(Builder $builder, Model $model)
    {
        //$builder->where($model->getTable() . '.user_id', Auth::id());
        if (Auth::check()) { // Aplica apenas se houver um usuário autenticado
            $builder->where($model->getTable() . '.user_id', Auth::id());
        }
    }
}
