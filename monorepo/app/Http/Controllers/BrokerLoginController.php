<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use App\Models\Person;

class BrokerLoginController extends Controller
{
    public function create()
    {
        return view('site.broker-login');
    }

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $person = Person::where('email', $credentials['email'])->first();

        if (!$person || !Hash::check($credentials['password'], $person->password)) {
            return back()->withErrors([
                'email' => 'Email ou senha inválidos.',
            ])->withInput($request->except('password'));
        }

        session(['broker_id' => $person->id, 'broker_logged_in' => true]);

        return redirect()->intended(route('site.broker-panel'));
    }

    public function logout(Request $request)
    {
        session()->forget(['broker_id', 'broker_logged_in']);
        session()->invalidate();
        session()->regenerateToken();

        return redirect()->route('site.broker-login');
    }
}
