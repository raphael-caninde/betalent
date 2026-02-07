<?php

namespace App\Http\Controllers;

use App\Http\Requests\UserPreferencesStore;
use App\Models\User;
use App\Services\Tools\Notification\NotificationServiceInterface;
use App\Services\User\{UserServiceInterface};
use App\Traits\CacheableTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Auth, Log};

class UserController extends Controller
{
    use CacheableTrait;

    public function __construct(
        protected UserServiceInterface $userService,
        protected NotificationServiceInterface $notificationService,
    ) {
    }

    public function updatePreferences(UserPreferencesStore $request, User $user)
    {
        $this->userService->updatePreferences($request, $user);
        $this->notificationService->setNotifications($user->id);
        $this->cleanCache();
    }

    public function updateConnectGoogleCalendarLater(User $user)
    {
        $this->userService->updateConnectGoogleCalendarLater($user);
        $this->cleanCache();
    }

    public function updateCalendarTheme(Request $request, User $user)
    {
        $user->update($request->all());
        $this->cleanCache();
    }

    public function updateFinanceSettings(Request $request, User $user)
    {
        $user->update($request->all());
        $this->cleanCache();
    }

    public function updatePaymentWithAi(Request $request, User $user)
    {

        try {
            $validated = $request->validate([
                'finance_auto_approve_payments' => 'required|boolean',
                'finance_settings_defined'      => 'required|boolean',
            ]);

            $user->finance_auto_approve_payments = $validated['finance_auto_approve_payments'];
            $user->finance_settings_defined      = $validated['finance_settings_defined'];

            if ($user->save()) {
                $this->cleanCache();

                return redirect()->route('finances.index')->with('success', 'Configurações de finanças atualizadas com sucesso');
            }

            return redirect()->route('finances.index')->with('error', 'Erro ao atualizar configurações de finanças');

        } catch (\Exception $e) {
            Log::error($e->getMessage());

            return redirect()->back()->with('error', 'Erro ao atualizar configurações de finanças');
        }
    }

    public function cleanCache()
    {
        $key = $this->getCacheKeyUserWithRelationships(Auth::id());
        $this->forgetCache($key);
    }
}
