<?php

namespace App\Filament\Resources\PropertyResource\Forms;

use Filament\Forms\Components\Grid;
use Filament\Forms\Components\TextInput;
use Filament\Support\RawJs;

class PropertyTrailFormResource
{
    public static function form(): array
    {
        return [
            Grid::make([
                'sm' => 1,
                'lg' => 2,
            ])
            ->schema([
                TextInput::make('registration_number')
                    ->label('Matrícula')
                    ->maxLength(50)
                    ->required(),
                TextInput::make('unity_number')
                    ->label('Número da Unidade')
                    ->hint('401-C')
                    ->maxLength(20)
                    ->required(),
                TextInput::make('garage_number')
                    ->label('Box da Garagem')
                    ->maxLength(4),
                TextInput::make('square_meter')
                    ->label('Tamanho da Unidade')
                    ->hint('55,02')
                    ->postfix('m2')
//                    ->maxLength(6)
                    ->mask(RawJs::make(<<<'JS'
                        $input.length > 5 ? '999,99' : '99,99'
                    JS))
                    ->required(),
                TextInput::make('water_register')
                    ->label('Registro de água'),
                TextInput::make('unity_tax_number')
                    ->label('Inscrição IPTU'),
            ])
        ];
    }

}
