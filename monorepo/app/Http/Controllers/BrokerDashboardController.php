<?php

namespace App\Http\Controllers;

use App\Models\Captur;
use App\Models\Person;
use App\Models\Company;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class BrokerDashboardController extends Controller
{
    public function create()
    {
        $currentBroker = $this->currentBroker();

        if (!$currentBroker) {
            abort(401, 'Usuário não autenticado');
        }

        $company = Company::where('responsible_id', $currentBroker->id)->first();
        $isResponsible = (bool) $company;

        if (!$company) {
            $captur = Captur::where('people_id', $currentBroker->id)->first();

            if ($captur) {
                $company = Company::find($captur->company_id);
            }
        }

        if (!$company) {
            abort(404, 'Empresa não encontrada para este corretor');
        }

        if ($isResponsible) {
            $properties = $company->properties()
                ->with(['enterprise', 'address', 'broker'])
                ->orderBy('created_at', 'desc')
                ->get();
        } else {
            $properties = $company->properties()
                ->where('broker_id', $currentBroker->id)
                ->with(['enterprise', 'address'])
                ->orderBy('created_at', 'desc')
                ->get();
        }

        $allBrokers = $isResponsible ? $company->allBrokers() : collect([]);

        $companyDisplayName = $company->display_name;

        $profileImageUrl = $currentBroker->getFirstMediaUrl('profile');

        return view('site.broker-panel', compact(
            'companyDisplayName',
            'company',
            'properties',
            'allBrokers',
            'profileImageUrl',
            'isResponsible'
        ));
    }

    public function store(Request $request)
    {
        $currentBroker = $this->currentBroker();

        if (!$currentBroker) {
            return response()->json(['error' => 'Usuário não autenticado'], 401);
        }

        $request->validate([
            'profile_image' => 'required|image|mimes:jpeg,png,jpg|max:4096'
        ]);

        $currentBroker->clearMediaCollection('profile');

        $currentBroker->addMedia($request->file('profile_image'))->toMediaCollection('profile');

        return response()->json([
            'success' => true,
            'url' => $currentBroker->getFirstMediaUrl('profile')
        ]);
    }

    public function changePassword(Request $request)
    {
        $currentBroker = $this->currentBroker();

        if (!$currentBroker) {
            return redirect()->back()->with('password_error', 'Usuário não autenticado');
        }

        $request->validate([
            'current_password' => 'required|string',
            'new_password' => 'required|string|min:8|confirmed',
            'new_password_confirmation' => 'required|string',
        ], [
            'current_password.required' => 'A senha atual é obrigatória',
            'new_password.required' => 'A nova senha é obrigatória',
            'new_password.min' => 'A nova senha deve ter no mínimo 8 caracteres',
            'new_password.confirmed' => 'A confirmação da senha não corresponde',
            'new_password_confirmation.required' => 'A confirmação da senha é obrigatória',
        ]);

        if (!Hash::check($request->current_password, $currentBroker->password)) {
            return redirect()->back()
                ->with('password_error', 'A senha atual está incorreta')
                ->withInput();
        }

        if (Hash::check($request->new_password, $currentBroker->password)) {
            return redirect()->back()
                ->with('password_error', 'A nova senha deve ser diferente da senha atual')
                ->withInput();
        }

        $currentBroker->password = Hash::make($request->new_password);
        $currentBroker->save();

        return redirect()->back()->with('password_success', 'Senha alterada com sucesso!');
    }

    private function currentBroker(): ?Person
    {
        if (session('broker_logged_in') && session('broker_id')) {
            return Person::find(session('broker_id'));
        }
        return null;
    }
}
