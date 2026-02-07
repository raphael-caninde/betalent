<?php

namespace App\Http\Middleware;

use App\Models\Simulation;
use Closure;
use Illuminate\Http\Request;

class CheckSimulationMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        $simulation = Simulation::where('slug', $request->slug)->first();

        if (! $simulation) {
            return redirect(route('site'));
        }

        return $next($request);
    }
}
