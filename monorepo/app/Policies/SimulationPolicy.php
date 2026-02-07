<?php

namespace App\Policies;

use Illuminate\Auth\Access\Response;
use App\Models\Simulation;
use App\Models\User;

class SimulationPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->checkPermissionTo('view-any Simulation');
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Simulation $simulation): bool
    {
        return $user->checkPermissionTo('view Simulation');
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->checkPermissionTo('create Simulation');
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Simulation $simulation): bool
    {
        return $user->checkPermissionTo('update Simulation');
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Simulation $simulation): bool
    {
        return $user->checkPermissionTo('delete Simulation');
    }

    /**
     * Determine whether the user can delete any models.
     */
    public function deleteAny(User $user): bool
    {
        return $user->checkPermissionTo('delete-any Simulation');
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, Simulation $simulation): bool
    {
        return $user->checkPermissionTo('restore Simulation');
    }

    /**
     * Determine whether the user can restore any models.
     */
    public function restoreAny(User $user): bool
    {
        return $user->checkPermissionTo('restore-any Simulation');
    }

    /**
     * Determine whether the user can replicate the model.
     */
    public function replicate(User $user, Simulation $simulation): bool
    {
        return $user->checkPermissionTo('replicate Simulation');
    }

    /**
     * Determine whether the user can reorder the models.
     */
    public function reorder(User $user): bool
    {
        return $user->checkPermissionTo('reorder Simulation');
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, Simulation $simulation): bool
    {
        return $user->checkPermissionTo('force-delete Simulation');
    }

    /**
     * Determine whether the user can permanently delete any models.
     */
    public function forceDeleteAny(User $user): bool
    {
        return $user->checkPermissionTo('force-delete-any Simulation');
    }
}
