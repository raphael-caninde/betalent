<?php

namespace App\Livewire;

use Illuminate\Contracts\View\View;
use Livewire\Component;

class InstallmentSimulatorForm extends Component
{
    public string $gross_monthly_income = "";

    public string $installmentValue = "R$ ***,00";
    public string $propertyValue = "R$ ***,00";
    public string $whatsappMessage = "Olá, vim do site e quero atendimento!";
    public bool $showAttendance = false;

    public function save(): void
    {
        $this->validate();

        $installmentValue = $this->formatStringToDouble($this->gross_monthly_income) / 3;

        $this->installmentValue = "R$ " . $this->formatToRealMoney($installmentValue);

        $this->propertyValue = "R$ " . $this->formatToRealMoney($installmentValue * 100);

        $this->showAttendance = true;
    }

    private function formatToRealMoney(string $value): string
    {
        $value = str_replace(',', '.', $value);

        return number_format($value, 2, ',', '.');
    }

    public function rules(): array
    {
        return [
            'gross_monthly_income' => ['required', 'min:1', 'regex:/^\d{1,3}(?:\.\d{3}|\d{0,2})?(?:,\d{2})?$/'],
        ];
    }

    public function validationAttributes(): array
    {
        return [
            'gross_monthly_income' => 'Renda bruta mensal',
        ];
    }

    private function formatStringToDouble(string $value): string
    {
        $value = str_replace('.', '', $value);

        return str_replace(',', '.', $value);
    }

    public function render(): View
    {
        return view('site.simulator.installment-simulator-form')
            ->layout('components.site.template.app');
    }
}
