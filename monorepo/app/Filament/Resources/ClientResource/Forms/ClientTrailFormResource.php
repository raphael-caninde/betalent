<?php

namespace App\Filament\Resources\ClientResource\Forms;

use App\Traits\Masks;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Grid;
use Filament\Forms\Components\SpatieMediaLibraryFileUpload;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Set;
use Illuminate\Support\Str;

class ClientTrailFormResource
{
    use Masks;

    public static function form(): array
    {
        return [
            Grid::make([
                'sm' => 1,
                'lg' => 2,
            ])
            ->relationship('client')
            ->schema([
                TextInput::make('name')
                    ->label('Nome completo')
                    ->live(true)
                    ->afterStateUpdated(fn (Set $set, ?string $state) => $set('name', Str::upper($state)))
                    ->maxLength(200)
                    ->required(),
                TextInput::make('cpf')
                    ->label('CPF')
                    ->mask(Masks::documents())
                    ->required(),
                TextInput::make('email')
                    ->label('Email')
                    ->email()
                    ->required(),
                TextInput::make('phone')
                    ->label('Telefone')
                    ->tel()
                    ->mask('(99) 99999-9999')
                    ->maxLength(20)
                    ->required(),
                DatePicker::make('birthdate')
                    ->label('Data de Nascimento')
                    ->required(),
                TextInput::make('profession')
                    ->label('Profissão')
                    ->required(),
//                SpatieMediaLibraryFileUpload::make('proof_of_income')
//                    ->label('Anexo Comprovante de Renda')
//                    ->visibility('public'),
            ])
        ];
    }
}
