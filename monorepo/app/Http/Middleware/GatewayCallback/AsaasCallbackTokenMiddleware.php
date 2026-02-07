<?php

namespace App\Http\Middleware\GatewayCallback;

use App\Enums\TicketGateway;
use App\Traits\ResponseJson;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AsaasCallbackTokenMiddleware
{
    use ResponseJson;
    /**
     * Handle an incoming request.
     *
     * @param Request $request
     * @param  Closure  $next
     * @return mixed
     */
    public function handle(Request $request, Closure $next): mixed
    {
        if ($request->header('asaas-access-token') != config('gateway.asaas.webhook_token')) {
            return self::responseJson(['message' => __('messages.unauthorized')], Response::HTTP_UNAUTHORIZED);
        }

        $request->merge(['gateway' => TicketGateway::asaas->value]);

        return $next($request);
    }
}
