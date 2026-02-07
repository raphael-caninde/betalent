<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class LandingPageController extends Controller
{
    public function index()
    {
        return Inertia::render('Landing/Index');
    }

    public function pricing()
    {
        $user = Auth::user();
        $user_subs = null;
        $genericTrial = false;
        $currentPlan = null;
        $trialDays = null;
        $old_subscription = null;

        if ($user) {
            $user_subs = User::with('subscriptions')->find($user->id);
            $genericTrial = $user_subs->onGenericTrial();
            $trialDays = $user_subs->trialDaysLeft();
            $currentPlan = $this->getCurrentUserPlan($user_subs);

            $has_old_subscription = $user->old_subscriptions();

            if ($has_old_subscription) {
                $old_subscription = $has_old_subscription->latest()->first();
            }
        }

        $stripe_plans = config('aura.plans');

        return Inertia::render('Landing/Pricing', [
            'plans' => $stripe_plans,
            'user' => $user_subs,
            'onGenericTrial' => $genericTrial,
            'currentPlan' => $currentPlan,
            'trialDaysLeft' => $trialDays,
            'oldSubscription' => $old_subscription
        ]);
    }

    public function contact()
    {
        return Inertia::render('Landing/Contact');
    }

    public function downloadApp()
    {
        return Inertia::render('Landing/DownloadApp');
    }

    public function privacy()
    {
        return Inertia::render('Landing/Privacy');
    }

    private function getCurrentUserPlan($user)
    {
        if (!$user->subscriptions || $user->subscriptions->isEmpty()) {
            return null;
        }

        $activeSubscription = $user->subscriptions
            ->where('stripe_status', 'active')
            ->sortByDesc('created_at')
            ->first();

        if (!$activeSubscription) {
            return null;
        }

        $stripePrice = $activeSubscription->stripe_price;

        $monthlyPriceId = env('STRIPE_DEFAULT_MONTHLY_PRICE_ID');
        $yearlyPriceId = env('STRIPE_DEFAULT_YEARLY_PRICE_ID');

        if ($stripePrice === $monthlyPriceId) {
            return [
                'key' => 'monthly',
                'name' => 'Agilidade',
                'billing_cycle' => 'monthly',
                'price' => env('STRIPE_DEFAULT_MONTHLY_PRICE'),
                'price_id' => $monthlyPriceId,
                'subscription_id' => $activeSubscription->id,
                'stripe_status' => $activeSubscription->stripe_status,
                'trial_ends_at' => $activeSubscription->trial_ends_at,
                'ends_at' => $activeSubscription->ends_at,
            ];
        }

        if ($stripePrice === $yearlyPriceId) {
            return [
                'key' => 'yearly',
                'name' => 'Agilidade',
                'billing_cycle' => 'yearly',
                'price' => env('STRIPE_DEFAULT_YEARLY_PRICE'),
                'price_id' => $yearlyPriceId,
                'subscription_id' => $activeSubscription->id,
                'stripe_status' => $activeSubscription->stripe_status,
                'trial_ends_at' => $activeSubscription->trial_ends_at,
                'ends_at' => $activeSubscription->ends_at,
            ];
        }

        return [
            'key' => 'unknown',
            'name' => 'Plano Personalizado',
            'billing_cycle' => 'unknown',
            'price' => null,
            'price_id' => $stripePrice,
            'subscription_id' => $activeSubscription->id,
            'stripe_status' => $activeSubscription->stripe_status,
            'trial_ends_at' => $activeSubscription->trial_ends_at,
            'ends_at' => $activeSubscription->ends_at,
        ];
    }
}
