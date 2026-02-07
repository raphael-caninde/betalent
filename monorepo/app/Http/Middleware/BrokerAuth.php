<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use App\Models\Person;

class BrokerAuth
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (!session('broker_logged_in') || !session('broker_id')) {
            return redirect()->route('site.broker-login')
                ->with('error', 'Você precisa estar logado para acessar esta página.');
        }

        $broker = Person::find(session('broker_id'));
        if (!$broker) {
            session()->forget(['broker_id', 'broker_logged_in']);
            return redirect()->route('site.broker-login')
                ->with('error', 'Sessão inválida. Faça login novamente.');
        }

        $request->attributes->set('broker', $broker);
        view()->share('currentBroker', $broker);

        return $next($request);
    }
}
