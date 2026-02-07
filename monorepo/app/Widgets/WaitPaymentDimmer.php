<?php

namespace App\Widgets;

use App\Models\Trail;
use TCG\Voyager\Widgets\BaseDimmer;

class WaitPaymentDimmer extends BaseDimmer
{
    /**
     * The configuration array.
     *
     * @var array
     */
    protected $config = [];

    /**
     * Treat this method as a controller action.
     * Return view() or other content to display.
     */
    public function run()
    {
        $trail = Trail::where('user_id', auth()->user()->id)
            ->with(['ticket' => function ($query) {
                $query->whereNotNull('gateway_id')->orderByDesc('created_at');
            }])
            ->first();

        return view('vendor.voyager.dimmers.wait-payment-dimmer', array_merge($this->config, [
            'title' => 'Aguardando Pagamento',
            'tickets' => $trail->ticket ?? [],
            'image' => voyager_asset('images/widget-backgrounds/02.jpg'),
            'button' => [
                'text' => 'Trilha',
                'link' => '#', //route('voyager.companies.index'),
            ],
        ]));
    }

    /**
     * Determine if the widget should be displayed.
     *
     * @return bool
     */
    public function shouldBeDisplayed()
    {
        return auth()->user()->hasPermission('dashboard_wait_payment');
    }
}
