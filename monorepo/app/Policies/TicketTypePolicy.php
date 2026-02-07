<?php

namespace App\Policies;

use Illuminate\Auth\Access\Response;
use App\Models\TicketType;
use App\Models\User;

class TicketTypePolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->checkPermissionTo('view-any TicketType');
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, TicketType $tickettype): bool
    {
        return $user->checkPermissionTo('view TicketType');
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->checkPermissionTo('create TicketType');
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, TicketType $tickettype): bool
    {
        return $user->checkPermissionTo('update TicketType');
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, TicketType $tickettype): bool
    {
        return $user->checkPermissionTo('delete TicketType');
    }

    /**
     * Determine whether the user can delete any models.
     */
    public function deleteAny(User $user): bool
    {
        return $user->checkPermissionTo('delete-any TicketType');
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, TicketType $tickettype): bool
    {
        return $user->checkPermissionTo('restore TicketType');
    }

    /**
     * Determine whether the user can restore any models.
     */
    public function restoreAny(User $user): bool
    {
        return $user->checkPermissionTo('restore-any TicketType');
    }

    /**
     * Determine whether the user can replicate the model.
     */
    public function replicate(User $user, TicketType $tickettype): bool
    {
        return $user->checkPermissionTo('replicate TicketType');
    }

    /**
     * Determine whether the user can reorder the models.
     */
    public function reorder(User $user): bool
    {
        return $user->checkPermissionTo('reorder TicketType');
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, TicketType $tickettype): bool
    {
        return $user->checkPermissionTo('force-delete TicketType');
    }

    /**
     * Determine whether the user can permanently delete any models.
     */
    public function forceDeleteAny(User $user): bool
    {
        return $user->checkPermissionTo('force-delete-any TicketType');
    }
}
