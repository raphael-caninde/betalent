<?php

namespace App\Traits;

use App\Enums\RolePersonEnum;
use App\Models\Person;
use Spatie\Permission\Models\Role;

trait PersonRoleManager
{
    protected function detachRole(Person $person, RolePersonEnum $role)
    {
        $roleModel = Role::where('name', $role->value)->first();
        
        if (!$person) {
            throw new \Exception('Pessoa não encontrada.');
        }

        $person->roles()->detach($roleModel->id);
    }
}