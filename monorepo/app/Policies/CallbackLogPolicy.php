<?php

namespace App\Policies;

use Illuminate\Auth\Access\Response;
use App\Models\CallbackLog;
use App\Models\User;

class CallbackLogPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->checkPermissionTo('view-any CallbackLog');
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, CallbackLog $callbacklog): bool
    {
        return $user->checkPermissionTo('view CallbackLog');
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->checkPermissionTo('create CallbackLog');
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, CallbackLog $callbacklog): bool
    {
        return $user->checkPermissionTo('update CallbackLog');
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, CallbackLog $callbacklog): bool
    {
        return $user->checkPermissionTo('delete CallbackLog');
    }

    /**
     * Determine whether the user can delete any models.
     */
    public function deleteAny(User $user): bool
    {
        return $user->checkPermissionTo('delete-any CallbackLog');
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, CallbackLog $callbacklog): bool
    {
        return $user->checkPermissionTo('restore CallbackLog');
    }

    /**
     * Determine whether the user can restore any models.
     */
    public function restoreAny(User $user): bool
    {
        return $user->checkPermissionTo('restore-any CallbackLog');
    }

    /**
     * Determine whether the user can replicate the model.
     */
    public function replicate(User $user, CallbackLog $callbacklog): bool
    {
        return $user->checkPermissionTo('replicate CallbackLog');
    }

    /**
     * Determine whether the user can reorder the models.
     */
    public function reorder(User $user): bool
    {
        return $user->checkPermissionTo('reorder CallbackLog');
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, CallbackLog $callbacklog): bool
    {
        return $user->checkPermissionTo('force-delete CallbackLog');
    }

    /**
     * Determine whether the user can permanently delete any models.
     */
    public function forceDeleteAny(User $user): bool
    {
        return $user->checkPermissionTo('force-delete-any CallbackLog');
    }
}
