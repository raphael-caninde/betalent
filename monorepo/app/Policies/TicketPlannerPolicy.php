<?php

namespace App\Policies;

use Illuminate\Auth\Access\Response;
use App\Models\TicketPlanner;
use App\Models\User;

class TicketPlannerPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->checkPermissionTo('view-any TicketPlanner');
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, TicketPlanner $ticketplanner): bool
    {
        return $user->checkPermissionTo('view TicketPlanner');
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->checkPermissionTo('create TicketPlanner');
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, TicketPlanner $ticketplanner): bool
    {
        return $user->checkPermissionTo('update TicketPlanner');
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, TicketPlanner $ticketplanner): bool
    {
        return $user->checkPermissionTo('delete TicketPlanner');
    }

    /**
     * Determine whether the user can delete any models.
     */
    public function deleteAny(User $user): bool
    {
        return $user->checkPermissionTo('delete-any TicketPlanner');
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, TicketPlanner $ticketplanner): bool
    {
        return $user->checkPermissionTo('restore TicketPlanner');
    }

    /**
     * Determine whether the user can restore any models.
     */
    public function restoreAny(User $user): bool
    {
        return $user->checkPermissionTo('restore-any TicketPlanner');
    }

    /**
     * Determine whether the user can replicate the model.
     */
    public function replicate(User $user, TicketPlanner $ticketplanner): bool
    {
        return $user->checkPermissionTo('replicate TicketPlanner');
    }

    /**
     * Determine whether the user can reorder the models.
     */
    public function reorder(User $user): bool
    {
        return $user->checkPermissionTo('reorder TicketPlanner');
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, TicketPlanner $ticketplanner): bool
    {
        return $user->checkPermissionTo('force-delete TicketPlanner');
    }

    /**
     * Determine whether the user can permanently delete any models.
     */
    public function forceDeleteAny(User $user): bool
    {
        return $user->checkPermissionTo('force-delete-any TicketPlanner');
    }
}
