<?php

namespace App\Policies;

use Illuminate\Auth\Access\Response;
use App\Models\Enterprise;
use App\Models\User;

class EnterprisePolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->checkPermissionTo('view-any Enterprise');
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Enterprise $enterprise): bool
    {
        return $user->checkPermissionTo('view Enterprise');
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->checkPermissionTo('create Enterprise');
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Enterprise $enterprise): bool
    {
        return $user->checkPermissionTo('update Enterprise');
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Enterprise $enterprise): bool
    {
        return $user->checkPermissionTo('delete Enterprise');
    }

    /**
     * Determine whether the user can delete any models.
     */
    public function deleteAny(User $user): bool
    {
        return $user->checkPermissionTo('delete-any Enterprise');
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, Enterprise $enterprise): bool
    {
        return $user->checkPermissionTo('restore Enterprise');
    }

    /**
     * Determine whether the user can restore any models.
     */
    public function restoreAny(User $user): bool
    {
        return $user->checkPermissionTo('restore-any Enterprise');
    }

    /**
     * Determine whether the user can replicate the model.
     */
    public function replicate(User $user, Enterprise $enterprise): bool
    {
        return $user->checkPermissionTo('replicate Enterprise');
    }

    /**
     * Determine whether the user can reorder the models.
     */
    public function reorder(User $user): bool
    {
        return $user->checkPermissionTo('reorder Enterprise');
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, Enterprise $enterprise): bool
    {
        return $user->checkPermissionTo('force-delete Enterprise');
    }

    /**
     * Determine whether the user can permanently delete any models.
     */
    public function forceDeleteAny(User $user): bool
    {
        return $user->checkPermissionTo('force-delete-any Enterprise');
    }
}
