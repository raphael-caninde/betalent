<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasLabel;

enum SplitTypeEnum: string implements HasLabel, HasColor
{
    case DEPOSIT = 'deposit';
    case WITHDRAW = 'withdraw';
    case TRANSFER = 'transfer';

    public function getLabel(): ?string
    {
        return match ($this) {
            self::DEPOSIT => 'Depósito',
            self::WITHDRAW => 'Saque',
            self::TRANSFER => 'Transferencia',
        };
    }

    public function getColor(): string | array | null
    {
        return match ($this) {
            self::DEPOSIT => 'success',
            self::WITHDRAW => 'danger',
            self::TRANSFER => 'warning',
        };
    }
}
