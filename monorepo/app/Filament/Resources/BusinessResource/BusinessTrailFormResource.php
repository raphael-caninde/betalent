<?php

namespace App\Filament\Resources\BusinessResource;

use Carbon\Carbon;
use Filament\Forms\Components\Grid;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\DatePicker;
use App\Services\TrailFinancialService\TrailFinancialService;
use Filament\Support\RawJs;

class BusinessTrailFormResource
{
  public static function form(): array
    {
        return [
            Grid::make([
                'sm' => 1,
                'lg' => 2,
            ])
            ->columns(2)
            ->schema([
                DatePicker::make('balloon_start_month')
                    ->label('Mês de início')
                    ->native(false)
                    ->extraInputAttributes(['type' => 'month'])
                    ->format('Y-m')
                    ->dehydrateStateUsing(function ($state) {
                        if (!$state) return null;
                        return (int)Carbon::parse($state)->format('m');
                    })
                    ->afterStateHydrated(function ($component, $state) {
                        if (is_numeric($state) && $state >= 1 && $state <= 12) {
                            $component->state(now()->year . '-' . str_pad($state, 2, '0', STR_PAD_LEFT));
                        }
                    })
                    ->required(),

                TextInput::make('installments') 
                    ->label('Tempo de trilha')
                    ->placeholder('0')
                    ->numeric()
                    ->required(),                
                TextInput::make('value')
                    ->label('Valor de tabela')
                    ->prefix('R$')
                    ->placeholder('0,00')
                    ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                    ->stripCharacters('.')
                    // ->numeric()
                    ->afterStateHydrated(function (\Filament\Forms\Set $set, $state) {
                        if ($state !== null) {
                            if (str_contains($state, ',')) {
                                $parts = explode(',', $state);
                                if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                    while (strlen($parts[1]) < 2) {
                                        $state .= '0';
                                        $parts[1] .= '0';
                                    }
                                    $set('value', $state);
                                }
                            } else {
                                $set('value', $state . ',00');
                            }
                        }
                    })
                    ->extraAlpineAttributes([
                        'x-data' => '{ value: "" }',
                        'x-model' => 'value',
                        'x-on:blur' => 'function() {
                            let value = $el.value;
                            if (value && value.includes(",")) {
                                let parts = value.split(",");
                                if (parts.length > 1 && parts[1].length < 2) {
                                    while (parts[1].length < 2) {
                                        value = value + "0";
                                        parts[1] = parts[1] + "0";
                                    }
                                }
                            } else if (value && !value.includes(",")) {
                                value += ",00";
                            }
                            $el.value = value;
                        }',
                    ], true)
                    ->required(),
                TextInput::make('projected_final_value')
                    ->label('Valor final previsto')
                    ->prefix('R$')
                    ->placeholder('0,00')
                    ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                    ->stripCharacters('.')
                    ->afterStateHydrated(function ($component, $state, $livewire) {
                        $financialData = $livewire->financialData ?? [];
                        $businessData = $livewire->businessData ?? [];

                        if (!empty($financialData) && !empty($businessData)) {
                            $service = app(TrailFinancialService::class);
                            $calculatedValues = $service->calculateValues($financialData, $businessData);
                            $component->state($calculatedValues['projected_final_value']);
                        }
                    })
                    ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                        if ($state !== null) {
                            if (str_contains($state, ',')) {
                                $parts = explode(',', $state);
                                if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                    while (strlen($parts[1]) < 2) {
                                        $state .= '0';
                                        $parts[1] .= '0';
                                    }
                                    $set('projected_final_value', $state);
                                }
                            } else {
                                $set('projected_final_value', $state . ',00');
                            }
                        }
                    })
                    ->extraAlpineAttributes([
                        'x-data' => '{ value: "" }',
                        'x-model' => 'value',
                        'x-on:blur' => 'function() {
                            let value = $el.value;
                            if (value && value.includes(",")) {
                                let parts = value.split(",");
                                if (parts.length > 1 && parts[1].length < 2) {
                                    while (parts[1].length < 2) {
                                        value = value + "0";
                                        parts[1] = parts[1] + "0";
                                    }
                                }
                            } else if (value && !value.includes(",")) {
                                value += ",00";
                            }
                            $el.value = value;
                        }',
                    ], true),
                TextInput::make('down_payment') 
                    ->label('Pago na Trilha válido como entrada')
                    ->prefix('R$')
                    ->placeholder('0,00')
                    ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                    ->stripCharacters('.')
                    ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                        if ($state !== null) {
                            if (str_contains($state, ',')) {
                                $parts = explode(',', $state);
                                if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                    while (strlen($parts[1]) < 2) {
                                        $state .= '0';
                                        $parts[1] .= '0';
                                    }
                                    $set('down_payment', $state);
                                }
                            } else {
                                $set('down_payment', $state . ',00');
                            }
                        }
                    })
                    ->extraAlpineAttributes([
                        'x-data' => '{ value: "" }',
                        'x-model' => 'value',
                        'x-on:blur' => 'function() {
                            let value = $el.value;
                            if (value && value.includes(",")) {
                                let parts = value.split(",");
                                if (parts.length > 1 && parts[1].length < 2) {
                                    while (parts[1].length < 2) {
                                        value = value + "0";
                                        parts[1] = parts[1] + "0";
                                    }
                                }
                            } else if (value && !value.includes(",")) {
                                value += ",00";
                            }
                            $el.value = value;
                        }',
                    ], true),
                TextInput::make('total_trail_value')
                    ->label('Total pago na Trilha')
                    ->prefix('R$')
                    ->placeholder('0,00')
                    ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                    ->stripCharacters('.')
                    ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                        if ($state !== null) {
                            if (str_contains($state, ',')) {
                                $parts = explode(',', $state);
                                if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                    while (strlen($parts[1]) < 2) {
                                        $state .= '0';
                                        $parts[1] .= '0';
                                    }
                                    $set('total_trail_value', $state);
                                }
                            } else {
                                $set('total_trail_value', $state . ',00');
                            }
                        }
                    })
                    ->extraAlpineAttributes([
                        'x-data' => '{ value: "" }',
                        'x-model' => 'value',
                        'x-on:blur' => 'function() {
                            let value = $el.value;
                            if (value && value.includes(",")) {
                                let parts = value.split(",");
                                if (parts.length > 1 && parts[1].length < 2) {
                                    while (parts[1].length < 2) {
                                        value = value + "0";
                                        parts[1] = parts[1] + "0";
                                    }
                                }
                            } else if (value && !value.includes(",")) {
                                value += ",00";
                            }
                            $el.value = value;
                        }',
                    ], true),
                TextInput::make('remaining_value')
                    ->label('Saldo previsto a quitar')
                    ->prefix('R$')
                    ->placeholder('0,00')
                    ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                    ->stripCharacters('.')
                    ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                        if ($state !== null) {
                            if (str_contains($state, ',')) {
                                $parts = explode(',', $state);
                                if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                    while (strlen($parts[1]) < 2) {
                                        $state .= '0';
                                        $parts[1] .= '0';
                                    }
                                    $set('remaining_value', $state);
                                }
                            } else {
                                $set('remaining_value', $state . ',00');
                            }
                        }
                    })
                    ->extraAlpineAttributes([
                        'x-data' => '{ value: "" }',
                        'x-model' => 'value',
                        'x-on:blur' => 'function() {
                            let value = $el.value;
                            if (value && value.includes(",")) {
                                let parts = value.split(",");
                                if (parts.length > 1 && parts[1].length < 2) {
                                    while (parts[1].length < 2) {
                                        value = value + "0";
                                        parts[1] = parts[1] + "0";
                                    }
                                }
                            } else if (value && !value.includes(",")) {
                                value += ",00";
                            }
                            $el.value = value;
                        }',
                    ], true),
                TextInput::make('seller_value')
                    ->label('Recebido pelo vendedor no saldo')
                    ->prefix('R$')
                    ->placeholder('0,00')
                    ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                    ->stripCharacters('.')
                    ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                        if ($state !== null) {
                            if (str_contains($state, ',')) {
                                $parts = explode(',', $state);
                                if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                    while (strlen($parts[1]) < 2) {
                                        $state .= '0';
                                        $parts[1] .= '0';
                                    }
                                    $set('seller_value', $state);
                                }
                            } else {
                                $set('seller_value', $state . ',00');
                            }
                        }
                    })
                    ->extraAlpineAttributes([
                        'x-data' => '{ value: "" }',
                        'x-model' => 'value',
                        'x-on:blur' => 'function() {
                            let value = $el.value;
                            if (value && value.includes(",")) {
                                let parts = value.split(",");
                                if (parts.length > 1 && parts[1].length < 2) {
                                    while (parts[1].length < 2) {
                                        value = value + "0";
                                        parts[1] = parts[1] + "0";
                                    }
                                }
                            } else if (value && !value.includes(",")) {
                                value += ",00";
                            }
                            $el.value = value;
                        }',
                    ], true),
                TextInput::make('management_total_commission')
                    ->label('Recebido pela Trilha no saldo')
                    ->prefix('R$')
                    ->placeholder('0,00')
                    ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                    ->stripCharacters('.')
                    ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                        if ($state !== null) {
                            if (str_contains($state, ',')) {
                                $parts = explode(',', $state);
                                if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                    while (strlen($parts[1]) < 2) {
                                        $state .= '0';
                                        $parts[1] .= '0';
                                    }
                                    $set('seller_value', $state);
                                }
                            } else {
                                $set('seller_value', $state . ',00');
                            }
                        }
                    })
                    ->extraAlpineAttributes([
                        'x-data' => '{ value: "" }',
                        'x-model' => 'value',
                        'x-on:blur' => 'function() {
                            let value = $el.value;
                            if (value && value.includes(",")) {
                                let parts = value.split(",");
                                if (parts.length > 1 && parts[1].length < 2) {
                                    while (parts[1].length < 2) {
                                        value = value + "0";
                                        parts[1] = parts[1] + "0";
                                    }
                                }
                            } else if (value && !value.includes(",")) {
                                value += ",00";
                            }
                            $el.value = value;
                        }',
                    ], true),
                TextInput::make('condo_value')
                    ->label('Valor de condomínio')
                    ->prefix('R$')
                    ->placeholder('0,00')
                    ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                    ->stripCharacters('.')
                    ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                        if ($state !== null) {
                            if (str_contains($state, ',')) {
                                $parts = explode(',', $state);
                                if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                    while (strlen($parts[1]) < 2) {
                                        $state .= '0';
                                        $parts[1] .= '0';
                                    }
                                    $set('seller_value', $state);
                                }
                            } else {
                                $set('seller_value', $state . ',00');
                            }
                        }
                    })
                    ->extraAlpineAttributes([
                        'x-data' => '{ value: "" }',
                        'x-model' => 'value',
                        'x-on:blur' => 'function() {
                            let value = $el.value;
                            if (value && value.includes(",")) {
                                let parts = value.split(",");
                                if (parts.length > 1 && parts[1].length < 2) {
                                    while (parts[1].length < 2) {
                                        value = value + "0";
                                        parts[1] = parts[1] + "0";
                                    }
                                }
                            } else if (value && !value.includes(",")) {
                                value += ",00";
                            }
                            $el.value = value;
                        }',
                    ], true),
                TextInput::make('property_tax_value')
                    ->label('Valor anual de IPTU')
                    ->prefix('R$')
                    ->placeholder('0,00')
                    ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                    ->stripCharacters('.')
                    ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                        if ($state !== null) {
                            if (str_contains($state, ',')) {
                                $parts = explode(',', $state);
                                if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                    while (strlen($parts[1]) < 2) {
                                        $state .= '0';
                                        $parts[1] .= '0';
                                    }
                                    $set('seller_value', $state);
                                }
                            } else {
                                $set('seller_value', $state . ',00');
                            }
                        }
                    })
                    ->extraAlpineAttributes([
                        'x-data' => '{ value: "" }',
                        'x-model' => 'value',
                        'x-on:blur' => 'function() {
                            let value = $el.value;
                            if (value && value.includes(",")) {
                                let parts = value.split(",");
                                if (parts.length > 1 && parts[1].length < 2) {
                                    while (parts[1].length < 2) {
                                        value = value + "0";
                                        parts[1] = parts[1] + "0";
                                    }
                                }
                            } else if (value && !value.includes(",")) {
                                value += ",00";
                            }
                            $el.value = value;
                        }',
                    ], true),
            ])
        ];
    }

    public static function editForm(): array
    {
        return [
            Grid::make([
                'sm' => 1,
                'lg' => 2,
            ])
            ->columns(2)
            ->schema([
                DatePicker::make('data.balloon_start_month')
                    ->label('Mês de início')
                    ->native(true)
                    ->extraInputAttributes(['type' => 'month'])
                    ->format('Y-m')
                    ->dehydrateStateUsing(function ($state) {
                        if (!$state) return null;
                        return (int)Carbon::parse($state)->format('m');
                    })
                    ->afterStateHydrated(function ($component, $state) {
                        if (is_numeric($state) && $state >= 1 && $state <= 12) {
                            $component->state(now()->year . '-' . str_pad($state, 2, '0', STR_PAD_LEFT));
                        }
                    })
                    ->required(),
                TextInput::make('data.installments') 
                    ->label('Tempo de trilha')
                    ->numeric()
                    ->required(),                
                TextInput::make('data.value') 
                    ->label('Valor de tabela')
                    ->prefix('R$')
                    ->placeholder('0,00')
                    ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                    ->stripCharacters('.')
                    ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                        if ($state !== null) {
                            if (str_contains($state, ',')) {
                                $parts = explode(',', $state);
                                if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                    while (strlen($parts[1]) < 2) {
                                        $state .= '0';
                                        $parts[1] .= '0';
                                    }
                                    $set('value', $state);
                                }
                            } else {
                                $set('value', $state . ',00');
                            }
                        }
                    })
                    ->extraAlpineAttributes([

                        'x-on:blur' => 'function() {
                            let value = $el.value;
                            if (value && value.includes(",")) {
                                let parts = value.split(",");
                                if (parts.length > 1 && parts[1].length < 2) {
                                    while (parts[1].length < 2) {
                                        value = value + "0";
                                        parts[1] = parts[1] + "0";
                                    }
                                }
                            } else if (value && !value.includes(",")) {
                                value += ",00";
                            }
                            $el.value = value;
                        }',
                    ], true)
                    ->required(),
                TextInput::make('data.projected_final_value')
                    ->label('Valor final previsto')
                    ->prefix('R$')
                    ->placeholder('0,00')
                    ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                    ->stripCharacters('.')
                    ->afterStateHydrated(function ($component, $state, $livewire) {
                        $financialData = $livewire->financialData ?? [];
                        $businessData = $livewire->businessData ?? [];

                        if (!empty($financialData) && !empty($businessData)) {
                            $service = app(TrailFinancialService::class);
                            $calculatedValues = $service->calculateValues($financialData, $businessData);
                            $component->state($calculatedValues['projected_final_value']);
                        }
                    })
                    ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                        if ($state !== null) {
                            if (str_contains($state, ',')) {
                                $parts = explode(',', $state);
                                if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                    while (strlen($parts[1]) < 2) {
                                        $state .= '0';
                                        $parts[1] .= '0';
                                    }
                                    $set('projected_final_value', $state);
                                }
                            } else {
                                $set('projected_final_value', $state . ',00');
                            }
                        }
                    })
                    ->extraAlpineAttributes([

                        'x-on:blur' => 'function() {
                            let value = $el.value;
                            if (value && value.includes(",")) {
                                let parts = value.split(",");
                                if (parts.length > 1 && parts[1].length < 2) {
                                    while (parts[1].length < 2) {
                                        value = value + "0";
                                        parts[1] = parts[1] + "0";
                                    }
                                }
                            } else if (value && !value.includes(",")) {
                                value += ",00";
                            }
                            $el.value = value;
                        }',
                    ], true),                
                TextInput::make('data.down_payment') 
                    ->label('Pago na Trilha válido como entrada')
                    ->prefix('R$')
                    ->placeholder('0,00')
                    ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                    ->stripCharacters('.')
                    ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                        if ($state !== null) {
                            if (str_contains($state, ',')) {
                                $parts = explode(',', $state);
                                if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                    while (strlen($parts[1]) < 2) {
                                        $state .= '0';
                                        $parts[1] .= '0';
                                    }
                                    $set('down_payment', $state);
                                }
                            } else {
                                $set('down_payment', $state . ',00');
                            }
                        }
                    })
                    ->extraAlpineAttributes([

                        'x-on:blur' => 'function() {
                            let value = $el.value;
                            if (value && value.includes(",")) {
                                let parts = value.split(",");
                                if (parts.length > 1 && parts[1].length < 2) {
                                    while (parts[1].length < 2) {
                                        value = value + "0";
                                        parts[1] = parts[1] + "0";
                                    }
                                }
                            } else if (value && !value.includes(",")) {
                                value += ",00";
                            }
                            $el.value = value;
                        }',
                    ], true),
                TextInput::make('data.total_trail_value')
                    ->label('Total pago na Trilha')
                    ->prefix('R$')
                    ->placeholder('0,00')
                    ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                    ->stripCharacters('.')
                    ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                        if ($state !== null) {
                            if (str_contains($state, ',')) {
                                $parts = explode(',', $state);
                                if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                    while (strlen($parts[1]) < 2) {
                                        $state .= '0';
                                        $parts[1] .= '0';
                                    }
                                    $set('total_trail_value', $state);
                                }
                            } else {
                                $set('total_trail_value', $state . ',00');
                            }
                        }
                    })
                    ->extraAlpineAttributes([

                        'x-on:blur' => 'function() {
                            let value = $el.value;
                            if (value && value.includes(",")) {
                                let parts = value.split(",");
                                if (parts.length > 1 && parts[1].length < 2) {
                                    while (parts[1].length < 2) {
                                        value = value + "0";
                                        parts[1] = parts[1] + "0";
                                    }
                                }
                            } else if (value && !value.includes(",")) {
                                value += ",00";
                            }
                            $el.value = value;
                        }',
                    ], true),
                TextInput::make('data.remaining_value')
                    ->label('Saldo previsto a quitar')
                    ->prefix('R$')
                    ->placeholder('0,00')
                    ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                    ->stripCharacters('.')
                    ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                        if ($state !== null) {
                            if (str_contains($state, ',')) {
                                $parts = explode(',', $state);
                                if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                    while (strlen($parts[1]) < 2) {
                                        $state .= '0';
                                        $parts[1] .= '0';
                                    }
                                    $set('remaining_value', $state);
                                }
                            } else {
                                $set('remaining_value', $state . ',00');
                            }
                        }
                    })
                    ->extraAlpineAttributes([

                        'x-on:blur' => 'function() {
                            let value = $el.value;
                            if (value && value.includes(",")) {
                                let parts = value.split(",");
                                if (parts.length > 1 && parts[1].length < 2) {
                                    while (parts[1].length < 2) {
                                        value = value + "0";
                                        parts[1] = parts[1] + "0";
                                    }
                                }
                            } else if (value && !value.includes(",")) {
                                value += ",00";
                            }
                            $el.value = value;
                        }',
                    ], true),
                TextInput::make('data.seller_value')
                    ->label('Recebido pelo vendedor no saldo')
                    ->prefix('R$')
                    ->placeholder('0,00')
                    ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                    ->stripCharacters('.')
                    ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                        if ($state !== null) {
                            if (str_contains($state, ',')) {
                                $parts = explode(',', $state);
                                if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                    while (strlen($parts[1]) < 2) {
                                        $state .= '0';
                                        $parts[1] .= '0';
                                    }
                                    $set('seller_value', $state);
                                }
                            } else {
                                $set('seller_value', $state . ',00');
                            }
                        }
                    })
                    ->extraAlpineAttributes([

                        'x-on:blur' => 'function() {
                            let value = $el.value;
                            if (value && value.includes(",")) {
                                let parts = value.split(",");
                                if (parts.length > 1 && parts[1].length < 2) {
                                    while (parts[1].length < 2) {
                                        value = value + "0";
                                        parts[1] = parts[1] + "0";
                                    }
                                }
                            } else if (value && !value.includes(",")) {
                                value += ",00";
                            }
                            $el.value = value;
                        }',
                    ], true),
                TextInput::make('data.management_total_commission')
                    ->label('Recebido pela Trilha no saldo')
                    ->prefix('R$')
                    ->placeholder('0,00')
                    ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                    ->stripCharacters('.')
                    ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                        if ($state !== null) {
                            if (str_contains($state, ',')) {
                                $parts = explode(',', $state);
                                if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                    while (strlen($parts[1]) < 2) {
                                        $state .= '0';
                                        $parts[1] .= '0';
                                    }
                                    $set('management_total_commission', $state);
                                }
                            } else {
                                $set('management_total_commission', $state . ',00');
                            }
                        }
                    })
                    ->extraAlpineAttributes([

                        'x-on:blur' => 'function() {
                            let value = $el.value;
                            if (value && value.includes(",")) {
                                let parts = value.split(",");
                                if (parts.length > 1 && parts[1].length < 2) {
                                    while (parts[1].length < 2) {
                                        value = value + "0";
                                        parts[1] = parts[1] + "0";
                                    }
                                }
                            } else if (value && !value.includes(",")) {
                                value += ",00";
                            }
                            $el.value = value;
                        }',
                    ], true),
                TextInput::make('data.condo_value')
                    ->label('Valor de condomínio')
                    ->prefix('R$')
                    ->placeholder('0,00')
                    ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                    ->stripCharacters('.')
                    ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                        if ($state !== null) {
                            if (str_contains($state, ',')) {
                                $parts = explode(',', $state);
                                if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                    while (strlen($parts[1]) < 2) {
                                        $state .= '0';
                                        $parts[1] .= '0';
                                    }
                                    $set('condo_value', $state);
                                }
                            } else {
                                $set('condo_value', $state . ',00');
                            }
                        }
                    })
                    ->extraAlpineAttributes([

                        'x-on:blur' => 'function() {
                            let value = $el.value;
                            if (value && value.includes(",")) {
                                let parts = value.split(",");
                                if (parts.length > 1 && parts[1].length < 2) {
                                    while (parts[1].length < 2) {
                                        value = value + "0";
                                        parts[1] = parts[1] + "0";
                                    }
                                }
                            } else if (value && !value.includes(",")) {
                                value += ",00";
                            }
                            $el.value = value;
                        }',
                    ], true),
                TextInput::make('data.property_tax_value')
                    ->label('Valor anual de IPTU')
                    ->prefix('R$')
                    ->placeholder('0,00')
                    ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                    ->stripCharacters('.')
                    ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                        if ($state !== null) {
                            if (str_contains($state, ',')) {
                                $parts = explode(',', $state);
                                if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                    while (strlen($parts[1]) < 2) {
                                        $state .= '0';
                                        $parts[1] .= '0';
                                    }
                                    $set('property_tax_value', $state);
                                }
                            } else {
                                $set('property_tax_value', $state . ',00');
                            }
                        }
                    })
                    ->extraAlpineAttributes([
                        // 'x-data' => '{ value: "" }',
                        // 'x-model' => 'value',
                        'x-on:blur' => 'function() {
                            let value = $el.value;
                            if (value && value.includes(",")) {
                                let parts = value.split(",");
                                if (parts.length > 1 && parts[1].length < 2) {
                                    while (parts[1].length < 2) {
                                        value = value + "0";
                                        parts[1] = parts[1] + "0";
                                    }
                                }
                            } else if (value && !value.includes(",")) {
                                value += ",00";
                            }
                            $el.value = value;
                        }',
                    ], true),
            ])
        ];
    }

}