<?php

namespace App\Enums;

use Filament\Support\Contracts\HasLabel;

enum CompanyTypeEnum: string implements HasLabel
{
    case MEI = 'mei';
    case LIMITED = 'ltda';
    case INDIVIDUAL = 'individual';
    case ASSOCIATION = 'association';

    public function getLabel(): ?string
    {
        return match ($this) {
            self::MEI => 'Mei',
            self::LIMITED => 'LTDA',
            self::INDIVIDUAL => 'Individual',
            self::ASSOCIATION => 'Associação',
        };
    }
}
