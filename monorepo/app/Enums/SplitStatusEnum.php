<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasLabel;

enum SplitStatusEnum: string implements HasLabel, HasColor
{
    case CONFIRMED = 'confirmed';
    case PENDING = 'pending';
    case CANCELED = 'canceled';
    case WAYT_TRANSFER = 'wait_transfer';

    public function getLabel(): ?string
    {
        return match ($this) {
            self::CONFIRMED => 'Pago',
            self::PENDING => 'Pendente',
            self::CANCELED => 'Cancelado',
            self::WAYT_TRANSFER => 'Aguardando transferencia',
        };
    }

    public function getColor(): string | array | null
    {
        return match ($this) {
            self::CONFIRMED => 'success',
            self::PENDING => 'primary',
            self::CANCELED => 'danger',
            self::WAYT_TRANSFER => 'warning',
        };
    }
}
