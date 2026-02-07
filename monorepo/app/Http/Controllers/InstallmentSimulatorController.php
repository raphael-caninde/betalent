<?php

namespace App\Http\Controllers;

use App\Models\Simulation;
use App\Traits\Money;

class InstallmentSimulatorController extends Controller
{
    public function client(string $slug)
    {
        $simulation = Simulation::where('slug', $slug)->first();
        $data = [
            'property_value' => $simulation->property_value,
            'act_value' => $simulation->act_value,
            'balloons_value' => $simulation->balloons_value,
            'to_financial_value' => $this->getToFinancialValue($simulation->property_value_projected)
        ];

        $installmentsTable = [];
        $count = 0;

        for ($i = 0; $i < $simulation->installments; $i++) {
            $paymentDate = $this->getPaymentDate($i + 1);
            $balloonValue = '-';
            $count++;

            if ($simulation->balloons !== 0 && $count === ($simulation->installments / $simulation->balloons)) {
                $balloonValue = $this->formatToMoney($simulation->balloons_value) / $simulation->balloons;
                $count = 0;
            }

            $installmentsTable[] = [
                'key' => $i + 1,
                'value' => number_format(Money::rawStringToDecimal($simulation->installment_value), 2, ',', '.'),
                'monthly_value' => $this->getMonthlyValue(Money::rawStringToDecimal($simulation->installment_value), $balloonValue),
                'payment_date' => $paymentDate,
                'balloon_value' => $this->formatBalloonValue($balloonValue)
            ];
        }

        return view('site.simulator.client-simulation', compact('simulation', 'installmentsTable', 'data'));
    }

    public function seller(string $slug)
    {
        $simulation = Simulation::where('slug', $slug)->first();
        $data = [
            'property_value' => $simulation->property_value,
            'balloons_value' => $simulation->balloons_value,
            'property_value_projected' => number_format($simulation->property_value_projected, 2, ',', '.'),
            'prevision_financial_value' => $this->getToFinancialValue($simulation->property_value_projected),
        ];

        $installmentsTable = [];
        $count = 0;
        $totalValue = 0;

        for ($i = 0; $i < $simulation->installments; $i++) {
            $paymentDate = $this->getPaymentDate($i + 1);
            $balloonValue = '-';
            $count++;

            if ($simulation->balloons !== 0 && $count === ($simulation->installments / $simulation->balloons)) {
                $balloonValue = $this->formatToMoney($simulation->balloons_value) / $simulation->balloons;
                $count = 0;
            }

            $monthlyValue = $this->getMonthlyValue(Money::rawStringToDecimal($simulation->seller_installment_value), $balloonValue);

            $installmentsTable[] = [
                'key' => $i + 1,
                'monthly_value' => $monthlyValue,
                'payment_date' => $paymentDate,
            ];

            $totalValue += $this->formatToMoney($monthlyValue);
        }

        $data['totalValueToReceipt'] = number_format($totalValue, '2', ',', '.');
        $data['totalToReceipt'] = number_format($this->formatToMoney($data['totalValueToReceipt']) + $this->formatToMoney($data['prevision_financial_value']), 2, ',', '.');

        return view('site.simulator.seller-simulation', compact('simulation', 'installmentsTable', 'data'));

    }

    private function getPaymentDate(int $month): string
    {
        return now()->firstOfMonth()
            ->addDays(9)
            ->addMonths($month)
            ->format('d/m/Y');
    }

    private function getMonthlyValue($installmentValue, $balloonValue): string
    {
        if (is_string($balloonValue)) {
            $balloonValue = 0;
        }

        return number_format($installmentValue + $balloonValue, 2, ',', '.');
    }

    private function formatBalloonValue(float|int|string $balloonValue): string
    {
        if (is_string($balloonValue)) {
            return $balloonValue;
        }

        return number_format($balloonValue, 2, ',', '.');
    }

    private function formatToMoney(string $money): string
    {
        return str_replace(array('.', ','), array('', '.'), $money);
    }

    private function getToFinancialValue($propertyValueProjected): string
    {
        return number_format($propertyValueProjected * 0.8, 2, ',', '.');
    }
}
