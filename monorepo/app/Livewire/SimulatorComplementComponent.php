<?php

namespace App\Livewire;

use App\Models\Simulation;
use Livewire\Attributes\Validate;
use Livewire\Component;

class SimulatorComplementComponent extends Component
{
    protected string $view = 'livewire.simulator-complement-component';

    #[Validate('nullable|string', as: 'empreendimento')]
    public $enterprise;

    #[Validate('nullable|string', as: 'unidade')]
    public $unity;

    #[Validate('nullable|string', as: 'nome do cliente')]
    public $client_name;

    #[Validate('nullable|string', as: 'parceiro')]
    public $partner;

    public $simulation;

    public $shortCode;

    public function render()
    {
        return view($this->view)
            ->layout('components.site.template.external-simulator');
    }

    public function mount(): void
    {
        $this->simulation = Simulation::where('slug', request('slug'))->first();
        $this->enterprise = $this->simulation->enterprise_description;
        $this->unity = $this->simulation->property_description;
        $this->client_name = $this->simulation->client_name;
        $this->partner = $this->simulation->partner_description;

        $this->shortCode = request('slug');
    }

    public function buyerPropose(): void
    {
        $this->propose();

        $this->dispatch('propose-created', redirect: route('simulator.client.information', $this->shortCode));
    }

    public function sellerPropose(): void
    {
        $this->propose();

        $this->dispatch('propose-created', redirect: route('simulator.seller.information', $this->shortCode));
        //        $this->redirect(route('simulator.seller.information', $this->shortCode));
    }

    private function propose(): void
    {
        $this->validate();

        $this->simulation->update([
            'enterprise_description' => $this->enterprise ?? "",
            'property_description' => $this->unity ?? "",
            'client_name' => $this->client_name ?? "",
            'partner_description' => $this->partner ?? "",
        ]);
    }
}
