<?php

namespace App\Livewire;

use App\Models\Simulation;
use App\Services\TrailSimulator\TrailSimulatorServiceContract;
use App\Traits\Money;
use Livewire\Component;

class SimulatorDetailsSellerComponent extends Component
{
    protected string $view = 'livewire.simulator-details-seller-component';

    public $data = [];

    public array $installmentTable = [];

    public function render()
    {
        return view($this->view, ['data' => $this->data])
            ->layout('components.site.template.external-simulator');
    }

    public function boot(
        TrailSimulatorServiceContract $trailSimulatorServiceContract
    ): void {
        $this->trailService = $trailSimulatorServiceContract;
    }

    public function mount(): void
    {
        $simulation = Simulation::where('slug', request('slug'))->first()->toArray();
        $this->shortCode = request('slug');

        $this->data = $simulation;

        $totalBalloons =  Money::convertStringToFloat($this->data['balloons_value']);

        $valueMonthlyToSeller = Money::convertStringToFloat($this->data['installment_value'])
            - $this->trailService->getTrailManagementValueByProjectedValue($this->data['property_value_projected'])
            - $this->trailService->getTrailDefaultCommission($this->data['property_value_projected'], $this->data['installments']);

        $this->data = array_merge($this->data, ['propertyValueProjected' => $this->formatToString($this->data['property_value_projected'])]);

        $projectedValue = $this->trailService->getTrailManagementValueByProjectedValue($this->data['property_value_projected']);
        $defaultCommission = $this->trailService->getTrailDefaultCommission($this->data['property_value_projected'], $this->data['installments']);

        $this->data = array_merge($this->data, ['valueToFinance' => $this->formatToString($this->data['property_value_projected'] * (1 - config('trail.parameters.percentage_entry_value')))]);
        $this->data = array_merge($this->data, ['valueMonthlyToSeller' => $this->formatToString($valueMonthlyToSeller)]);

        $this->data = array_merge($this->data, ['monthlySellerValue' => Money::convertStringToFloat($this->data['installment_value']) - $projectedValue - $defaultCommission]);
        $this->data = array_merge($this->data, ['totalOnlyInInstallments' => round($this->data['monthlySellerValue'], 2) * $this->data['installments']]);
        $this->data = array_merge($this->data, ['totalSellerReceiptOnTrail' => $this->formatToString($this->data['totalOnlyInInstallments'] + $totalBalloons)]);
        $this->data = array_merge($this->data, ['totalReceiptBySeller' => $this->formatToString(Money::convertStringToFloat($this->data['valueToFinance']) + Money::convertStringToFloat($this->data['totalSellerReceiptOnTrail']))]);

        $this->data = array_merge($this->data, ['linkToSimulate' => route('simulator') . '?q=' . request('slug')]);
        $this->data = array_merge($this->data, ['externalMessage' => "Olá! Gostaria de atendimento para a seguinte simulação: " . route('simulator.client.details', $this->shortCode)]);

        $this->installmentTable = $this->mountTrailTable($simulation);
    }

    private function mountTrailTable(array $simulation): array
    {
        $installmentsTable = [];
        $count = 0;

        for ($i = 0; $i < $simulation['installments']; $i++) {
            $paymentDate = $this->getPaymentDate($i + 1);
            $balloonValue = '-';
            $count++;
           
            if ($simulation['balloons'] !== 0 && $count == round($simulation['installments'] / $simulation['balloons'])) {
                $balloonValue = $this->formatToMoney($simulation['balloons_value']) / $simulation['balloons'];

                $count = 0;
            }

            $installmentsTable[] = [
                'key' => $i + 1,
                'value' => $this->data['valueMonthlyToSeller'],
                'monthly_value' => $this->getMonthlyValue($this->data['valueMonthlyToSeller'],  $balloonValue),
                'payment_date' => $paymentDate,
                'balloon_value' => $this->formatBalloonValue($balloonValue)
            ];
        }

      
        return $installmentsTable;
    }

    private function formatToString(float $value): string
    {
        return number_format($value, 2, ',', '.');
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
        $installmentValue = Money::normalizeToFloat($installmentValue);
        $balloonValue = Money::normalizeToFloat($balloonValue);

        return number_format($installmentValue + $balloonValue, 2, ',', '.');
    }

    private function formatBalloonValue(float|int|string $balloonValue): string
    {
        if (is_string($balloonValue)) {
            return $balloonValue;
        }

        return number_format($balloonValue, 2, ',', '.');
    }

    private function getIndividualBalloonValue(float $balloonsValue, int $balloons): float|int
    {
        if ($balloons == 0) {
            return 0;
        }

        return $balloonsValue / $balloons;
    }


    private function formatToMoney(string $money): string
    {
        return str_replace(array('.', ','), array('', '.'), $money);
    }

}
