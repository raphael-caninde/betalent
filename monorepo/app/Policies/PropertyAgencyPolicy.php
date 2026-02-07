<?php

namespace App\Policies;

use Illuminate\Auth\Access\Response;
use App\Models\PropertyAgency;
use App\Models\User;

class PropertyAgencyPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->checkPermissionTo('view-any PropertyAgency');
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, PropertyAgency $propertyagency): bool
    {
        return $user->checkPermissionTo('view PropertyAgency');
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->checkPermissionTo('create PropertyAgency');
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, PropertyAgency $propertyagency): bool
    {
        return $user->checkPermissionTo('update PropertyAgency');
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, PropertyAgency $propertyagency): bool
    {
        return $user->checkPermissionTo('delete PropertyAgency');
    }

    /**
     * Determine whether the user can delete any models.
     */
    public function deleteAny(User $user): bool
    {
        return $user->checkPermissionTo('delete-any PropertyAgency');
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, PropertyAgency $propertyagency): bool
    {
        return $user->checkPermissionTo('restore PropertyAgency');
    }

    /**
     * Determine whether the user can restore any models.
     */
    public function restoreAny(User $user): bool
    {
        return $user->checkPermissionTo('restore-any PropertyAgency');
    }

    /**
     * Determine whether the user can replicate the model.
     */
    public function replicate(User $user, PropertyAgency $propertyagency): bool
    {
        return $user->checkPermissionTo('replicate PropertyAgency');
    }

    /**
     * Determine whether the user can reorder the models.
     */
    public function reorder(User $user): bool
    {
        return $user->checkPermissionTo('reorder PropertyAgency');
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, PropertyAgency $propertyagency): bool
    {
        return $user->checkPermissionTo('force-delete PropertyAgency');
    }

    /**
     * Determine whether the user can permanently delete any models.
     */
    public function forceDeleteAny(User $user): bool
    {
        return $user->checkPermissionTo('force-delete-any PropertyAgency');
    }
}
