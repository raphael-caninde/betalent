<?php

namespace App\Http\Controllers;

use App\Models\{User};
use App\Traits\CacheableTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Auth, DB, Log};
use Inertia\Inertia;

class SubscriptionController extends Controller
{
    use CacheableTrait;

    protected array $plans;

    protected $has_new_subscription = null;

    protected $onTrial = false;

    protected $hasExpiredTrial = false;

    public function __construct()
    {
        $this->plans = config('aura.plans');
    }

    /**
     * Exibe a página de assinaturas
     *
     */
    public function index()
    {
        //pega o id do usuário logado
        $user_id = Auth::id();

        //pega o usuário
        $user = User::with('subscriptions')->find($user_id);

        //verifica se o usuário tem uma assinatura antiga ativa
        $has_old_subscription = $user->old_subscriptions();

        //se tiver assinatura antiga, passa para a view se não tiver, passa null
        $old_subscription = null;

        if ($has_old_subscription) {
            $old_subscription = $has_old_subscription->latest()->first();
        }

        //verifica se o usuário tem a nova assinatura e define as variaveis
        $this->hasNewSubscription($user);

        // Pega o plano atual do usuário
        $currentPlan = $this->getCurrentUserPlan($user);

        return Inertia::render('Subscriptions/Index', [
            'plans'                => $this->plans,
            'old_subscription'     => $old_subscription,
            'onGenericTrial'       => $user->onGenericTrial(),
            'trialDaysLeft'        => $user->trialDaysLeft(),
            'user'                 => $user,
            'currentPlan'          => $currentPlan
        ]);
    }

    /**
     * Cria a assinatura
     *
     * @param Request $request
     */
    public function checkout(Request $request)
    {
        DB::beginTransaction();

        try {

            $user_id = Auth::id();

            $user = User::find($user_id);

            //valida os dados do formulário
            $validated = $request->validate([
                'anualy_plan'      => 'required|boolean',
                'old_subscription' => 'nullable|array',
                'plan'             => 'required|array',
            ]);

            //pega o numero de dias de trial
            $trials_days = (int) config('aura.trial_days');

            //pega o id do produto
            $product_id = $validated['plan']['product_id'];

            //verifica se o plano é anual ou mensal para pegar o price_id correto
            if ($validated['anualy_plan']) {
                $price_id = $validated['plan']['yearly']['price_id'];
            } else {
                $price_id = $validated['plan']['monthly']['price_id'];
            }

            // Cria a assinatura
            $checkout = $user->newSubscription($product_id, $price_id);

            if (!$validated['old_subscription']) {
                $checkout->trialDays($trials_days);
            }

            $response = $checkout->checkout([
                'success_url' => route('dashboard'),
                'cancel_url'  => route('myapps.index'),
            ]);

            DB::commit();

            //redireciona para a url de checkout
            return Inertia::location($response->url); /**@phpstan-ignore-line */

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Erro ao criar a assinatura', [
                'user_id' => Auth::id(),
                'file'    => __FILE__,
                'line'    => __LINE__,
                'error'   => $e->getMessage(),
            ]);

            // return redirect()->back()->withErrors($e->getMessage(), 'error');
            return redirect()->back()->withErrors(['message' => 'Oops! Ocorreu um erro ao criar a assinatura, se o problema persistir, entre em contato com o suporte.'], 'error');
        }
    }

    /**
     * Verifica se o usuário tem uma assinatura nova
     *
     * @param User $user
     * @return void
     */
    public function hasNewSubscription($user)
    {
        foreach ($this->plans as $plan) {
            if ($user->subscription($plan['product_id'])) {
                $subscription = $user->subscription($plan['product_id']);

                // Você precisa consultar o Price via Stripe para pegar o product_id
                \Stripe\Stripe::setApiKey(config('services.stripe.api_key'));

                // $price = \Stripe\Price::retrieve($subscription->stripe_price);
                $stripe_response = \Stripe\Price::retrieve($subscription->stripe_price);
                $productId       = $stripe_response->product;

                if ($productId == $plan['product_id']) {
                    // Deleta assinatura antiga, se houver
                    if ($user->old_subscriptions()->latest()->first()) {
                        $this->deleteOldSubscription(
                            $user->old_subscriptions()->latest()->first()
                        );
                    }

                    $this->onTrial         = $user->onTrial($subscription->type);
                    $this->hasExpiredTrial = $user->hasExpiredTrial($subscription->type);

                    // Aqui, a recorrência está na Stripe Price 'month' ou 'year'
                    $recorrencia = $stripe_response->recurring->interval; /**@phpstan-ignore-line */
                    $price       = 0;

                    switch ($recorrencia) {
                        case 'month':
                            $price = $plan['monthly']['price'];

                            break;
                        case 'year':
                            $price = $plan['yearly']['price'];
                    }

                    $this->has_new_subscription = [
                        'product_id'    => $plan['product_id'],
                        'name'          => $plan['name'],
                        'price'         => $price,
                        'recurrence'    => $recorrencia,
                        'status'        => $subscription->stripe_status,
                        'trial_ends_at' => $subscription->trial_ends_at,
                        'ends_at'       => $subscription->ends_at,
                    ];

                    break; // para sair dos dois foreach
                }
            }
        }
    }

    /**
     * Deleta a assinatura antiga
     *
     */
    public function deleteOldSubscription($old_subscription)
    {

        if (!$old_subscription) {
            Log::error('Assinatura não encontrada', [
                'user_id'          => Auth::id(),
                'old_subscription' => $old_subscription,
                'file'             => __FILE__,
                'line'             => __LINE__,
            ]);

            return redirect()->back()->withErrors(['message' => 'Oops! Ocorreu um erro ao deletar a assinatura antiga, se o problema persistir, entre em contato com o suporte.'], 'error');
        }

        $old_subscription->delete();

    }

    /**
     * Redireciona para o portal de cobrança
     *
     */
    public function billingPortal()
    {
        $user = Auth::user();

        return Inertia::location($user->redirectToBillingPortal(route('myapps.index')));
    }

    public function startTrial(Request $request)
    {
        $user = Auth::user();

        if ($user->trial_ends_at || $user->hasActiveOldSubscription() || $this->hasAnyActiveSubscription($user)) {
            return redirect()->back()->withErrors(['message' => 'Você já utilizou o período de teste ou possui uma assinatura ativa.'], 'error');
        }

        DB::beginTransaction();

        try {
            $trialDays = (int) config('aura.trial_days', 7);
            $user->trial_ends_at = now()->addDays($trialDays);
            $user->save();

            DB::commit();

            return redirect()->route('dashboard')->with('success', 'Período de teste iniciado! Você tem ' . $trialDays . ' dias para testar gratuitamente.');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Erro ao iniciar trial', [
                'user_id' => Auth::id(),
                'error' => $e->getMessage(),
            ]);

            return redirect()->back()->withErrors(['message' => 'Erro ao iniciar período de teste. Tente novamente.'], 'error');
        }
    }

    private function hasAnyActiveSubscription($user): bool
    {
        foreach ($this->plans as $plan) {
            if ($user->subscription($plan['product_id'])) {
                return true;
            }
        }
        return false;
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
