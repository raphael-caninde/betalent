<?php

namespace App\Policies;

use Illuminate\Auth\Access\Response;
use App\Models\ClientSimulationHistory;
use App\Models\User;

class ClientSimulationHistoryPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->checkPermissionTo('view-any ClientSimulationHistory');
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, ClientSimulationHistory $clientsimulationhistory): bool
    {
        return $user->checkPermissionTo('view ClientSimulationHistory');
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->checkPermissionTo('create ClientSimulationHistory');
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, ClientSimulationHistory $clientsimulationhistory): bool
    {
        return $user->checkPermissionTo('update ClientSimulationHistory');
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, ClientSimulationHistory $clientsimulationhistory): bool
    {
        return $user->checkPermissionTo('delete ClientSimulationHistory');
    }

    /**
     * Determine whether the user can delete any models.
     */
    public function deleteAny(User $user): bool
    {
        return $user->checkPermissionTo('delete-any ClientSimulationHistory');
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, ClientSimulationHistory $clientsimulationhistory): bool
    {
        return $user->checkPermissionTo('restore ClientSimulationHistory');
    }

    /**
     * Determine whether the user can restore any models.
     */
    public function restoreAny(User $user): bool
    {
        return $user->checkPermissionTo('restore-any ClientSimulationHistory');
    }

    /**
     * Determine whether the user can replicate the model.
     */
    public function replicate(User $user, ClientSimulationHistory $clientsimulationhistory): bool
    {
        return $user->checkPermissionTo('replicate ClientSimulationHistory');
    }

    /**
     * Determine whether the user can reorder the models.
     */
    public function reorder(User $user): bool
    {
        return $user->checkPermissionTo('reorder ClientSimulationHistory');
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, ClientSimulationHistory $clientsimulationhistory): bool
    {
        return $user->checkPermissionTo('force-delete ClientSimulationHistory');
    }

    /**
     * Determine whether the user can permanently delete any models.
     */
    public function forceDeleteAny(User $user): bool
    {
        return $user->checkPermissionTo('force-delete-any ClientSimulationHistory');
    }
}
