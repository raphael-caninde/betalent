<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasLabel;

enum FeatureTypeEnum: string implements HasLabel, HasColor
{
    case ENTERPRISE = 'ENTERPRISE';
    case PROPERTY = 'PROPERTY';

    public function getLabel(): ?string
    {
        return match ($this) {
            self::ENTERPRISE => 'EMPREENDIMENTO',
            self::PROPERTY => 'IMÓVEL',
        };
    }

    public function getColor(): string | array | null
    {
        return match ($this) {
            self::ENTERPRISE => 'success',
            self::PROPERTY => 'info',
        };
    }
}
