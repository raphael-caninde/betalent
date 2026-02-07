<?php

namespace App\Filament\Resources\Forms;

use App\Enums\FinancialAccountTransferTypeEnum;
use Filament\Forms\Components\Grid;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\ToggleButtons;
use Filament\Forms\Get;
use Filament\Support\RawJs;

class FinancialAccountForm
{
    public static function isPixSelected(Get $get, string $prefix): bool
    {
        return $get($prefix . "transfer_type") === 'PIX';
    }

    public static function form(?string $prefix = null): array
    {
        $prefix = $prefix ? "$prefix." : "";

        return [
            Grid::make([
                'sm' => 1,
                'lg' => 3,
            ])->schema([
                ToggleButtons::make($prefix . 'transfer_type')
                    ->label('')
                    ->options(FinancialAccountTransferTypeEnum::class)
                    ->grouped()
                    ->inline()
                    ->extraAttributes([
                        'style' => 'width: 100%;'
                    ])
                    ->default('PIX')
                    ->live()
                    ->columnSpanFull(),
                Select::make($prefix . 'transfer_data.pix_key_type')
                    ->label('Tipo da Chave')
                    ->options([
                        'CPF' => 'CPF',
                        'CNPJ' => 'CNPJ',
                        'EMAIL' => 'EMAIL',
                        'PHONE' => 'TELEFONE',
                        'RANDON' => 'CHAVE ALEATÓRIA',
                    ])
                    ->hidden(fn (Get $get) => ! self::isPixSelected($get, $prefix))
                    ->required(fn (Get $get) => self::isPixSelected($get, $prefix)),
                TextInput::make($prefix . 'transfer_data.pix_key')
                    ->label('Chave')
                    ->hidden(fn (Get $get) => ! self::isPixSelected($get, $prefix))
                    ->required(fn (Get $get) => self::isPixSelected($get, $prefix)),
                TextInput::make($prefix . 'transfer_data.owner_account_name')
                    ->label('Nome proprietário da conta')
                    ->hidden(fn (Get $get) => self::isPixSelected($get, $prefix))
                    ->required(fn (Get $get) => ! self::isPixSelected($get, $prefix)),
                TextInput::make($prefix . 'transfer_data.owner_account_cpf_cnpj')
                    ->label('CPF/CNPJ')
                    ->mask(RawJs::make(<<<'JS'
                                    $input.length < 15 ? '999.999.999-99' : '99.999.999/9999-99'
                                JS))
                    ->hidden(fn (Get $get) => self::isPixSelected($get, $prefix))
                    ->required(fn (Get $get) => ! self::isPixSelected($get, $prefix)),
                TextInput::make($prefix . 'transfer_data.account_agency')
                    ->label('Agência')
                    ->numeric()
                    ->hidden(fn (Get $get) => self::isPixSelected($get, $prefix))
                    ->required(fn (Get $get) => ! self::isPixSelected($get, $prefix)),
                TextInput::make($prefix . 'transfer_data.account_number')
                    ->label('Número da Conta')
                    ->mask('99999999')
                    ->numeric()
                    ->hidden(fn (Get $get) => self::isPixSelected($get, $prefix))
                    ->required(fn (Get $get) => ! self::isPixSelected($get, $prefix)),
                TextInput::make($prefix . 'transfer_data.account_digit')
                    ->label('Dígito')
                    ->mask('99')
                    ->numeric()
                    ->hidden(fn (Get $get) => self::isPixSelected($get, $prefix))
                    ->required(fn (Get $get) => ! self::isPixSelected($get, $prefix)),
            ])
        ];
    }
}
