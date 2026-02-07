<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasLabel;

enum SplitMethodEnum: string implements HasLabel, HasColor
{
    case PIX = 'pix';
    case INTERNAL = 'internal';

    public function getLabel(): ?string
    {
        return match ($this) {
            self::PIX => 'PIX',
            self::INTERNAL => 'Interno',
        };
    }

    public function getColor(): string | array | null
    {
        return match ($this) {
            self::PIX => 'success',
            self::INTERNAL => 'danger',
        };
    }
}
