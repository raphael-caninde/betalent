<?php

namespace App\Policies;

use Illuminate\Auth\Access\Response;
use App\Models\Split;
use App\Models\User;

class SplitPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->checkPermissionTo('view-any Split');
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Split $split): bool
    {
        return $user->checkPermissionTo('view Split');
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->checkPermissionTo('create Split');
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Split $split): bool
    {
        return $user->checkPermissionTo('update Split');
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Split $split): bool
    {
        return $user->checkPermissionTo('delete Split');
    }

    /**
     * Determine whether the user can delete any models.
     */
    public function deleteAny(User $user): bool
    {
        return $user->checkPermissionTo('delete-any Split');
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, Split $split): bool
    {
        return $user->checkPermissionTo('restore Split');
    }

    /**
     * Determine whether the user can restore any models.
     */
    public function restoreAny(User $user): bool
    {
        return $user->checkPermissionTo('restore-any Split');
    }

    /**
     * Determine whether the user can replicate the model.
     */
    public function replicate(User $user, Split $split): bool
    {
        return $user->checkPermissionTo('replicate Split');
    }

    /**
     * Determine whether the user can reorder the models.
     */
    public function reorder(User $user): bool
    {
        return $user->checkPermissionTo('reorder Split');
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, Split $split): bool
    {
        return $user->checkPermissionTo('force-delete Split');
    }

    /**
     * Determine whether the user can permanently delete any models.
     */
    public function forceDeleteAny(User $user): bool
    {
        return $user->checkPermissionTo('force-delete-any Split');
    }
}
