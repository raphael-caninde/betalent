<?php

namespace App\Livewire;

use App\Models\Simulation;
use App\Services\TrailSimulator\TrailSimulatorServiceContract;
use App\Traits\Money;
use Livewire\Component;

class SimulatorInformationComponent extends Component
{
    use Money;
    protected string $view = 'livewire.simulator-information-component';

    public $data = [];
    private TrailSimulatorServiceContract $trailService;

    public string $shortCode;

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
      
        if($this->data['balloons'] !== 0 ){
            $balloonsIndividualValue = Money::convertStringToFloat($this->data['balloons_value']) / $this->data['balloons'];
        }else{
            $balloonsIndividualValue = Money::convertStringToFloat($this->data['balloons_value']); 
        }

        $this->data = array_merge($this->data, ['propertyValueProjected' => $this->formatToString($this->data['property_value_projected'])]);
        $this->data = array_merge($this->data, ['valueToBePayedOnTrail' => $this->formatToString($this->trailService->valueToBePayedOnTrail($this->data['property_value_projected']))]);
        $this->data = array_merge($this->data, ['totalBalloons' =>  $this->data['balloons_value']]);
        $this->data = array_merge($this->data, ['balloonsIndividualValue' => $this->formatToString( $balloonsIndividualValue)]);

        $totalBalloons = Money::convertStringToFloat($this->data['balloons_value']);
        $totalInInstallments = Money::convertStringToFloat($this->data['valueToBePayedOnTrail']) - $totalBalloons + ($this->data['installments'] * $this->trailService->getTrailManagementValueByProjectedValue($this->data['property_value_projected']));

        $this->data = array_merge($this->data, ['totalInInstallments' => $this->formatToString($totalInInstallments)]);
        $this->data = array_merge($this->data, ['installmentValue' => $this->formatToString($totalInInstallments / $this->data['installments'])]);
        $this->data = array_merge($this->data, ['totalPayedOnTrail' => $this->formatToString(Money::convertStringToFloat($this->data['totalInInstallments']) + Money::convertStringToFloat($this->data['totalBalloons']))]);
        $this->data = array_merge($this->data, ['valueToFinance' => $this->formatToString($this->data['property_value_projected'] * (1 - config('trail.parameters.percentage_entry_value')))]);

        $this->data = array_merge($this->data, ['linkToSimulate' => route('simulator') . '?q=' . request('slug')]);
    }

    public function generatePropose(): void
    {
        $this->redirect(route('simulator.client.details', $this->shortCode));
    }

    private function getIndividualBalloonValue(float $balloonsValue, int $balloons): float|int
    {
        if ($balloons == 0) {
            return 0;
        }

        return $balloonsValue / $balloons;
    }

    private function formatToString(float $value): string
    {
        return number_format($value, 2, ',', '.');
    }
}
