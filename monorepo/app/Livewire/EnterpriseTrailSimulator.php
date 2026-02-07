<?php

namespace App\Livewire;

use App\Models\Property;
use App\Services\TrailSimulator\TrailSimulatorServiceContract;
use Livewire\Component;

class EnterpriseTrailSimulator extends Component
{
    public string $installmentValue = "R$ ***,00";
    public int $installments = 24;
    public string $act_value = "0.00";
    public $componentId;
    public $propertyId;
    public $unityMediaValue;
    private TrailSimulatorServiceContract $trailSimulatorService;

    public function boot(
        TrailSimulatorServiceContract $trailSimulatorServiceContract,
    ): void {
        $this->trailSimulatorService = $trailSimulatorServiceContract;
    }

    public function simulate()
    {
        $actValue = $this->formatStringToDouble($this->act_value);
        $value = $this->trailSimulatorService->simulateInstallment($actValue, $this->unityMediaValue, null, $this->installments);

        $this->installmentValue = "R$ " . $this->formatToRealMoney($value);
    }

    private function formatStringToDouble(string $value): string
    {
        $value = str_replace('.', '', $value);
        return str_replace(',', '.', $value);
    }

    private function formatToRealMoney(string $value): string
    {
        $value = str_replace(',', '.', $value);

        return number_format($value, 2, ',', '.');
    }

    public function render()
    {
        return view('site.simulator.enterprise-trail-simulator');
    }
}
