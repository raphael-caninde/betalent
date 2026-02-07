<?php

namespace App\Http\Controllers;

use App\Models\Person;
use App\Services\OneSignal\OneSignalEmailService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Cache;

class PasswordResetController extends Controller
{
    protected $oneSignalService;

    public function __construct(OneSignalEmailService $oneSignalService)
    {
        $this->oneSignalService = $oneSignalService;
    }

    public function showForgotPasswordForm()
    {
        return view('site.forgot-password');
    }

    public function sendResetToken(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
        ], [
            'email.required' => 'O email é obrigatório',
            'email.email' => 'Digite um email válido',
        ]);

        $person = Person::where('email', $request->email)->first();

        if (!$person) {
            return back()->with('error', 'Email não encontrado em nossos registros');
        }

        $token = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        $cacheKey = 'password_reset_' . $request->email;
        Cache::put($cacheKey, $token, now()->addMinutes(10));

        $emailSent = $this->oneSignalService->sendPasswordResetEmail($request->email, $token);

        if (!$emailSent) {
            Cache::forget($cacheKey);
            return back()->with('error', 'Erro ao enviar email. Tente novamente mais tarde.');
        }

        return redirect()->route('password.verify-token')
            ->with('email', $request->email)
            ->with('success', 'Token enviado para seu email!');
    }

    public function showVerifyTokenForm()
    {
        if (!session('email')) {
            return redirect()->route('password.request');
        }

        return view('site.verify-token');
    }

    public function verifyToken(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'token' => 'required|string|size:6',
        ], [
            'token.required' => 'O código é obrigatório',
            'token.size' => 'O código deve ter 6 dígitos',
        ]);

        $cacheKey = 'password_reset_' . $request->email;
        $storedToken = Cache::get($cacheKey);

        if (!$storedToken) {
            return back()->with('error', 'Código expirado. Solicite um novo código.');
        }

        if ($storedToken !== $request->token) {
            return back()->with('error', 'Código inválido');
        }

        Cache::put($cacheKey . '_verified', true, now()->addMinutes(10));

        return redirect()->route('password.reset')
            ->with('email', $request->email)
            ->with('token', $request->token)
            ->with('success', 'Código verificado! Defina sua nova senha.');
    }

    public function showResetForm()
    {
        if (!session('email') || !session('token')) {
            return redirect()->route('password.request');
        }

        return view('site.reset-password');
    }

    public function resetPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'token' => 'required|string|size:6',
            'password' => 'required|string|min:8|confirmed',
            'password_confirmation' => 'required|string',
        ], [
            'password.required' => 'A senha é obrigatória',
            'password.min' => 'A senha deve ter no mínimo 8 caracteres',
            'password.confirmed' => 'A confirmação da senha não corresponde',
            'password_confirmation.required' => 'A confirmação da senha é obrigatória',
        ]);

        $cacheKey = 'password_reset_' . $request->email;
        $storedToken = Cache::get($cacheKey);
        $isVerified = Cache::get($cacheKey . '_verified');

        if (!$storedToken || !$isVerified || $storedToken !== $request->token) {
            return redirect()->route('password.request')
                ->with('error', 'Sessão expirada ou inválida. Solicite um novo código.');
        }

        $person = Person::where('email', $request->email)->first();

        if (!$person) {
            return back()->with('error', 'Usuário não encontrado');
        }

        $person->password = Hash::make($request->password);
        $person->save();

        Cache::forget($cacheKey);
        Cache::forget($cacheKey . '_verified');

        return redirect()->route('site.broker-login')
            ->with('success', 'Senha alterada com sucesso! Faça login com sua nova senha.');
    }
}
