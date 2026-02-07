<?php

namespace App\Filament\Resources\Components;

use App\Models\Address;
use App\Models\City;
use Filament\Forms\Components\Group;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Illuminate\Support\Facades\Http;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\DB;
use Filament\Notifications\Notification;


    class AddressSelect
    {
        public static function make(string $fieldName, string $label = 'Endereço')
        {
            return Select::make(name: $fieldName)
                    ->label($label)
                    ->hint("Inicie digitando o CEP da rua para buscar")
                    ->preload()
                    ->searchable()
                    ->createOptionForm([
                        Group::make([
                            TextInput::make('zip_code')
                                    ->label('CEP')
                                    ->live(onBlur: true)
                                    ->afterStateUpdated(function ($state, $set) {
                                        if (blank($state)) {
                                            return;
                                        }
                                        $state = str_replace(' ', '', $state);
                                        $set('zip_code', $state);

                                        try {
                                            $cepData = Http::get("https://viacep.com.br/ws/{$state}/json/")
                                                ->throw()
                                                ->json();

                                            if (isset($cepData['erro'])) {
                                                Notification::make()
                                                    ->title('CEP inválido')
                                                    ->body('O CEP informado não foi encontrado. Por favor, verifique e tente novamente.')
                                                    ->danger()
                                                    ->send();

                                                $set('city_id', null);
                                                $set('neighborhood', null);
                                                $set('street', null);
                                                $set('number', null);
                                                return;
                                            }

                                            $set('city_id', City::where('description', $cepData['localidade'])->first()->id ?? null);
                                            $set('neighborhood', $cepData['bairro'] ?? null);
                                            $set('street', $cepData['logradouro'] ?? null);
                                            $set('number', $cepData['logradouro'] ?? null);

                                        } catch (RequestException $e) {
                                            Notification::make()
                                                ->title('Erro ao buscar o CEP')
                                                ->body('Não foi possível buscar informações do CEP. Verifique sua conexão e tente novamente.')
                                                ->danger()
                                                ->send();
                                        }
                                    })
                                    ,              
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
                                ->minValue(0)
                                ->maxValue(99999)
                                ->required(),
                            TextInput::make('complement')
                                ->label('Complemento')
                                ->minLength(3)
                                ->maxLength(255),
                        ])->columns(2),
                    ])
                    ->createOptionUsing(function (array $data) {
                        return Address::create($data)->id;
                    })
                    ->getSearchResultsUsing(function (string $search): array {
                        return Address::select('id', DB::raw("CONCAT(street, ', ', number, ' - ', neighborhood, ' [', zip_code, '] ') as concatenated_value"))
                            ->where(function ($query) use ($search) {
                                $query->orWhere('street', 'like', "%{$search}%")
                                    ->orWhere('neighborhood', 'like', "%{$search}%")
                                    ->orWhere('zip_code', 'like', "%{$search}%");
                            })
                            ->limit(50)
                            ->pluck('concatenated_value', 'id')
                            ->toArray();
                    })
                    ->getOptionLabelUsing(function ($value): ?string {
                        $address = Address::select('id', DB::raw("CONCAT(street, ', ', number, ' - ', neighborhood, ' [', zip_code, '] ') as concatenated_value"))
                            ->where('id', $value)
                            ->first();

                        return $address ? $address->concatenated_value : null;
                    });
        }
    }
