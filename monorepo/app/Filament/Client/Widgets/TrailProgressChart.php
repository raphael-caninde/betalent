<?php

namespace App\Filament\Client\Widgets;

use App\Enums\TicketStatusEnum;
use App\Models\Ticket;
use App\Models\Trail;
use App\Services\Trail\TrailService;
use Filament\Widgets\ChartWidget;

class TrailProgressChart extends ChartWidget
{
    protected static ?string $heading = 'Progresso';
    protected static ?string $maxHeight = '300px';
    protected const PERCENTAGE_ENTRY_VALUE = 0.2;

    protected function getData(): array
    {
        $trail = Trail::whereClientId(auth('client')->user()->id)->first();

        $totalEntryPropertyValue = $trail['property']->projected_value * self::PERCENTAGE_ENTRY_VALUE;

        $totalTicketPayment = Ticket::whereHas('trail', function ($q) {
            $q->whereClientId(auth('client')->user()->id);
        })
            ->whereStatus(TicketStatusEnum::CONFIRMED->value)
            ->sum('value');

        return [
            'datasets' => [
                [
                    'showLine' => false,
                    'label' => 'Progresso',
                    'data' => [
                        $totalTicketPayment,
                        $totalEntryPropertyValue - $totalTicketPayment
                    ],
                    'backgroundColor' => [
                        'rgb(0, 194, 0)',
                        'rgb(245, 208, 254)',
                    ],
                ],
            ],
            'labels' => ['Pago', 'Pendente'],

        ];
    }

    protected function getOptions(): array
    {
        return [
            'plugins' => [
                'legend' => [
                    'display' => false,
                ],
            ],
            'scales' => [
                'y' => [
                    'display' => false,
                    'ticks' => [
                        'display' => false,
                    ]
                ],
                'x' => [
                    'ticks' => [
                        'display' => false,
                    ]
                ]
            ]
        ];
    }

    protected function getType(): string
    {
        return 'doughnut';
    }
}
