<?php

namespace App\Livewire;

use App\Models\Simulation;
use App\Services\TrailSimulator\TrailSimulatorServiceContract;
use App\Traits\Money;
use Carbon\Carbon;
use Illuminate\Support\Str;
use Livewire\Attributes\Validate;
use Livewire\Component;

class InternalSimulatorComponent extends Component
{
    protected string $view = 'livewire.internal-simulator-component';

    #[Validate('required|string', as: 'valor atual do imóvel')]
    public $property_value;

    #[Validate('required|int', as: 'tempo de trilha')]
    public $installments = 24;

    #[Validate('numeric', as: 'quantidade de reforços')]
    public $balloons = 0;

    #[Validate('required|string', as: 'valor dos reforços')]
    public $balloons_value = "0,00";

    public string $installmentValue = "R$ 0,00";

    public bool $showProposeButton = false;

    private TrailSimulatorServiceContract $trailSimulatorService;

    public function boot(TrailSimulatorServiceContract $trailSimulatorServiceContract): void
    {
        $this->trailSimulatorService = $trailSimulatorServiceContract;
    }

    public function mount(): void
    {
        
        $this->valid_until = now()->addDays(15)->format('Y-m-d');

        if (request('q')) {
            $simulation = Simulation::where('slug', request('q'))->first();
            $this->property_value = $simulation->property_value;
            $this->installments = $simulation->installments;
            $this->balloons = $simulation->balloons;
            $this->balloons_value = $simulation->balloons_value;
        }
    }

    public function render()
    {
        return view($this->view)
            ->layout('components.site.template.external-simulator');
    }

    public function seePropose(): void
    {
        $this->validate();

        $shortCode = Str::random(15);

        while (Simulation::where('slug', $shortCode)->exists()) {
            $shortCode = Str::random(15);
        }

        $propertyValueProjected = $this->calculatePropertyValueProjected();
        $installmentValue = $this->calculateInstallmentValue($propertyValueProjected);
        $sellerInstallmentValue = $this->sellerInstallmentValue($propertyValueProjected, Money::rawStringToDecimal($installmentValue));

        $data = array_merge($this->validate(), [
            'enterprise_description' => '',
            'property_description' => '',
            'client_name' => '',
            'client_contact' => '',
            'valid_until' => Carbon::now()->addDays(15)->format('Y-m-d'),
            'slug' => $shortCode,
            'property_value_projected' => $propertyValueProjected,
            'installment_value' => $installmentValue,
            'balloons_value' => $this->balloons_value,
            'seller_installment_value' => $sellerInstallmentValue
        ]);

        Simulation::create($data);

        $this->redirect(route('simulator.seller.complement', $shortCode));
    }

    public function calculate(): void
    {   

        $this->validate();
        $propertyValueProjected = $this->calculatePropertyValueProjected();
        $installmentValue = $this->calculateInstallmentValue($propertyValueProjected);

        $this->installmentValue = $installmentValue;
        
        $this->showProposeButton = true;
    }

    private function calculatePropertyValueProjected(): float
    {
        return $this->trailSimulatorService->calculatePropertyValueProjected(Money::convertStringToFloat($this->property_value), $this->installments);
    }

    private function calculateInstallmentValue(float $propertyValueProjected): string
    {   

        $balloonsTotalValue = Money::convertStringToFloat($this->balloons_value);
        
        $installmentValue = $this->trailSimulatorService->calculateInstallmentValue($propertyValueProjected,    $balloonsTotalValue, $this->installments);
        return number_format($installmentValue, 2, ',', '.');
    }

    private function sellerInstallmentValue(float $propertyValueProjected, float $installmentValue): string
    {
        return $installmentValue - (($propertyValueProjected * 0.06) / $this->installments) - $this->calculateTrailManagementValue($propertyValueProjected);
    }

    private function calculateTrailManagementValue(float $propertyValueProjected): float
    {
        $value = $propertyValueProjected * 0.001;

        if ($value < config('trail.parameters.trail_tax_value')) {
            return config('trail.parameters.trail_tax_value');
        }

        return $value;
    }
}
