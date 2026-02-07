<?php

namespace App\Services\User;

use App\Http\Requests\UserPreferencesStore;
use App\Models\User;
use App\Traits\CacheableTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Auth, Log};

class UserService implements UserServiceInterface
{
    use CacheableTrait;

    public $user_id;

    public function __construct(

    ) {
        $this->user_id = Auth::id();
    }

    public function all()
    {
        $key   = $this->getCacheKeyUsersAll($this->user_id);
        $users = $this->rememberCache($key, null, function () {
            return User::withCount(['patients', 'appointments', 'finances'])
                ->withAggregate('subscriptions as sub_expires_at', 'expires_at')
                ->get();
        });

        return $users;
    }

    public function find(int|string $id): ?User
    {
        $user = User::find($id);

        if ($user) {
            return $user;
        }

        return null;
    }

    public function update(array $request, User $user): bool
    {
        $update = $user->update($request);
        $this->forgetCache($this->getCacheKeyUsersAll($this->user_id));

        return $update;
    }

    public function updatePreferences(UserPreferencesStore $request, User $user)
    {
        $data          = $request->all();
        $data['crp']   = $this->sanitizeCrpNumber($data['crp']);
        $data['phone'] = $this->sanitizePhoneNumber($data['phone']);
        $update        = $user->update($data);
        $this->forgetCache($this->getCacheKeyUsersAll($this->user_id));

        return $update;
    }

    public function updateConnectGoogleCalendarLater(User $user)
    {
        $user->connect_google_calendar_later = true;
        $user->save();
    }

    public static function sanitizePhoneNumber(string $phone): string
    {
        // Remove todos os caracteres que não sejam dígitos
        $phone = preg_replace('/\D/', '', $phone);

        return "{$phone}";
    }

    public static function sanitizeCrpNumber(string $crp): string
    {
        // Remove todos os caracteres que não sejam dígitos
        $crp = preg_replace('/\D/', '', $crp);

        return "{$crp}";
    }

    public function getCustomerCode(int|string $user_id)
    {
        return  User::select('id', 'customer')->where('id', $user_id)->first();

    }

    public function userWithPatientsAndAppointments()
    {
        $cacheKey = $this->getCacheKeyUserWithPatientsAndAppointments($this->user_id);

        return $this->rememberCache($cacheKey, 60, function () {
            return User::with(['patients' => function ($query) {
                $query->whereHas('appointments')  // Filtra apenas os pacientes que possuem agendamentos
                    ->with(['appointments' => function ($query) {
                        $query->orderBy('date', 'asc')   // Ordena por data
                            ->orderBy('start_time', 'asc') // Ordena por horário de início
                            ->orderBy('end_time', 'asc');   // Ordena por horário de término
                    }]);
            }])->find(Auth::id());

        });
    }

    public function userWithPatientsAndFinances()
    {
        $cacheKey = $this->getCacheKeyUserWithPatientsAndFinances($this->user_id);

        return $this->rememberCache($cacheKey, 60, function () {
            return User::with(['patients' => function ($query) {
                $query->whereHas('finances')  // Filtra apenas os pacientes que possuem agendamentos
                    ->with(['finances' => function ($query) {
                        $query->orderBy('date', 'asc');   // Ordena por data
                        //                    ->orderBy('start_time', 'asc') // Ordena por horário de início
                        //                    ->orderBy('end_time', 'asc');   // Ordena por horário de término
                    }]);
            }])->find(Auth::id());

        });
    }

    public function updatePaymentWithAi(Request $request)
    {

        try {
            $validated = $request->validate([
                'id'                            => 'required|exists:finances,id',
                'finance_auto_approve_payments' => 'required|boolean',
            ]);

            $user = $this->find($this->user_id);

            $user->finance_auto_approve_payments = $validated['finance_auto_approve_payments'];
            $user->save();

            return redirect()->back()->with('success', 'Configurações de finanças atualizadas com sucesso');

        } catch (\Exception $e) {
            Log::error($e->getMessage());

            return redirect()->back()->with('error', 'Erro ao atualizar configurações de finanças');
        }
    }
}
