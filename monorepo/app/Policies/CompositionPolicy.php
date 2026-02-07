<?php

namespace App\Policies;

use Illuminate\Auth\Access\Response;
use App\Models\Composition;
use App\Models\User;

class CompositionPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->checkPermissionTo('view-any Composition');
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Composition $composition): bool
    {
        return $user->checkPermissionTo('view Composition');
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->checkPermissionTo('create Composition');
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Composition $composition): bool
    {
        return $user->checkPermissionTo('update Composition');
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Composition $composition): bool
    {
        return $user->checkPermissionTo('delete Composition');
    }

    /**
     * Determine whether the user can delete any models.
     */
    public function deleteAny(User $user): bool
    {
        return $user->checkPermissionTo('delete-any Composition');
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, Composition $composition): bool
    {
        return $user->checkPermissionTo('restore Composition');
    }

    /**
     * Determine whether the user can restore any models.
     */
    public function restoreAny(User $user): bool
    {
        return $user->checkPermissionTo('restore-any Composition');
    }

    /**
     * Determine whether the user can replicate the model.
     */
    public function replicate(User $user, Composition $composition): bool
    {
        return $user->checkPermissionTo('replicate Composition');
    }

    /**
     * Determine whether the user can reorder the models.
     */
    public function reorder(User $user): bool
    {
        return $user->checkPermissionTo('reorder Composition');
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, Composition $composition): bool
    {
        return $user->checkPermissionTo('force-delete Composition');
    }

    /**
     * Determine whether the user can permanently delete any models.
     */
    public function forceDeleteAny(User $user): bool
    {
        return $user->checkPermissionTo('force-delete-any Composition');
    }
}
