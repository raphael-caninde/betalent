<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class VerifyWebhookToken
{
    public function handle(Request $request, Closure $next): Response
    {
        // $token = $request->input('hub_verify_token');
        $token = $request->route('token');

        if (!$token) {
            Log::channel('whatsapp_webhook')->error('Token ausente', ['token' => $token]);

            return response()->json(['error' => 'Token ausente'], 403);
        }

        if ($token !== config('services.whatsapp.webhook_secret_token')) {
            Log::channel('whatsapp_webhook')->error('Token inválido', ['token' => $token]);

            return response()->json(['error' => 'Token inválido'], 403);
        }

        return $next($request);
    }
}
