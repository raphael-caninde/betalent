<?php

namespace App\Http\Middleware;

use App\Models\Alert;
use App\Traits\CacheableTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    use CacheableTrait;

    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): string|null
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user   = $request->user();
        $alerts = [];

        if ($user) {
            $cacheKey = $this->getCacheKeyAlerts($user->id);
            $alerts   = $this->getCache($cacheKey);

            if (!$alerts) {
                $alerts = Alert::where('user_id', $user->id)
                    ->where('is_read', false)
                    ->orderBy('created_at', 'desc')
                    ->get();

                $this->putCache($cacheKey, $alerts);
            }

            $hours_saved_with_aura_per_week = $user->hours_saved_with_aura_this_month() / 4;
            $cost_save_per_week             = ($user->value * $hours_saved_with_aura_per_week);
            $cost_save_per_week             = number_format($cost_save_per_week, 2, ',', '.');
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user,
            ],
            'previous'                       => fn () => URL::previous(),
            'whatsapp_aura_suporte'          => env('WHATSAPP_AURA_SUPORTE'),
            'hours_saved_with_aura_per_week' => $hours_saved_with_aura_per_week ?? 0,
            'cost_save_per_week'             => $cost_save_per_week ?? 0,
            'flash'                          => [
                'success' => fn () => $request->session()->get('success'),
                'error'   => fn () => $request->session()->get('error'),
                'message' => fn () => $request->session()->get('message'),
            ],
            'alerts' => $alerts,
        ];
    }
}
