<?php

namespace App\Filament\Resources\FinancialResource;

use App\Models\Company;
use App\Models\Person;
use App\Livewire\TrailOverviewComponent;
use Carbon\Carbon;
use \Exception;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Grid;
use Filament\Forms\Components\Hidden;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Get;
use Filament\Forms\Components\Actions;
use Filament\Forms\Components\Actions\Action;
use Filament\Notifications\Notification;
use Filament\Support\RawJs;
use Filament\Support\Enums\Alignment;

class FinancialTrailFormResource
{
    public static function form(): array
    {
        return [
            Grid::make([
                'sm' => 1,
                'lg' => 2,
            ])
                ->schema([
                    Section::make('Comissão total')
                        ->schema([
                            Grid::make(4)
                                ->schema([
                                    TextInput::make('total_commission')
                                        ->id('total_commission_input')
                                        ->label('Comissão')
                                        ->columnSpan(2)
                                        ->prefix('R$')
                                        ->placeholder('0,00')
                                        ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                                        ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                                            if ($state !== null) {
                                                if (str_contains($state, ',')) {
                                                    $parts = explode(',', $state);
                                                    if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                                        while (strlen($parts[1]) < 2) {
                                                            $state .= '0';
                                                            $parts[1] .= '0';
                                                        }
                                                        $set('total_commission', $state);
                                                    }
                                                } else {
                                                    $set('total_commission', $state . ',00');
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
                                    TextInput::make('total_commission_percentage')
                                        ->label('Comissão')
                                        ->columnSpan(1)
                                        ->suffix('%')
                                        ->numeric(),
            
                                    TextInput::make('agency_total_commission')
                                        ->label('Agenciamento')
                                        ->prefix('R$')
                                        ->columnSpan(2)
                                        ->placeholder('0,00')
                                        ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                                        ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                                            if ($state !== null) {
                                                if (str_contains($state, ',')) {
                                                    $parts = explode(',', $state);
                                                    if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                                        while (strlen($parts[1]) < 2) {
                                                            $state .= '0';
                                                            $parts[1] .= '0';
                                                        }
                                                        $set('agency_total_commission', $state);
                                                    }
                                                } else {
                                                    $set('agency_total_commission', $state . ',00');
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
                                    TextInput::make('total_agency_percentage')
                                        ->label('Comissão')
                                        ->columnSpan(1)
                                        ->suffix('%')
                                        ->numeric(),
            
                                    TextInput::make('customer_service_total_commission')
                                        ->label('Atendimento')
                                        ->prefix('R$')
                                        ->columnSpan(2)
                                        ->placeholder('0,00')
                                        ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                                        ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                                            if ($state !== null) {
                                                if (str_contains($state, ',')) {
                                                    $parts = explode(',', $state);
                                                    if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                                        while (strlen($parts[1]) < 2) {
                                                            $state .= '0';
                                                            $parts[1] .= '0';
                                                        }
                                                        $set('customer_service_total_commission', $state);
                                                    }
                                                } else {
                                                    $set('customer_service_total_commission', $state . ',00');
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
                                    TextInput::make('total_customer_service_percentage')
                                        ->label('Comissão')                                    
                                        ->columnSpan(1)
                                        ->suffix('%')
                                        ->numeric(),
                                ]),
                        ]),
            
                    Section::make('Repasse mensal')
                        ->schema([
                            Grid::make(4)
                                ->schema([
                                    Select::make('seller_id')
                                        ->label('Vendedor')
                                        ->multiple()
                                        ->columnSpan(2)
                                        ->live()
                                        ->searchable()
                                        ->preload()
                                        ->options(function() {
                                            return Person::whereHas('roles', function($query) {
                                                $query->where('name', 'seller');
                                            })->pluck('name', 'id');
                                        })
                                        ->required(),
                                    TextInput::make('seller_monthly_value')
                                        ->label('Valor a receber')
                                        ->prefix('R$')
                                        ->columnSpan(2)
                                        ->placeholder('0,00')
                                        ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                                        ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                                            if ($state !== null) {
                                                if (str_contains($state, ',')) {
                                                    $parts = explode(',', $state);
                                                    if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                                        while (strlen($parts[1]) < 2) {
                                                            $state .= '0';
                                                            $parts[1] .= '0';
                                                        }
                                                        $set('seller_monthly_value', $state);
                                                    }
                                                } else {
                                                    $set('seller_monthly_value', $state . ',00');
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

                                    TextInput::make('management_monthly_commission')
                                        ->label('Gestão da Trilha')
                                        ->prefix('R$')
                                        ->placeholder('0,00')
                                        ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                                        ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                                            if ($state !== null) {
                                                if (str_contains($state, ',')) {
                                                    $parts = explode(',', $state);
                                                    if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                                        while (strlen($parts[1]) < 2) {
                                                            $state .= '0';
                                                            $parts[1] .= '0';
                                                        }
                                                        $set('management_monthly_commission', $state);
                                                    }
                                                } else {
                                                    $set('management_monthly_commission', $state . ',00');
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
                                    Repeater::make('agency_commission_repeater')
                                        ->label('Comissão - agenciamento')
                                        ->schema([
                                            Select::make('entity_type')
                                                ->label('Tipo')
                                                ->options([
                                                    'company' => 'Empresa',
                                                    'person' => 'Pessoa',
                                                ])
                                                ->live()
                                                ->required(),
                                            Select::make('company_id')
                                                ->label('Empresa')
                                                ->columnSpan(2)
                                                ->live()
                                                ->searchable()
                                                ->preload()
                                                ->options(function() {
                                                    return Company::get()->mapWithKeys(function ($company) {
                                                        $name = $company->fantasy_name ?: $company->social_reason ?: "Empresa {$company->id}";
                                                        return [$company->id => $name];
                                                    });
                                                })
                                                ->visible(fn (callable $get) => $get('entity_type') === 'company')                     
                                                ->required(),
                                            Select::make('real_estate_id')
                                                ->label('Pessoa')
                                                ->columnSpan(2)
                                                ->live()
                                                ->searchable()
                                                ->preload()
                                                ->options(function() {
                                                    return Person::whereHas('roles', function($query) {
                                                        $query->where('name', 'real estate');
                                                    })->pluck('name', 'id');
                                                })
                                                ->visible(fn (callable $get) => $get('entity_type') === 'person')
                                                ->required(),
                                            TextInput::make('agency_commission_value')
                                                ->label('Valor a receber')
                                                ->prefix('R$')
                                                ->columnSpan(1)
                                                ->placeholder('0,00')
                                                ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))

                                                ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                                                    if ($state !== null) {
                                                        if (str_contains($state, ',')) {
                                                            $parts = explode(',', $state);
                                                            if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                                                while (strlen($parts[1]) < 2) {
                                                                    $state .= '0';
                                                                    $parts[1] .= '0';
                                                                }
                                                                $set('agency_commission_value', $state);
                                                            }
                                                        } else {
                                                            $set('agency_commission_value', $state . ',00');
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
                                        ->addActionLabel('Adicionar comissão')
                                        ->itemLabel(function (array $state): ?string {
                                            $entity_type = $state['entity_type'] ?? null;
                                            
                                            if ($entity_type === 'company' && isset($state['company_id'])) {
                                                $company = Company::find($state['company_id']);
                                                if (!$company) {
                                                    return 'Nova Comissão';
                                                }
                                                $name = $company->fantasy_name ?: $company->social_reason ?: 'Nova comissão';
                                            } elseif ($entity_type === 'person' && isset($state['real_estate_id'])) {
                                                $person = Person::find($state['real_estate_id']);
                                                if (!$person) {
                                                    return 'Nova Comissão';
                                                }
                                                $name = $person->name ?: 'Nova comissão';
                                            } else {
                                                return 'Nova Comissão';
                                            }
                                            
                                            return $name;
                                        })
                                        ->defaultItems(1)
                                        ->columnSpanFull(),
                                
                                    Repeater::make('customer_service_commission_repeater')
                                        ->label('Comissão - atendimento')
                                        ->schema ([
                                            Select::make('entity_type')
                                                ->label('Tipo')
                                                ->options([
                                                    'company' => 'Empresa',
                                                    'person' => 'Pessoa',
                                                ])
                                                ->live()
                                                ->required(),
                                            Select::make('company_id')
                                                ->label('Empresa')
                                                ->columnSpan(2)
                                                ->live()
                                                ->searchable()
                                                ->preload()
                                                ->options(function() {
                                                    return Company::get()->mapWithKeys(function ($company) {
                                                        $name = $company->fantasy_name ?: $company->social_reason ?: "Empresa {$company->id}";
                                                        return [$company->id => $name];
                                                    });
                                                })
                                                ->visible(fn (callable $get) => $get('entity_type') === 'company')
                                                ->required(),
                                            Select::make('real_estate_id')
                                                ->label('Pessoa')
                                                ->columnSpan(2)
                                                ->live()
                                                ->searchable()
                                                ->preload()
                                                ->options(function() {
                                                    return Person::whereHas('roles', function($query) {
                                                        $query->where('name', 'real estate');
                                                    })->pluck('name', 'id');
                                                })
                                                ->visible(fn (callable $get) => $get('entity_type') === 'person')
                                                ->required(),
                                            TextInput::make('customer_service_commission_value')
                                                ->label('Valor a receber')
                                                ->prefix('R$')
                                                ->placeholder('0,00')
                                                ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))

                                                ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                                                    if ($state !== null) {
                                                        if (str_contains($state, ',')) {
                                                            $parts = explode(',', $state);
                                                            if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                                                while (strlen($parts[1]) < 2) {
                                                                    $state .= '0';
                                                                    $parts[1] .= '0';
                                                                }
                                                                $set('customer_service_commission_value', $state);
                                                            }
                                                        } else {
                                                            $set('customer_service_commission_value', $state . ',00');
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
                                        ->addActionLabel('Adicionar comissão')
                                        ->itemLabel(function (array $state): ?string {
                                            $entity_type = $state['entity_type'] ?? null;
                                            
                                            if ($entity_type === 'company' && isset($state['company_id'])) {
                                                $company = Company::find($state['company_id']);
                                                if (!$company) {
                                                    return 'Nova Comissão';
                                                }
                                                $name = $company->fantasy_name ?: $company->social_reason ?: 'Nova comissão';
                                            } elseif ($entity_type === 'person' && isset($state['real_estate_id'])) {
                                                $person = Person::find($state['real_estate_id']);
                                                if (!$person) {
                                                    return 'Nova Comissão';
                                                }
                                                $name = $person->name ?: 'Nova comissão';
                                            } else {
                                                return 'Nova Comissão';
                                            }
                                            
                                            return $name;
                                        })
                                        ->defaultItems(1)
                                        ->columnSpanFull(),

                                    Repeater::make('reinforcements')
                                        ->label('Reforços')
                                        ->schema([
                                            DatePicker::make('reinforcement_date')
                                                ->label('Data do reforço')
                                                ->placeholder('dd/mm/aaaa')
                                                ->columnSpan(2)
                                                ->native(false)
                                                ->displayFormat('m/Y')
                                                ->format('Y-m-d')
                                                ->afterStateHydrated(function ($component, $state) {
                                                    if ($state) {
                                                        $component->state(Carbon::parse($state)->format('m/Y'));
                                                    }
                                                }),

                                            TextInput::make('reinforcement_value')
                                                ->label('Valor de reforço')
                                                ->columnSpan(2)
                                                ->prefix('R$')
                                                ->placeholder('0,00')
                                                ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))

                                                ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                                                    if ($state !== null) {
                                                        if (str_contains($state, ',')) {
                                                            $parts = explode(',', $state);
                                                            if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                                                while (strlen($parts[1]) < 2) {
                                                                    $state .= '0';
                                                                    $parts[1] .= '0';
                                                                }
                                                                $set('reinforcement_value', $state);
                                                            }
                                                        } else {
                                                            $set('reinforcement_value', $state . ',00');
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
                                        ->columnSpanFull()
                                        ->defaultItems(1)
                                        ->reorderable(false)
                                        ->addActionLabel('Adicionar reforço')
                                        ->itemLabel(function (array $state): ?string {
                                            if (!isset($state['reinforcement_date']) || empty($state['reinforcement_date'])) {
                                                return 'Novo reforço';
                                            }
                                            
                                            try {
                                                if (preg_match('/^\d{1,2}\/\d{4}$/', $state['reinforcement_date'])) {
                                                    return $state['reinforcement_date'];
                                                } elseif (preg_match('/^\d{4}-\d{2}-\d{2}$/', $state['reinforcement_date'])) {
                                                    return Carbon::parse($state['reinforcement_date'])->format('m/Y');
                                                } else {
                                                    return Carbon::parse($state['reinforcement_date'])->format('m/Y');
                                                }
                                            } catch (Exception $e) {
                                                return $state['reinforcement_date'] ?? 'Novo reforço';
                                            }
                                        })
                                    
                                        
                                ]),
                    ]),
                ]),
                Actions::make([
                    Action::make('calculate')
                    ->label('Calcular Trilha')
                    ->action(function (Get $get, callable $set, \Livewire\Component $livewire) {
                        $agency_commission_repeater = collect($get('agency_commission_repeater') ?? [])
                            ->map(function ($item) {
                                $entity_type = $item['entity_type'] ?? 'company';
                                $entity_id = null;
                                
                                if ($entity_type === 'company') {
                                    $entity_id = $item['company_id'] ?? null;
                                } else if ($entity_type === 'person') {
                                    $entity_id = $item['real_estate_id'] ?? null;
                                }
                                
                                return [
                                    'entity_type' => $entity_type,
                                    'entity_id' => $entity_id,
                                    'company_id' => $item['company_id'] ?? null,
                                    'real_estate_id' => $item['real_estate_id'] ?? null,
                                    'agency_commission' => $item['agency_commission_value'] ?? 0,
                                    'agency_commission_percentage' => $item['agency_commission_percentage'] ?? 0,
                                ];
                            })
                            ->toArray();

                        $customer_service_repeater = collect($get('customer_service_commission_repeater') ?? [])
                            ->map(function ($item) {
                                $entity_type = $item['entity_type'] ?? 'company';
                                $entity_id = null;
                                
                                if ($entity_type === 'company') {
                                    $entity_id = $item['company_id'] ?? null;
                                } else if ($entity_type === 'person') {
                                    $entity_id = $item['real_estate_id'] ?? null;
                                }
                                
                                return [
                                    'entity_type' => $entity_type,
                                    'entity_id' => $entity_id,
                                    'company_id' => $item['company_id'] ?? null,
                                    'real_estate_id' => $item['real_estate_id'] ?? null,
                                    'customer_service_commission' => $item['customer_service_commission_value'] ?? 0,
                                    'customer_service_commission_percentage' => $item['customer_service_commission_percentage'] ?? 0,
                                ];
                            })
                            ->toArray();

                        $reinforcements = collect($get('reinforcements' ?? []))
                            ->map(function ($reinforcement) {
                                return [
                                    'reinforcement_date' => $reinforcement['reinforcement_date'] ?? null,
                                    'reinforcement_value' => $reinforcement['reinforcement_value'] ?? null,
                                ];
                            })
                            ->filter(function ($reinforcement) {
                                return !empty($reinforcement['reinforcement_date']) 
                                    && !empty($reinforcement['reinforcement_value']);
                            })
                            ->toArray();
                        
                        $agencyCommissions = collect($agency_commission_repeater)
                            ->sum(function ($item) {
                                return floatval($item['agency_commission'] ?? 0);
                            });
                        
                        $agencyCommissionPercentage = collect($agency_commission_repeater)
                            ->sum(function ($item) {
                                return floatval($item['agency_commission_percentage'] ?? 0);
                            });
                        
                        $customerServiceCommissions = collect($customer_service_repeater)
                            ->sum(function ($item) {
                                return floatval($item['customer_service_commission'] ?? 0);
                            });

                        $customerServiceCommissionPercentage = collect($customer_service_repeater)
                            ->sum(function ($item) {
                                return floatval($item['customer_service_commission_percentage'] ?? 0);
                            });

                        $totalCommissionPercentage = $agencyCommissionPercentage + $customerServiceCommissionPercentage + floatval($get('management_commission_percentage') ?? 0);

                        $financialData = [
                            'total_commission' => $get('total_commission'),
                            'total_commission_percentage' => $get('total_commission_percentage'),
                            'agency_commission' => $get('agency_commission'),
                            'agency_commission_percentage' => $get('agency_commission_percentage'),
                            'customer_service_commission' => $get('customer_service_commission'),
                            'customer_service_commission_percentage' => $get('customer_service_commission_percentage'),
                            'seller_monthly_value' => $get('seller_monthly_value'),
                            'management_commission' => $get('management_commission'),
                            'management_monthly_commission' => $get('management_monthly_commission'),
                            'management_commission_percentage' => $get('management_commission_percentage'),
                            'reinforcements' => $reinforcements,
                            'agency_commission_repeater' => $agency_commission_repeater,
                            'customer_service_commission_repeater' => $customer_service_repeater,
                        ];

                        $businessData = [
                            'balloon_start_month' => $get('balloon_start_month'),
                            'installments' => $get('installments'),
                            'value' => $get('value'),
                            'down_payment' => $get('down_payment'),
                            'projected_value' => $get('projected_value'),
                            'balloon_amount' => $get('balloon_amount'),
                            'value_paid' => $get('value_paid'),
                            'remaining_value' => $get('remaining_value'),
                            'seller_value' => $get('seller_value'),
                            'trail_value' => $get('trail_value')
                        ];

                        $moneyHandler = function ($amount) {
                            return number_format((float)$amount, 2, ',', '.');
                        };

                        $results = app(TrailOverviewComponent::class)->calculateFinancialValues($financialData, $businessData);

                        $set('overviewData', $results);

                        if (isset($results['payments_schedule'])) {
                            $firstInstallment = collect($results['payments_schedule'])
                                ->where('type', 'mensal')
                                ->first();
                                
                            if ($firstInstallment && isset($firstInstallment['agency_commission_repeater'])) {
                                $agency_commission_repeater = $get('agency_commission_repeater') ?? [];
                                
                                foreach ($agency_commission_repeater as $index => $item) {
                                    $entity_type = $item['entity_type'] ?? 'company';
                                    $entity_id = null;
                                    
                                    if ($entity_type === 'company') {
                                        $entity_id = $item['company_id'] ?? null;
                                    } else if ($entity_type === 'person') {
                                        $entity_id = $item['real_estate_id'] ?? null;
                                    }
                                    
                                    foreach ($firstInstallment['agency_commission_repeater'] as $commission) {
                                        $commission_entity_type = $commission['entity_type'] ?? null;
                                        $commission_entity_id = null;
                                        
                                        if ($commission_entity_type === 'company') {
                                            $commission_entity_id = $commission['company_id'] ?? null;
                                        } else if ($commission_entity_type === 'person') {
                                            $commission_entity_id = $commission['real_estate_id'] ?? null;
                                        }
                                        
                                        if ($commission_entity_type === $entity_type && $commission_entity_id == $entity_id) {
                                            $set("agency_commission_repeater.{$index}.agency_commission_value", 
                                                number_format($commission['commission_value'], 2, ',', '.'));
                                            break;
                                        }
                                    }
                                }
                            }
                        }
                        
                        if (isset($results['payments_schedule'])) {
                            $firstInstallment = collect($results['payments_schedule'])
                                ->where('type', 'mensal')
                                ->first();
                                
                            if ($firstInstallment && isset($firstInstallment['customer_service_commission_repeater'])) {
                                $customer_service_repeater = $get('customer_service_commission_repeater') ?? [];
                                
                                foreach ($customer_service_repeater as $index => $item) {
                                    $entity_type = $item['entity_type'] ?? 'company';
                                    $entity_id = null;
                                    
                                    if ($entity_type === 'company') {
                                        $entity_id = $item['company_id'] ?? null;
                                    } else if ($entity_type === 'person') {
                                        $entity_id = $item['real_estate_id'] ?? null;
                                    }
                                    
                                    foreach ($firstInstallment['customer_service_commission_repeater'] as $commission) {
                                        $commission_entity_type = $commission['entity_type'] ?? null;
                                        $commission_entity_id = null;
                                        
                                        if ($commission_entity_type === 'company') {
                                            $commission_entity_id = $commission['company_id'] ?? null;
                                        } else if ($commission_entity_type === 'person') {
                                            $commission_entity_id = $commission['real_estate_id'] ?? null;
                                        }
                                        
                                        if ($commission_entity_type === $entity_type && $commission_entity_id == $entity_id) {
                                            $set("customer_service_commission_repeater.{$index}.customer_service_commission_value", 
                                                number_format($commission['commission_value'], 2, ',', '.'));
                                            break;
                                        }
                                    }
                                }
                            }
                        }

                        $livewire->dispatch('trail-calculated', $results);
                        $livewire->dispatch('refresh-trail');
                        
                        Notification::make()
                            ->title('Cálculos atualizados')
                            ->success()
                            ->send();
                    })                    
                ])
                ->alignment(Alignment::Center),
                
                Hidden::make('overviewData')
                        ->dehydrated(true),
        ];
        
    }

    public static function editForm(): array
    {
        return [
            Grid::make([
                'sm' => 1,
                'lg' => 2,
            ])
                ->schema([
                    Section::make('Comissão total')
                        ->schema([
                            Grid::make(4)
                                ->schema([
                                    TextInput::make('data.total_commission')
                                        ->label('Valor total de comissão')
                                        ->columnSpan(2)
                                        ->placeholder('0,00')
                                        ->prefix('R$')
                                        ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                                        ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                                            if ($state !== null) {
                                                if (str_contains($state, ',')) {
                                                    $parts = explode(',', $state);
                                                    if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                                        while (strlen($parts[1]) < 2) {
                                                            $state .= '0';
                                                            $parts[1] .= '0';
                                                        }
                                                        $set('data.total_commission', $state);
                                                    }
                                                } else {
                                                    $set('data.total_commission', $state . ',00');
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
                                    TextInput::make('data.total_commission_percentage')
                                        ->label('Comissão')
                                        ->columnSpan(1)
                                        ->suffix('%')
                                        ->numeric(),
            
                                    TextInput::make('data.agency_total_commission')
                                        ->label('Agenciamento')
                                        ->prefix('R$')
                                        ->columnSpan(2)
                                        ->placeholder('0,00')
                                        ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                                        ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                                            if ($state !== null) {
                                                if (str_contains($state, ',')) {
                                                    $parts = explode(',', $state);
                                                    if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                                        while (strlen($parts[1]) < 2) {
                                                            $state .= '0';
                                                            $parts[1] .= '0';
                                                        }
                                                        $set('data.agency_total_commission', $state);
                                                    }
                                                } else {
                                                    $set('data.agency_total_commission', $state . ',00');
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
                                    TextInput::make('data.total_agency_percentage')
                                        ->label('Comissão')
                                        ->columnSpan(1)
                                        ->suffix('%')
                                        ->numeric(),
            
                                    TextInput::make('data.customer_service_total_commission')
                                        ->label('Atendimento')
                                        ->prefix('R$')
                                        ->columnSpan(2)
                                        ->placeholder('0,00')
                                        ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                                        ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                                            if ($state !== null) {
                                                if (str_contains($state, ',')) {
                                                    $parts = explode(',', $state);
                                                    if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                                        while (strlen($parts[1]) < 2) {
                                                            $state .= '0';
                                                            $parts[1] .= '0';
                                                        }
                                                        $set('customer_service_total_commission', $state);
                                                    }
                                                } else {
                                                    $set('customer_service_total_commission', $state . ',00');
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
                                    TextInput::make('data.total_customer_service_percentage')
                                        ->label('Comissão')                                    
                                        ->columnSpan(1)
                                        ->suffix('%')
                                        ->numeric(),
                                ]),   
                    ]),
                    Section::make('Repasse mensal')
                        ->schema([
                            Grid::make(4)
                                ->schema([
                                    Select::make('data.seller_id')
                                        ->label('Vendedor')
                                        ->multiple()
                                        ->columnSpan(2)
                                        ->live()
                                        ->searchable()
                                        ->preload()
                                        ->options(function() {
                                            return Person::whereHas('roles', function($query) {
                                                $query->where('name', 'seller');
                                            })->pluck('name', 'id');
                                        })
                                        ->required(),
                                    TextInput::make('data.seller_monthly_value')
                                        ->label('Valor a receber')
                                        ->prefix('R$')
                                        ->columnSpan(2)
                                        ->placeholder('0,00')
                                        ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                                        ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                                            if ($state !== null) {
                                                if (str_contains($state, ',')) {
                                                    $parts = explode(',', $state);
                                                    if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                                        while (strlen($parts[1]) < 2) {
                                                            $state .= '0';
                                                            $parts[1] .= '0';
                                                        }
                                                        $set('seller_monthly_value', $state);
                                                    }
                                                } else {
                                                    $set('seller_monthly_value', $state . ',00');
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

                                    TextInput::make('data.management_monthly_commission')
                                        ->label('Gestão da Trilha')
                                        ->placeholder('0,00')
                                        ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))
                                        ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                                            if ($state !== null) {
                                                if (str_contains($state, ',')) {
                                                    $parts = explode(',', $state);
                                                    if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                                        while (strlen($parts[1]) < 2) {
                                                            $state .= '0';
                                                            $parts[1] .= '0';
                                                        }
                                                        $set('management_monthly_commission', $state);
                                                    }
                                                } else {
                                                    $set('management_monthly_commission', $state . ',00');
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
                                    Repeater::make('data.agency_commission_repeater')
                                        ->label('Comissão - agenciamento')
                                        ->schema([
                                            Select::make('entity_type')
                                                ->label('Tipo')
                                                ->options([
                                                    'company' => 'Empresa',
                                                    'person' => 'Pessoa',
                                                ])
                                                ->live()
                                                ->required(),
                                            Select::make('company_id')
                                                ->label('Empresa')
                                                ->columnSpan(2)
                                                ->live()
                                                ->searchable()
                                                ->preload()
                                                ->options(function() {
                                                    return Company::get()->mapWithKeys(function ($company) {
                                                        $name = $company->fantasy_name ?: $company->social_reason ?: "Empresa {$company->id}";
                                                        return [$company->id => $name];
                                                    });
                                                })
                                                ->visible(fn (callable $get) => $get('entity_type') === 'company')                     
                                                ->required(),
                                            Select::make('real_estate_id')
                                                ->label('Pessoa')
                                                ->columnSpan(2)
                                                ->live()
                                                ->searchable()
                                                ->preload()
                                                ->options(function() {
                                                    return Person::whereHas('roles', function($query) {
                                                        $query->where('name', 'real estate');
                                                    })->pluck('name', 'id');
                                                })
                                                ->visible(fn (callable $get) => $get('entity_type') === 'person')
                                                ->required(),
                                            TextInput::make('agency_commission_value')
                                                ->label('Valor a receber')
                                                ->live()
                                                ->columnSpan(1)
                                                ->prefix('R$')
                                                ->placeholder('0,00')
                                                ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))

                                                ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                                                    if ($state !== null) {
                                                        if (str_contains($state, ',')) {
                                                            $parts = explode(',', $state);
                                                            if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                                                while (strlen($parts[1]) < 2) {
                                                                    $state .= '0';
                                                                    $parts[1] .= '0';
                                                                }
                                                                $set('agency_commission_value', $state);
                                                            }
                                                        } else {
                                                            $set('agency_commission_value', $state . ',00');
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
                                        ])
                                        ->addActionLabel('Adicionar comissão')
                                        ->itemLabel(function (array $state): ?string {
                                            $entity_type = $state['entity_type'] ?? null;
                                            
                                            if ($entity_type === 'company' && isset($state['company_id'])) {
                                                $company = Company::find($state['company_id']);
                                                if (!$company) {
                                                    return 'Nova Comissão';
                                                }
                                                $name = $company->fantasy_name ?: $company->social_reason ?: 'Nova comissão';
                                            } elseif ($entity_type === 'person' && isset($state['real_estate_id'])) {
                                                $person = Person::find($state['real_estate_id']);
                                                if (!$person) {
                                                    return 'Nova Comissão';
                                                }
                                                $name = $person->name ?: 'Nova comissão';
                                            } else {
                                                return 'Nova Comissão';
                                            }
                                            
                                            return $name;
                                        })
                                        ->defaultItems(1)
                                        ->columnSpanFull(),
                                
                                    Repeater::make('data.customer_service_commission_repeater')
                                        ->label('Comissão - atendimento')
                                        ->schema ([
                                            Select::make('entity_type')
                                                ->label('Tipo')
                                                ->options([
                                                    'company' => 'Empresa',
                                                    'person' => 'Pessoa',
                                                ])
                                                ->live()
                                                ->required(),
                                            Select::make('company_id')
                                                ->label('Empresa')
                                                ->columnSpan(2)
                                                ->live()
                                                ->searchable()
                                                ->preload()
                                                ->options(function() {
                                                    return Company::get()->mapWithKeys(function ($company) {
                                                        $name = $company->fantasy_name ?: $company->social_reason ?: "Empresa {$company->id}";
                                                        return [$company->id => $name];
                                                    });
                                                })
                                                ->visible(fn (callable $get) => $get('entity_type') === 'company')
                                                ->required(),
                                            Select::make('real_estate_id')
                                                ->label('Pessoa')
                                                ->columnSpan(2)
                                                ->live()
                                                ->searchable()
                                                ->preload()
                                                ->options(function() {
                                                    return Person::whereHas('roles', function($query) {
                                                        $query->where('name', 'real estate');
                                                    })->pluck('name', 'id');
                                                })
                                                ->visible(fn (callable $get) => $get('entity_type') === 'person')
                                                ->required(),
                                            TextInput::make('customer_service_commission_value')
                                                ->label('Valor a receber')
                                                ->prefix('R$')
                                                ->columnSpan(1)
                                                ->placeholder('0,00')
                                                ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))

                                                ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                                                    if ($state !== null) {
                                                        if (str_contains($state, ',')) {
                                                            $parts = explode(',', $state);
                                                            if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                                                while (strlen($parts[1]) < 2) {
                                                                    $state .= '0';
                                                                    $parts[1] .= '0';
                                                                }
                                                                $set('customer_service_commission_value', $state);
                                                            }
                                                        } else {
                                                            $set('customer_service_commission_value', $state . ',00');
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
                                        ])
                                        ->addActionLabel('Adicionar comissão')
                                        ->itemLabel(function (array $state): ?string {
                                            $entity_type = $state['entity_type'] ?? null;
                                            
                                            if ($entity_type === 'company' && isset($state['company_id'])) {
                                                $company = Company::find($state['company_id']);
                                                if (!$company) {
                                                    return 'Nova Comissão';
                                                }
                                                $name = $company->fantasy_name ?: $company->social_reason ?: 'Nova comissão';
                                            } elseif ($entity_type === 'person' && isset($state['real_estate_id'])) {
                                                $person = Person::find($state['real_estate_id']);
                                                if (!$person) {
                                                    return 'Nova Comissão';
                                                }
                                                $name = $person->name ?: 'Nova comissão';
                                            } else {
                                                return 'Nova Comissão';
                                            }
                                            
                                            return $name;
                                        })
                                        ->defaultItems(1)
                                        ->columnSpanFull(),

                                    Repeater::make('data.reinforcements')
                                        ->label('Reforços')
                                        ->schema([
                                            DatePicker::make('reinforcement_date')
                                                ->label('Data do reforço')
                                                ->columnSpan(2)
                                                ->native(false)
                                                ->displayFormat('m/Y')
                                                ->format('Y-m-d')
                                                ->afterStateHydrated(function ($component, $state) {
                                                    if ($state) {
                                                        $component->state($state);
                                                    }
                                                }),
                                            TextInput::make('reinforcement_value')
                                                ->label('Valor de reforço')
                                                ->columnSpan(2)
                                                ->prefix('R$')
                                                ->placeholder('0,00')
                                                ->mask(RawJs::make('$money($input, \',\', \'.\', 2)'))

                                                ->afterStateUpdated(function (\Filament\Forms\Set $set, $state) {
                                                    if ($state !== null) {
                                                        if (str_contains($state, ',')) {
                                                            $parts = explode(',', $state);
                                                            if (count($parts) > 1 && strlen($parts[1]) < 2) {
                                                                while (strlen($parts[1]) < 2) {
                                                                    $state .= '0';
                                                                    $parts[1] .= '0';
                                                                }
                                                                $set('reinforcement_value', $state);
                                                            }
                                                        } else {
                                                            $set('reinforcement_value', $state . ',00');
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
                                        ])
                                        ->columnSpanFull()
                                        ->defaultItems(1)
                                        ->reorderable(false)
                                        ->addActionLabel('Adicionar reforço')
                                        ->itemLabel(function (array $state): ?string {
                                            if (!isset($state['reinforcement_date']) || empty($state['reinforcement_date'])) {
                                                return 'Novo reforço';
                                            }
                                            
                                            try {
                                                if (preg_match('/^\d{1,2}\/\d{4}$/', $state['reinforcement_date'])) {
                                                    return $state['reinforcement_date'];
                                                } elseif (preg_match('/^\d{4}-\d{2}-\d{2}$/', $state['reinforcement_date'])) {
                                                    return Carbon::parse($state['reinforcement_date'])->format('m/Y');
                                                } else {
                                                    return Carbon::parse($state['reinforcement_date'])->format('m/Y');
                                                }
                                            } catch (Exception $e) {
                                                return $state['reinforcement_date'] ?? 'Novo reforço';
                                            }
                                        })
                                    
                                        
                                    ]),
                            ]),
                    ]),
                    Actions::make([
                        Action::make('calculate')
                            ->label('Calcular Trilha')
                            ->color('primary')
                            ->action(function (Get $get, callable $set, \Livewire\Component $livewire) {
                                $agency_commission_repeater = collect($get('data.agency_commission_repeater') ?? [])
                                    ->map(function ($item) {
                                        $entity_type = $item['entity_type'] ?? 'company';
                                        $entity_id = null;
                                        
                                        if ($entity_type === 'company') {
                                            $entity_id = $item['company_id'] ?? null;
                                        } else if ($entity_type === 'person') {
                                            $entity_id = $item['real_estate_id'] ?? null;
                                        }
                                        
                                        return [
                                            'entity_type' => $entity_type,
                                            'entity_id' => $entity_id,
                                            'company_id' => $item['company_id'] ?? null,
                                            'real_estate_id' => $item['real_estate_id'] ?? null,
                                            'agency_commission' => $item['agency_commission_value'] ?? 0,
                                            'agency_commission_percentage' => $item['agency_commission_percentage'] ?? 0,
                                        ];
                                    })
                                    ->toArray();
                    
                                $customer_service_repeater = collect($get('data.customer_service_commission_repeater') ?? [])
                                    ->map(function ($item) {
                                        $entity_type = $item['entity_type'] ?? 'company';
                                        $entity_id = null;
                                        
                                        if ($entity_type === 'company') {
                                            $entity_id = $item['company_id'] ?? null;
                                        } else if ($entity_type === 'person') {
                                            $entity_id = $item['real_estate_id'] ?? null;
                                        }
                                        
                                        return [
                                            'entity_type' => $entity_type,
                                            'entity_id' => $entity_id,
                                            'company_id' => $item['company_id'] ?? null,
                                            'real_estate_id' => $item['real_estate_id'] ?? null,
                                            'customer_service_commission' => $item['customer_service_commission_value'] ?? 0,
                                            'customer_service_commission_percentage' => $item['customer_service_commission_percentage'] ?? 0,
                                        ];
                                    })
                                    ->toArray();
                    
                                $reinforcements = collect($get('data.reinforcements') ?? [])
                                    ->map(function ($reinforcement) {
                                        return [
                                            'reinforcement_date' => $reinforcement['reinforcement_date'] ?? null,
                                            'reinforcement_value' => $reinforcement['reinforcement_value'] ?? null,
                                        ];
                                    })
                                    ->filter(function ($reinforcement) {
                                        return !empty($reinforcement['reinforcement_date']) 
                                            && !empty($reinforcement['reinforcement_value']);
                                    })
                                    ->toArray();
                                
                                $agencyCommissions = collect($agency_commission_repeater)
                                    ->sum(function ($item) {
                                        return floatval($item['agency_commission'] ?? 0);
                                    });
                                
                                $agencyCommissionPercentage = collect($agency_commission_repeater)
                                    ->sum(function ($item) {
                                        return floatval($item['agency_commission_percentage'] ?? 0);
                                    });
                                
                                $customerServiceCommissions = collect($customer_service_repeater)
                                    ->sum(function ($item) {
                                        return floatval($item['customer_service_commission'] ?? 0);
                                    });
                                    
                                $customerServiceCommissionPercentage = collect($customer_service_repeater)
                                    ->sum(function ($item) {
                                        return floatval($item['customer_service_commission_percentage'] ?? 0);
                                    });
                    
                                $totalCommissionPercentage = $agencyCommissionPercentage + $customerServiceCommissionPercentage + floatval($get('data.management_commission_percentage') ?? 0);
                    
                                $financialData = [
                                    'total_commission' => $get('data.total_commission'),
                                    'total_commission_percentage' => $get('data.total_commission_percentage'),
                                    'agency_commission' => $get('data.agency_commission'),
                                    'agency_commission_percentage' => $get('data.agency_commission_percentage'),
                                    'customer_service_commission' => $get('data.customer_service_commission'),
                                    'customer_service_commission_percentage' => $get('data.customer_service_commission_percentage'),
                                    'seller_monthly_value' => $get('data.seller_monthly_value'),
                                    'management_commission' => $get('data.management_commission'),
                                    'management_monthly_commission' => $get('data.management_monthly_commission'),
                                    'management_commission_percentage' => $get('data.management_commission_percentage'),
                                    'reinforcements' => $reinforcements,
                                    'agency_commission_repeater' => $agency_commission_repeater,
                                    'customer_service_commission_repeater' => $customer_service_repeater,
                                ];
                    
                                $businessData = [
                                    'balloon_start_month' => $get('data.balloon_start_month'),
                                    'installments' => $get('data.installments'),
                                    'value' => $get('data.value'),
                                    'projected_value' => $get('data.projected_final_value'),
                                    'down_payment' => $get('data.down_payment'),
                                    'balloon_amount' => $get('data.balloon_amount'),
                                    'value_paid' => $get('data.value_paid'),
                                    'remaining_value' => $get('data.remaining_value'),
                                    'seller_value' => $get('data.seller_value'),
                                    'trail_value' => $get('data.trail_value')
                                ];
                    
                                $results = app(TrailOverviewComponent::class)->calculateFinancialValues($financialData, $businessData);
                    
                                $set('data.overviewData', $results);
                    
                                if (isset($results['payments_schedule'])) {
                                    $firstInstallment = collect($results['payments_schedule'])
                                        ->where('type', 'mensal')
                                        ->first();
                                        
                                    if ($firstInstallment && isset($firstInstallment['agency_commission_repeater'])) {
                                        $agency_commission_repeater = $get('data.agency_commission_repeater') ?? [];
                                        
                                        foreach ($agency_commission_repeater as $index => $item) {
                                            $entity_type = $item['entity_type'] ?? 'company';
                                            $entity_id = null;
                                            
                                            if ($entity_type === 'company') {
                                                $entity_id = $item['company_id'] ?? null;
                                            } else if ($entity_type === 'person') {
                                                $entity_id = $item['real_estate_id'] ?? null;
                                            }
                                            
                                            foreach ($firstInstallment['agency_commission_repeater'] as $commission) {
                                                $commission_entity_type = $commission['entity_type'] ?? null;
                                                $commission_entity_id = null;
                                                
                                                if ($commission_entity_type === 'company') {
                                                    $commission_entity_id = $commission['company_id'] ?? null;
                                                } else if ($commission_entity_type === 'person') {
                                                    $commission_entity_id = $commission['real_estate_id'] ?? null;
                                                }
                                                
                                                if ($commission_entity_type === $entity_type && $commission_entity_id == $entity_id) {
                                                    $set("data.agency_commission_repeater.{$index}.agency_commission_value", 
                                                        number_format($commission['commission_value'], 2, ',', '.'));
                                                    break;
                                                }
                                            }
                                        }
                                    }
                                }
                                
                                if (isset($results['payments_schedule'])) {
                                    $firstInstallment = collect($results['payments_schedule'])
                                        ->where('type', 'mensal')
                                        ->first();
                                        
                                    if ($firstInstallment && isset($firstInstallment['customer_service_commission_repeater'])) {
                                        $customer_service_repeater = $get('data.customer_service_commission_repeater') ?? [];
                                        
                                        foreach ($customer_service_repeater as $index => $item) {
                                            $entity_type = $item['entity_type'] ?? 'company';
                                            $entity_id = null;
                                            
                                            if ($entity_type === 'company') {
                                                $entity_id = $item['company_id'] ?? null;
                                            } else if ($entity_type === 'person') {
                                                $entity_id = $item['real_estate_id'] ?? null;
                                            }
                                            
                                            foreach ($firstInstallment['customer_service_commission_repeater'] as $commission) {
                                                $commission_entity_type = $commission['entity_type'] ?? null;
                                                $commission_entity_id = null;
                                                
                                                if ($commission_entity_type === 'company') {
                                                    $commission_entity_id = $commission['company_id'] ?? null;
                                                } else if ($commission_entity_type === 'person') {
                                                    $commission_entity_id = $commission['real_estate_id'] ?? null;
                                                }
                                                
                                                if ($commission_entity_type === $entity_type && $commission_entity_id == $entity_id) {
                                                    $set("data.customer_service_commission_repeater.{$index}.customer_service_commission_value", 
                                                        number_format($commission['commission_value'], 2, ',', '.'));
                                                    break;
                                                }
                                            }
                                        }
                                    }
                                }
                    
                                $livewire->dispatch('trail-calculated', $results);
                                $livewire->dispatch('refresh-trail');
                                
                                Notification::make()
                                    ->title('Cálculos atualizados')
                                    ->success()
                                    ->send();
                            })
                    ])
                    ->alignment(Alignment::Center),
                    Hidden::make('data.overviewData')
                        ->dehydrated(true)
        ];
    }   
}