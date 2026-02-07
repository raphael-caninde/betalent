<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class CheckSubscriptionOrTrial
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (!Auth::check()) {
            return redirect()->route('login');
        }

        $user = Auth::user();

        if ($user->hasActiveOldSubscription()) {
            return $next($request);
        }

        $plans = config('aura.plans');
        foreach ($plans as $plan) {
            if ($user->subscription($plan['product_id'])) {
                $subscription = $user->subscription($plan['product_id']);
                if ($subscription->active()) {
                    return $next($request);
                }
            }
        }

        if ($user->trial_ends_at && now()->lessThan($user->trial_ends_at)) {
            return $next($request);
        }

        return redirect()->route('myapps.index')
            ->with('warning', 'Seu período de teste expirou. Escolha um plano para continuar usando o sistema.');
    }
}
