<?php

namespace App\Filament\Widgets;

use App\Enums\SplitMethodEnum;
use App\Enums\SplitStatusEnum;
use App\Models\Split;
use App\Models\Ticket;
use Filament\Widgets\StatsOverviewWidget as BaseWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class TotalWidget extends BaseWidget
{
    protected static ?int $sort = 0;

    protected function getStats(): array
    {
        $payedTotal = $this->getPayedData();
        $total = $this->getData();

        return [
            Stat::make('Valores Pagos do Mês', 'R$ ' . $payedTotal['payed'] . ' / R$ ' . $payedTotal['total_month'])
                ->descriptionIcon($total['balance_month']['icon'])
                ->color($total['balance_month']['color']),
            Stat::make('Saldo do mês', 'R$ ' . $total['balance_month']['value'])
                ->descriptionIcon($total['balance_month']['icon'])
                ->color($total['balance_month']['color']),
        ];
    }

    private function getData(): array
    {
        return [
            'balance_month' => $this->getMonthBalance(),
            'balance_month_paid' => $this->getMonthBalancePaid(),
        ];
    }


    private function getPayedData()
    {
        return [
            'total_month' => number_format($this->getTotalMonth(), '2', ',', '.'),
            'payed' => number_format($this->getConcludedPayments(), '2', ',', '.'),
        ];

    }

    private function getMonthBalance(): array
    {
        $total = Split::whereMethod(SplitMethodEnum::INTERNAL->value)
            ->whereBetween('created_at', [now()->firstOfMonth(), now()->endOfMonth()])
            ->sum('value');
        return [
            'value' => number_format($total, 2),
            'icon' => $total > 0 ? 'heroicon-m-arrow-trending-up' : 'heroicon-m-arrow-trending-down',
            'color' => $total > 0 ? 'success' : 'danger'
        ];
    }

    private function getMonthBalancePaid(): array
    {
        $total = Split::whereMethod(SplitMethodEnum::PIX->value)
            ->whereStatus(SplitStatusEnum::CONFIRMED->value)
            ->whereBetween('created_at', [now()->firstOfMonth(), now()->endOfMonth()])
            ->sum('value');
        return [
            'value' => number_format($total, 2),
            'icon' => $total > 0 ? 'heroicon-m-arrow-trending-up' : 'heroicon-m-arrow-trending-down',
            'color' => $total > 0 ? 'success' : 'danger'
        ];
    }

    private function getTotalMonth()
    {
        return Ticket::where('due_date', date('Y-m-10'))
            ->whereNotNull('payment_url')
            ->sum('value');
    }

    private function getConcludedPayments()
    {
        return Ticket::where('due_date', date('Y-m-10'))
            ->where('status', 'confirmed')
            ->sum('value');
    }
}
