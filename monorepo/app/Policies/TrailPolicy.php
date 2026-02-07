<?php

namespace App\Policies;

use Illuminate\Auth\Access\Response;
use App\Models\Trail;
use App\Models\User;

class TrailPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->checkPermissionTo('view-any Trail');
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Trail $trail): bool
    {
        return $user->checkPermissionTo('view Trail');
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->checkPermissionTo('create Trail');
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Trail $trail): bool
    {
        return $user->checkPermissionTo('update Trail');
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Trail $trail): bool
    {
        return $user->checkPermissionTo('delete Trail');
    }

    /**
     * Determine whether the user can delete any models.
     */
    public function deleteAny(User $user): bool
    {
        return $user->checkPermissionTo('delete-any Trail');
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, Trail $trail): bool
    {
        return $user->checkPermissionTo('restore Trail');
    }

    /**
     * Determine whether the user can restore any models.
     */
    public function restoreAny(User $user): bool
    {
        return $user->checkPermissionTo('restore-any Trail');
    }

    /**
     * Determine whether the user can replicate the model.
     */
    public function replicate(User $user, Trail $trail): bool
    {
        return $user->checkPermissionTo('replicate Trail');
    }

    /**
     * Determine whether the user can reorder the models.
     */
    public function reorder(User $user): bool
    {
        return $user->checkPermissionTo('reorder Trail');
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, Trail $trail): bool
    {
        return $user->checkPermissionTo('force-delete Trail');
    }

    /**
     * Determine whether the user can permanently delete any models.
     */
    public function forceDeleteAny(User $user): bool
    {
        return $user->checkPermissionTo('force-delete-any Trail');
    }
}
