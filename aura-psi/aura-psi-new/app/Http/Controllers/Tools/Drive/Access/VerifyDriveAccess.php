<?php

namespace App\Http\Controllers\Tools\Drive\Access;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Hash, RateLimiter};
use Illuminate\Support\Facades\{Auth, Cache};

class VerifyDriveAccess extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(Request $request)
    {
        $validateData = $request->validate([
            'password' => 'required|string',
        ]);

        $user         = Auth::user();
        $userId       = $user->id;
        $rateLimitKey = "send-document_access:{$userId}";
        $maxAttempts  = 4;

        if ($this->isRateLimited($rateLimitKey, $maxAttempts)) {
            $seconds = RateLimiter::availableIn($rateLimitKey);

            return $this->createRateLimitErrorResponse($seconds);
        }

        RateLimiter::increment($rateLimitKey);

        if ($this->isPasswordValid($validateData['password'], $user->access_password)) {
            $this->grantDocumentAccess($userId);

            return redirect()->route('tool.drive.index');
        }

        return redirect()->back()->withErrors(['password' => 'Senha inválida']);
    }

    /**
     * Verifica se o usuário excedeu o limite de tentativas
     *
     * @param string $key
     * @param int $maxAttempts
     * @return bool
     */
    private function isRateLimited(string $key, int $maxAttempts): bool
    {
        return RateLimiter::tooManyAttempts($key, $maxAttempts);
    }

    /**
     * Cria resposta de erro para limite de tentativas excedido
     *
     * @param int $seconds
     * @return \Illuminate\Http\RedirectResponse
     */
    private function createRateLimitErrorResponse(int $seconds)
    {
        return redirect()->back()->withErrors([
            'password' => "Você atingiu o limite de tentativas. Tente novamente em {$seconds} segundos.",
        ]);
    }

    /**
     * Verifica se a senha fornecida é válida
     *
     * @param string $providedPassword
     * @param string $userPassword
     * @return bool
     */
    private function isPasswordValid(string $providedPassword, string $userPassword): bool
    {
        return Hash::check($providedPassword, $userPassword);
    }

    /**
     * Concede acesso aos documentos armazenando no cache
     *
     * @param int $userId
     * @return void
     */
    private function grantDocumentAccess(int $userId): void
    {
        Cache::put("document_access_{$userId}", true);
    }
}
