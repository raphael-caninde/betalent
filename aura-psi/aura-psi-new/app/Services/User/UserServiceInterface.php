<?php

declare(strict_types = 1);

namespace App\Services\User;

use App\Http\Requests\UserPreferencesStore;
use App\Models\User;
use Illuminate\Http\Request;

interface UserServiceInterface
{
    public function all();
    public function find(int|string $id): ?User;
    public function update(array $request, User $user): bool;
    public function updatePreferences(UserPreferencesStore $request, User $user);
    public function getCustomerCode(int|string $user_id);
    public function userWithPatientsAndAppointments();
    public function userWithPatientsAndFinances();
    public function updatePaymentWithAi(Request $request);
    public function updateConnectGoogleCalendarLater(User $user);
}
