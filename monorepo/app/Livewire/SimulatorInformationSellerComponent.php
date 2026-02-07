<?php

namespace App\Livewire;

use App\Models\Simulation;
use App\Services\TrailSimulator\TrailSimulatorServiceContract;
use App\Traits\Money;
use Livewire\Component;

class SimulatorInformationSellerComponent extends Component
{
    protected string $view = 'livewire.simulator-information-seller-component';

    public $data = [];

    public $shortCode;

    private TrailSimulatorServiceContract $trailService;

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
        $projectedValue = $this->trailService->getTrailManagementValueByProjectedValue($this->data['property_value_projected']);
        $defaultCommission = $this->trailService->getTrailDefaultCommission($this->data['property_value_projected'], $this->data['installments']);

        $totalBalloons = Money::convertStringToFloat($this->data['balloons_value']);
        
        $this->data = array_merge($this->data, ['propertyValueProjected' => $this->formatToString($this->data['property_value_projected'])]);
        $this->data = array_merge($this->data, ['totalMonthlyToSeller' => $this->formatToString(Money::convertStringToFloat($this->data['installment_value']) * $this->data['installments'])]);
        $this->data = array_merge($this->data, ['valueToFinance' => $this->formatToString($this->data['property_value_projected'] * (1 - config('trail.parameters.percentage_entry_value')))]);
        $this->data = array_merge($this->data, ['monthlySellerValue' => Money::convertStringToFloat($this->data['installment_value']) - $projectedValue - $defaultCommission]);
        $this->data = array_merge($this->data, ['totalOnlyInInstallments' => round($this->data['monthlySellerValue'], 2)  * $this->data['installments']]);
        $this->data = array_merge($this->data, ['totalSellerReceiptOnTrail' => $this->formatToString($this->data['totalOnlyInInstallments'] + $totalBalloons)]);
        $this->data = array_merge($this->data, ['totalReceiptBySeller' => $this->formatToString(Money::convertStringToFloat($this->data['valueToFinance']) + Money::convertStringToFloat($this->data['totalSellerReceiptOnTrail']))]);
        $this->data = array_merge($this->data, ['linkToSimulate' => route('simulator.internal') . '?q=' . request('slug')]);
    }

    public function render()
    {
        return view($this->view, ['data' => $this->data])
            ->layout('components.site.template.external-simulator');
    }

    private function formatToString(float $value): string
    {
        return number_format($value, 2, ',', '.');
    }

    public function generatePropose()
    {
        $this->redirect(route('simulator.seller.details', $this->shortCode));
    }
}
