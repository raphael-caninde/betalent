<?php

namespace App\Widgets;

use App\Models\TicketType;
use App\Models\Trail;
use Carbon\Carbon;
use TCG\Voyager\Widgets\BaseDimmer;

class MyTrailDimmer extends BaseDimmer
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
                $query->where('ticket_type_id', TicketType::INSTALMENTS_ID)->orderByDesc('created_at')->first();
            }])
            ->first();

        return view('vendor.voyager.dimmers.my-track-dimmer', array_merge($this->config, [
            'title' => 'Minha Trilha',
            'act' => 'R$ '. number_format($trail->value_paid, 2),
            'installment' => "R$ " . number_format($trail->ticket[0]->value ?? 0, 2),
            'duration' => $trail->installments .' meses',
            'end_track' => Carbon::parse($trail->ticket[0]->duo_date ?? now())->translatedFormat('F \de Y'),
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
        $trail = Trail::select('id')->where('user_id', auth()->user()->id)->first();
        $id = $trail->id ?? null;
        return (bool) $id;
    }
}
