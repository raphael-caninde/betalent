<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasLabel;

enum FinancialAccountTransferTypeEnum: string implements HasLabel, HasColor
{
    case PIX = 'PIX';
    case BANK_ACCOUNT = 'CONTA CORRENTE';

    public function getLabel(): ?string
    {
        return match ($this) {
            self::PIX => 'PIX',
            self::BANK_ACCOUNT => 'CONTA BANCÁRIA',
        };
    }

    public function getColor(): string | array | null
    {
        return match ($this) {
            self::PIX => 'warning',
            self::BANK_ACCOUNT => 'primary',
        };
    }
}
