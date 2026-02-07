<?php

namespace App\Filament\Resources;

use App\Filament\Resources\BusinessResource\BusinessTrailFormResource;
use App\Filament\Resources\FinancialResource\FinancialTrailFormResource;
use App\Filament\Resources\TicketResource\RelationManagers\TicketRelationManager;
use App\Filament\Resources\TrailResource\Pages;
use App\Filament\Resources\TrailResource\Widgets\TrailStatsOverview;
use App\Models\Company;
use App\Models\Enterprise;
use App\Models\Person;
use App\Models\Property;
use App\Models\Trail;
use App\Traits\Masks;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Wizard;
use Filament\Forms\Components\Wizard\Step;
use Filament\Forms\Components\ViewField;
use Filament\Forms\Form;
use Filament\Forms\Get;
use Filament\Infolists\Components\Grid;
use Filament\Infolists\Components\TextEntry;
use Filament\Infolists\Components\RepeatableEntry;
use Filament\Infolists\Infolist;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Tables\Actions\BulkActionGroup;
use Filament\Tables\Actions\CreateAction;
use Filament\Tables\Actions\DeleteBulkAction;
use Filament\Tables\Actions\EditAction;
use Filament\Tables\Actions\ViewAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class TrailResource extends Resource
{
    use Masks;

    protected static ?string $model = Trail::class;

    protected static ?string $modelLabel = 'Trilha';
    protected static ?string $pluralModelLabel = 'Trilhas';

    protected static ?string $navigationIcon = 'heroicon-m-presentation-chart-bar';

    public static function form(Form $form): Form
    {
        return $form
            ->columns(1)
            ->schema([
                Wizard::make([
                    Step::make('Informações administrativas')
                        ->columns(2)
                        ->schema([
                            Select::make('seller_id')
                                ->label('Selecionar vendedor')
                                ->multiple()
                                ->live()
                                ->searchable()
                                ->preload()
                                ->options(function () {
                                    return Person::whereHas('roles', function ($query) {
                                        $query->where('name', 'seller');
                                        })->pluck('name', 'id');
                                })
                               ->required()
                               ->afterStateUpdated(function ($state) {
                                    $persons = Person::find($state);
                                    foreach ($persons as $person) {
                                        if ($person && empty($person->phone)){
                                            Notification::make()
                                                ->title("Alerta")
                                                ->body("{$person->name} não tem telefone cadastrado")
                                                ->danger()
                                                ->send();
                                        }
                                    }
                               }),
                            Select::make('company_id')
                                ->label('Selecionar parceiro')
                                ->multiple()
                                ->live()
                                ->searchable()
                                ->preload()
                                ->options(function() {
                                    return Company::select('id', 'fantasy_name', 'social_reason')
                                        ->whereNotNull('fantasy_name')
                                        ->orWhereNotNull('social_reason')
                                        ->get()
                                        ->mapWithKeys(function ($company) {
                                            return [$company->id => $company->fantasy_name ?: $company->social_reason ?: "Empresa {$company->id}"];
                                        });
                                })                             
                               ->required()
                               ->afterStateUpdated(function ($state) {
                                $companies = Company::find($state);
                                foreach ($companies as $company) {
                                    if ($company && empty($company->phone)){
                                        Notification::make()
                                            ->title("Alerta")
                                            ->body("{$company->fantasy_name} não tem telefone cadastrado")
                                            ->danger()
                                            ->send();
                                    }
                                }
                           }),
                            Select::make('client_id')
                                ->label('Selecionar comprador')
                                ->live()
                                ->searchable()
                                ->preload()
                                ->options(function() {
                                    return Person::whereHas('roles', function($query) {
                                        $query->where('name', 'client');
                                    })->pluck('name', 'id');
                                })                              
                               ->required(),
                            Select::make('real_estate_id')
                                ->label('Selecionar corretor')
                                ->multiple()
                                ->live()
                                ->searchable()
                                ->preload()
                                ->options(function() {
                                    return Person::whereHas('roles', function($query) {
                                        $query->where('name', 'real estate');
                                    })->pluck('name', 'id');
                                })                                
                                ->afterStateUpdated(function ($state) {
                                    $persons = Person::find($state);
                                    foreach($persons as $person) {
                                        if ($person && empty($person->phone)){
                                            Notification::make()
                                                ->title("Alerta")
                                                ->body("{$person->name} não tem telefone cadastrado")
                                                ->danger()
                                                ->send();
                                        }
                                    }
                               }),
                            Select::make('enterprise_id')
                                ->label('Selecionar empreendimento')
                                ->live()
                                ->searchable()
                                ->preload()
                                ->options(Enterprise::pluck('name', 'id'))
                                ->required(),
                            Select::make('property_id')
                                ->label('Selecionar unidade')
                                ->live()
                                ->searchable()
                                ->preload()
                                ->options(function (Get $get) {
                                    $enterpriseId = $get('enterprise_id');                                    
                                    if (!$enterpriseId) {
                                        return [];
                                    }
                                    
                                    $properties = Property::where('enterprise_id', $enterpriseId)->get();                                    
                                    return $properties->pluck('name', 'id')->toArray();
                                })
                                ->afterStateUpdated(function ($state, callable $set) {
                                    if ($state) {
                                        $property = Property::find($state);
                                        if ($property) {
                                            $originalValue = $property->getOriginal('value');
                                            $originalValue = $originalValue * 100;
                                            $formattedValue = number_format($originalValue / 100, 2, ',', '.');
                                            $set('value', $formattedValue);
                                        }
                                    }
                                })
                                ->required(),
                        ]),
                    Step::make('Informações do negócio')
                        ->schema(BusinessTrailFormResource::form()),
                    Step::make('Informações financeiras')
                        ->schema(FinancialTrailFormResource::form()),
                    Step::make('Resumo da trilha')
                        ->schema([
                            ViewField::make('table-overview-wrapper')
                                ->view('filament.resources.trail-resource.partials.table-overview-wrapper')
                                ->viewData([
                                    'component' => 'trail-overview-component',
                                ])
                                ->columnSpanFull(),
                        ])
                    ])
                ->skippable()
            ]);
    }
    
    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('sellers.name')
                ->label('Vendedor')
                ->sortable()
                ->searchable(),
                TextColumn::make('client.name')
                    ->label('Comprador')
                    ->sortable()
                    ->searchable(),
                TextColumn::make('property.enterprise.name')
                ->label('Empreendimento')
                ->sortable()
                ->searchable(),
                TextColumn::make('property.name')
                ->label('Unidade')
                ->sortable()
                ->searchable(),
                TextColumn::make('created_at')
                    ->label('Data de criação')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('updated_at')
                    ->label('Data de atualização')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
            ])
            ->actions([
                EditAction::make(),
                ViewAction::make(),
            ])
            ->bulkActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ])
            ->emptyStateActions([
                CreateAction::make(),
            ]);
    }

    public static function editForm(Form $form): Form 
    {
        return $form
        ->columns(1)
        ->schema([
            Wizard::make([
                Step::make('Informações administrativas')
                    ->columns(2)
                    ->schema([
                        Select::make('data.seller_id')
                            ->label('Selecionar vendedor')
                            ->multiple()
                            ->live()
                            ->searchable()
                            ->preload()
                            ->options(function () {
                                return Person::whereHas('roles', function ($query) {
                                    $query->where('name', 'seller');
                                })->pluck('name', 'id');
                            })
                            ->required(),
                        Select::make('data.company_id')
                            ->label('Selecionar parceiro')
                            ->multiple()
                            ->live()
                            ->searchable()
                            ->preload()
                            ->options(function() {
                                return Company::select('id', 'fantasy_name', 'social_reason')
                                    ->whereNotNull('fantasy_name')
                                    ->orWhereNotNull('social_reason')
                                    ->get()
                                    ->mapWithKeys(function ($company) {
                                        return [$company->id => $company->fantasy_name ?: $company->social_reason ?: "Empresa {$company->id}"];
                                    });
                            })                             
                            ->required(),
                        Select::make('data.client_id')
                            ->label('Selecionar comprador')
                            ->live()
                            ->searchable()
                            ->preload()
                            ->options(function() {
                                return Person::whereHas('roles', function($query) {
                                    $query->where('name', 'client');
                                })->pluck('name', 'id');
                            })                              
                            ->required(),
                        Select::make('data.real_estate_id')
                            ->label('Selecionar corretor')
                            ->multiple()
                            ->live()
                            ->searchable()
                            ->preload()
                            ->options(function() {
                                return Person::whereHas('roles', function($query) {
                                    $query->where('name', 'real estate');
                                })->pluck('name', 'id');
                            })                                
                            ->required(),
                        Select::make('data.enterprise_id')
                            ->label('Selecionar empreendimento')
                            ->live()
                            ->searchable()
                            ->preload()
                            ->options(Enterprise::pluck('name', 'id'))
                            ->required(),
                        Select::make('data.property_id')
                            ->label('Selecionar unidade')
                            ->live()
                            ->searchable()
                            ->preload()
                            ->options(function (Get $get) {
                                $enterpriseId = $get('enterprise_id');                                    
                                if (!$enterpriseId) {
                                    return [];
                                }
                                
                                $properties = Property::where('enterprise_id', $enterpriseId)->get();                                    
                                return $properties->pluck('name', 'id')->toArray();
                            })
                            ->afterStateUpdated(function ($state, callable $set) {
                                if ($state) {
                                    $property = Property::find($state);
                                    if ($property) {
                                        $originalValue = $property->getOriginal('value');
                                        $originalValue = $originalValue * 100;
                                        $formattedValue = number_format($originalValue / 100, 2, ',', '.');
                                        $set('value', $formattedValue);
                                    }
                                }
                            })
                            ->required(),

                    ]),
                Step::make('Informações do negócio')
                    ->schema(BusinessTrailFormResource::editForm()),
                Step::make('Informações financeiras')
                    ->schema(FinancialTrailFormResource::editForm()),
                Step::make('Resumo da trilha')
                    ->schema([
                        ViewField::make('table-overview-wrapper')
                            ->view('filament.resources.trail-resource.partials.table-overview-wrapper')
                            ->viewData([
                                'component' => 'trail-overview-component',
                            ])
                            ->columnSpanFull(),
                    ])
                
                ])
            ->skippable()
        ]);
    }

    public static function infolist(Infolist $infolist): Infolist
    {
        return $infolist
            ->schema([
                Grid::make(4)
                    ->schema([
                        TextEntry::make('sellers.name')
                            ->label('Vendedor'),
                        TextEntry::make('client.name')
                            ->label('Comprador'),
                        TextEntry::make('enterprise.name')
                            ->label('Empreendimento'),
                        TextEntry::make('property.name')
                            ->label('Unidade'),
                    ]),
                Grid::Make(2)
                    ->schema([
                        TextEntry::make('balloon_start_month')
                            ->label('Mês de início')
                            ->formatStateUsing(function ($state) {
                                $months = [
                                    1 => 'Janeiro',
                                    2 => 'Fevereiro',
                                    3 => 'Março',
                                    4 => 'Abril',
                                    5 => 'Maio',
                                    6 => 'Junho',
                                    7 => 'Julho',
                                    8 => 'Agosto',
                                    9 => 'Setembro',
                                    10 => 'Outubro',
                                    11 => 'Novembro',
                                    12 => 'Dezembro',
                                ];
                                return $months[intval($state)] ?? $state;
                            }),
                        TextEntry::make('installments')
                            ->label('Tempo de trilha'),
                        TextEntry::make('data.value')
                            ->label('Valor de tabela')
                            ->formatStateUsing(function ($state) {
                                $float = floatval(str_replace(',', '.', str_replace('.', '', $state)));
                                return 'R$ ' . number_format($float, 2, ',', '.');
                            }),
                        TextEntry::make('data.projected_final_value')
                            ->label('Valor final previsto')
                            ->formatStateUsing(function ($state) {
                                $float = floatval(str_replace(',', '.', str_replace('.', '', $state)));
                                return 'R$ ' . number_format($float, 2, ',', '.');
                            }),
                        TextEntry::make('data.down_payment')
                            ->label('Pago na Trilha válido como entrada')
                            ->formatStateUsing(function ($state) {
                                $float = floatval(str_replace(',', '.', str_replace('.', '', $state)));
                                return 'R$ ' . number_format($float, 2, ',', '.');
                            }),
                        TextEntry::make('data.total_trail_value')
                            ->label('Total pago na Trilha')
                            ->formatStateUsing(function ($state) {
                                $float = floatval(str_replace(',', '.', str_replace('.', '', $state)));
                                return 'R$ ' . number_format($float, 2, ',', '.');
                            }),
                        TextEntry::make('data.remaining_value')
                            ->label('Salvo previsto a quitar')
                            ->formatStateUsing(function ($state) {
                                $float = floatval(str_replace(',', '.', str_replace('.', '', $state)));
                                return 'R$ ' . number_format($float, 2, ',', '.');
                            }),
                        TextEntry::make('data.seller_value')
                            ->label('Recebido pelo vendedor no saldo')
                            ->formatStateUsing(function ($state) {
                                $float = floatval(str_replace(',', '.', str_replace('.', '', $state)));
                                return 'R$ ' . number_format($float, 2, ',', '.');
                            }),
                        TextEntry::make('data.management_total_commission')
                            ->label('Recebido pela Trilha no saldo')
                            ->formatStateUsing(function ($state) {
                                $float = floatval(str_replace(',', '.', str_replace('.', '', $state)));
                                return 'R$ ' . number_format($float, 2, ',', '.');
                            }),
                        TextEntry::make('data.condo_value')
                            ->label('Valor de condomínio')
                            ->formatStateUsing(function ($state) {
                                $float = floatval(str_replace(',', '.', str_replace('.', '', $state)));
                                return 'R$ ' . number_format($float, 2, ',', '.');
                            }),
                        TextEntry::make('data.property_tax_value')
                            ->label('Valor anual de IPTU')
                            ->formatStateUsing(function ($state) {
                                $float = floatval(str_replace(',', '.', str_replace('.', '', $state)));
                                return 'R$ ' . number_format($float, 2, ',', '.');
                            }),
                        ]),
                Grid::make(2)
                    ->schema([
                        TextEntry::make('data.total_commission')
                            ->label('Valor total da comissão')
                            ->formatStateUsing(function ($state) {
                                $float = floatval(str_replace(',', '.', str_replace('.', '', $state)));
                                return 'R$ ' . number_format($float, 2, ',', '.');
                            }),
                    ]),
                Grid::make(2)
                    ->schema([
                        TextEntry::make('data.agency_commission_repeater.0.entity_type')
                            ->label('Agenciamento')
                            ->formatStateUsing(function ($state, $record) {
                                $repeaterItem = $record->data['agency_commission_repeater'][0] ?? null;
                                if (!$repeaterItem) return 'N/A';
                                
                                if (($repeaterItem['entity_type'] ?? '') === 'company' && !empty($repeaterItem['company_id'])) {
                                    $company = Company::find($repeaterItem['company_id']);
                                    return $company?->fantasy_name ?: $company?->social_reason ?: 'Empresa';
                                } elseif (($repeaterItem['entity_type'] ?? '') === 'person' && !empty($repeaterItem['real_estate_id'])) {
                                    $person = Person::find($repeaterItem['real_estate_id']);
                                    return $person?->name ?: 'Corretor';
                                }
                                
                                return 'N/A';
                            }),
                        TextEntry::make('data.agency_total_commission')
                            ->label('Comissão total')
                            ->formatStateUsing(function ($state) {
                                $float = floatval(str_replace(',', '.', str_replace('.', '', $state)));
                                return 'R$ ' . number_format($float, 2, ',', '.');
                            }),
                        TextEntry::make('data.customer_service_commission_repeater.0.entity_type')
                            ->label('Atendimento')
                            ->formatStateUsing(function ($state, $record) {
                                $repeaterItem = $record->data['customer_service_commission_repeater'][0] ?? null;
                                if (!$repeaterItem) return 'N/A';
                                
                                if (($repeaterItem['entity_type'] ?? '') === 'company' && !empty($repeaterItem['company_id'])) {
                                    $company = Company::find($repeaterItem['company_id']);
                                    return $company?->fantasy_name ?: $company?->social_reason ?: 'Empresa';
                                } elseif (($repeaterItem['entity_type'] ?? '') === 'person' && !empty($repeaterItem['real_estate_id'])) {
                                    $person = Person::find($repeaterItem['real_estate_id']);
                                    return $person?->name ?: 'Corretor';
                                }
                                
                                return 'N/A';
                            }),
                        TextEntry::make('data.customer_service_total_commission')
                            ->label('Comissão total')
                            ->formatStateUsing(function ($state) {
                                $float = floatval(str_replace(',', '.', str_replace('.', '', $state)));
                                return 'R$ ' . number_format($float, 2, ',', '.');
                            }),
                        TextEntry::Make('data.management_total_commission')
                            ->label('Gestão da Trilha')
                            ->formatStateUsing(function ($state) {
                                $float = floatval(str_replace(',', '.', str_replace('.', '', $state)));
                                return 'R$ ' . number_format($float, 2, ',', '.');
                            }),
                        
                    ]),
            ]);
    }

    public static function getRelations(): array
    {
        return [
            TicketRelationManager::class,
        ];
    }

    public static function getWidgets(): array
    {
        return [
            TrailStatsOverview::class,
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListTrails::route('/'),
            'create' => Pages\CreateTrail::route('/create'),
            'view' => Pages\ViewTrail::route('/{record}'),
            'edit' => Pages\EditTrail::route('/{record}/edit'),
            'planner' => Pages\PlanTrail::route('/{record}/planner')
        ];
    }

    public static function getNavigationBadge(): ?string
    {
        return static::getModel()::count();
    }

}
