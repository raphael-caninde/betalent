<?php

namespace App\Widgets;

use TCG\Voyager\Widgets\BaseDimmer;

class ContactDimmer extends BaseDimmer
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
        return view('voyager::dimmer', array_merge($this->config, [
            'icon'   => 'voyager-bubble',
            'title'  => "Contato",
            'text'   => 'Em caso de dúvida entre em contato conosco!',
            'button' => [
                'text' => 'WhatsApp',
                'link' => '#',
            ],
            'image' => voyager_asset('images/widget-backgrounds/02.jpg'),
        ]));
    }

    /**
     * Determine if the widget should be displayed.
     *
     * @return bool
     */
    public function shouldBeDisplayed()
    {
        return auth()->user()->hasPermission('dashboard_contact');
    }
}
