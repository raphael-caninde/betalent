<?php

namespace App\Policies;

use Illuminate\Auth\Access\Response;
use App\Models\CompositionTrail;
use App\Models\User;

class CompositionTrailPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->checkPermissionTo('view-any CompositionTrail');
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, CompositionTrail $compositiontrail): bool
    {
        return $user->checkPermissionTo('view CompositionTrail');
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->checkPermissionTo('create CompositionTrail');
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, CompositionTrail $compositiontrail): bool
    {
        return $user->checkPermissionTo('update CompositionTrail');
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, CompositionTrail $compositiontrail): bool
    {
        return $user->checkPermissionTo('delete CompositionTrail');
    }

    /**
     * Determine whether the user can delete any models.
     */
    public function deleteAny(User $user): bool
    {
        return $user->checkPermissionTo('delete-any CompositionTrail');
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, CompositionTrail $compositiontrail): bool
    {
        return $user->checkPermissionTo('restore CompositionTrail');
    }

    /**
     * Determine whether the user can restore any models.
     */
    public function restoreAny(User $user): bool
    {
        return $user->checkPermissionTo('restore-any CompositionTrail');
    }

    /**
     * Determine whether the user can replicate the model.
     */
    public function replicate(User $user, CompositionTrail $compositiontrail): bool
    {
        return $user->checkPermissionTo('replicate CompositionTrail');
    }

    /**
     * Determine whether the user can reorder the models.
     */
    public function reorder(User $user): bool
    {
        return $user->checkPermissionTo('reorder CompositionTrail');
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, CompositionTrail $compositiontrail): bool
    {
        return $user->checkPermissionTo('force-delete CompositionTrail');
    }

    /**
     * Determine whether the user can permanently delete any models.
     */
    public function forceDeleteAny(User $user): bool
    {
        return $user->checkPermissionTo('force-delete-any CompositionTrail');
    }
}
