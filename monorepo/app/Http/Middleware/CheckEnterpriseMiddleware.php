<?php

namespace App\Http\Middleware;

use App\Models\City;
use App\Models\Enterprise;
use Closure;
use Illuminate\Foundation\Application;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Redirector;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class CheckEnterpriseMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        //        $allowStates = "/^(ac|al|ap|am|ba|ce|df|es|go|ma|mt|ms|mg|pa|pb|pr|pe|pi|rj|rn|rs|ro|rr|sc|sp|se|to)$/i";
        $allowStates = "/^(rs)$/i";

        $allowCities = "/^(pelotas)$/i";

        if (! preg_match($allowStates, $request->state_slug)) {
            return $this->redirectUser();
        }

        if (! preg_match($allowCities, $request->city_slug)) {
            return $this->redirectUser();
        }

        $hasEnterprise = Enterprise::query()
                ->join('addresses', 'enterprises.address_id', '=', 'addresses.id')
                ->join('cities', 'addresses.city_id', '=', 'cities.id')
                ->where('cities.state', Str::lower($request->state_slug))
                ->where('cities.slug', Str::lower($request->city_slug))
                ->exists();

        if (! $hasEnterprise) {
            return $this->redirectUser();
        }

        return $next($request);
    }

    /**
     * @return RedirectResponse
     */
    private function redirectUser(): RedirectResponse
    {
        return redirect(route('site'));
    }
}
