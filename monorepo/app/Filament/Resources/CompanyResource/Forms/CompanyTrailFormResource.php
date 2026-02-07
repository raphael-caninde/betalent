<?php

namespace App\Filament\Resources\CompanyResource\Forms;

use App\Models\Address;
use App\Models\City;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Grid;
use Filament\Forms\Components\Group;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\ToggleButtons;
use Filament\Forms\Get;
use Filament\Forms\Set;
use Filament\Support\RawJs;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class CompanyTrailFormResource
{
    public static function isEnterprise(Get $get): bool
    {
        return $get('type') === 'pj';
    }

    public static function isTypeSelected(Get $get): bool
    {
        return is_null($get('type'));
    }

    public static function form(): array
    {
        return [
            Grid::make([
                'sm' => 1,
                'lg' => 2,
            ])
            ->schema([
                Group::make()
                    ->schema([
                        ToggleButtons::make('type')
                            ->label('')
                            ->options([
                                'pj' => 'Empresa',
                                'pf' => 'Pessoa Física',
                            ])
                            ->colors([
                                'pj' => 'info',
                                'pf' => 'warning',
                            ])
                            ->grouped()
                            ->inline()
                            ->extraAttributes([
                                'style' => 'width: 100%;'
                            ])
                            ->default('pj')
                            ->live()
                    ])
                    ->columnSpanFull(),
                TextInput::make('social_reason')
                    ->label('Razão social')
                    ->maxLength(255)
                    ->hidden(fn (Get $get) => ! self::isEnterprise($get))
                    ->required(fn (Get $get) => self::isEnterprise($get)),
                TextInput::make('fantasy_name')
                    ->label(function (Get $get) {
                        return self::isEnterprise($get)
                            ? "Nome fantasia"
                            : "Nome completo";
                    })
                    ->live(true)
                    ->afterStateUpdated(fn (Set $set, ?string $state) => $set('name', Str::upper($state)))
                    ->maxLength(200)
                    ->required(),
                TextInput::make('cnpj')
                    ->label(function (Get $get) {
                        return self::isEnterprise($get)
                            ? "CNPJ"
                            : "CPF";
                    })
                    ->mask(RawJs::make(<<<'JS'
                            $input.length < 15 ? '999.999.999-99' : '99.999.999/9999-99'
                        JS))
                    ->required(),
                TextInput::make('creci')
                        ->label('Creci')
                        ->maxLength(255)
                        ->required(),
                TextInput::make('email')
                    ->label('Email')
                    ->email()
                    ->required(),
                DatePicker::make('birthdate')
                    ->label('Data de Nascimento')
                    ->hidden(fn (Get $get) => self::isEnterprise($get))
                    ->required(fn (Get $get) => ! self::isEnterprise($get)),
                Select::make('address_id')
                    ->label('Endereço')
                    ->hint("inicie digitando o CEP da rua para buscar, ou o número do imóvel")
                    ->preload()
                    ->searchable()
                    ->createOptionForm([
                        Group::make([
                            TextInput::make('zip_code')
                                ->label('CEP')
                                ->live(onBlur: true)
                                ->afterStateUpdated(function ($state, Set $set) {
                                    if (blank($state)) {
                                        return;
                                    }

                                    try {
                                        $cepData = Http::get("https://viacep.com.br/ws/{$state}/json/")
                                            ->throw()
                                            ->json();
                                    } catch (RequestException $e) {
                                        return;
                                    }
                                    $set('city_id', City::where('description', $cepData['localidade'])->first()->id ?? null);
                                    $set('neighborhood', $cepData['bairro'] ?? null);
                                    $set('street', $cepData['logradouro'] ?? null);
                                    $set('number', $cepData['logradouro'] ?? null);
                                }),
                            Select::make('city_id')
                                ->label('Cidade')
                                ->required()
                                ->options(City::all()->pluck('description', 'id')),
                            TextInput::make('street')
                                ->label('Rua')
                                ->required()
                                ->minLength(3)
                                ->maxLength(255),
                            TextInput::make('neighborhood')
                                ->label('Bairro')
                                ->required()
                                ->minLength(3)
                                ->maxLength(255),
                            TextInput::make('number')
                                ->label('Número')
                                ->integer()
                                ->required(),
                            TextInput::make('complement')
                                ->label('Complemento')
                                ->minLength(3)
                                ->maxLength(255),
                        ])->columns(2),
                    ])
                    ->createOptionUsing(function (array $data) {
                        return Address::create($data);
                    })
                    ->getSearchResultsUsing(
                        fn (string $search): array =>
                        Address::select('id', DB::raw("CONCAT(street, ', ', number,' - ', neighborhood, ' [', zip_code, '] ') as concatenated_value"))
                            ->having('concatenated_value', 'like', "%{$search}%")
                            ->limit(50)
                            ->pluck('concatenated_value', 'id')
                            ->toArray()
                    )
                    ->getOptionLabelUsing(function ($value): ?string {
                        $product = Address::select('id', DB::raw("CONCAT(street, ', ', number,' - ', neighborhood, ' [', zip_code, '] ') as concatenated_value"))
                            ->having('concatenated_value', 'like', "%{$value}%")
                            ->first();

                        return $product ? $product->concatenated_value : null;
                    }),
                TextInput::make('phone')
                    ->label('Telefone')
                    ->mask('(99) 99999-9999')
                    ->tel()
                    ->required()
                    ->minLength(11)
                    ->maxLength(15),
                ])
        ];
    }
}
