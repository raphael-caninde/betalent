<?php

namespace App\Policies;

use Illuminate\Auth\Access\Response;
use App\Models\FinancialAccount;
use App\Models\User;

class FinancialAccountPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->checkPermissionTo('view-any FinancialAccount');
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, FinancialAccount $financialaccount): bool
    {
        return $user->checkPermissionTo('view FinancialAccount');
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->checkPermissionTo('create FinancialAccount');
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, FinancialAccount $financialaccount): bool
    {
        return $user->checkPermissionTo('update FinancialAccount');
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, FinancialAccount $financialaccount): bool
    {
        return $user->checkPermissionTo('delete FinancialAccount');
    }

    /**
     * Determine whether the user can delete any models.
     */
    public function deleteAny(User $user): bool
    {
        return $user->checkPermissionTo('delete-any FinancialAccount');
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, FinancialAccount $financialaccount): bool
    {
        return $user->checkPermissionTo('restore FinancialAccount');
    }

    /**
     * Determine whether the user can restore any models.
     */
    public function restoreAny(User $user): bool
    {
        return $user->checkPermissionTo('restore-any FinancialAccount');
    }

    /**
     * Determine whether the user can replicate the model.
     */
    public function replicate(User $user, FinancialAccount $financialaccount): bool
    {
        return $user->checkPermissionTo('replicate FinancialAccount');
    }

    /**
     * Determine whether the user can reorder the models.
     */
    public function reorder(User $user): bool
    {
        return $user->checkPermissionTo('reorder FinancialAccount');
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, FinancialAccount $financialaccount): bool
    {
        return $user->checkPermissionTo('force-delete FinancialAccount');
    }

    /**
     * Determine whether the user can permanently delete any models.
     */
    public function forceDeleteAny(User $user): bool
    {
        return $user->checkPermissionTo('force-delete-any FinancialAccount');
    }
}
