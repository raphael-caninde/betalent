<?php

namespace App\Enums;

use Filament\Support\Contracts\HasLabel;

enum CompositionTypeEnum: string implements HasLabel
{
    case INTERNAL = 'internal';
    case REAL_STATE_OFFICE = 'real_state_office';
    case REAL_STATE_BROKER = 'real_state_broker';
    case OTHER = 'other';
    case SELLER = 'seller';

    public function getLabel(): ?string
    {
        return match ($this) {
            self::INTERNAL => 'Interno',
            self::REAL_STATE_OFFICE => 'Imobiliária',
            self::REAL_STATE_BROKER => 'Corretor',
            self::OTHER => 'Outro',
            self::SELLER => 'Vendedor',
        };
    }
}
