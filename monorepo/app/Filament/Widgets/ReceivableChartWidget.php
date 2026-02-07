<?php

namespace App\Filament\Widgets;

use App\Enums\TicketStatusEnum;
use App\Models\Ticket;
use Filament\Widgets\ChartWidget;
use Illuminate\Support\Facades\DB;

class ReceivableChartWidget extends ChartWidget
{
    protected static ?string $heading = 'Total a receber';

    protected static ?int $sort = 2;

    protected function getType(): string
    {
        return 'line';
    }

    protected function getData(): array
    {
        $totalSum = [];
        $dateAll = [];
        foreach ($this->getOfferData() as $date => $total) {
            $totalSum[] = $total;
            $dateAll[] = now()->parse($date)->format('d/m/Y');
        }
        return [
            'datasets' => [
                [
                    'label' => 'Valor',
                    'data' => $totalSum,
                    'fill' => 'start',
                ],
            ],
            'labels' => $dateAll,
        ];
    }

    private function getOfferData(): array
    {
        return Ticket::select(DB::raw('DATE(due_date) as date'), DB::raw('sum(value) as total'))
            ->whereStatus(TicketStatusEnum::PENDING->value)
            ->groupBy('date')
            ->orderBy('date')
            ->pluck('total', 'date')
            ->all();
    }
}
