<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasLabel;

enum MaritalStatusEnum: string implements HasLabel, HasColor
{
    case MARRIED = 'married';
    case SINGLE = 'single';
    case STABLE_UNION = 'stable union';
    case DIVORCED = 'divorced';


    public function getLabel(): ?string
    {
        return match ($this) {
            self::MARRIED => 'casado',
            self::SINGLE => 'solteiro',
            self::STABLE_UNION => 'união estavel',
            self::DIVORCED => 'divorciado',
        };
    }

    public function getColor(): ?string
    {
        return match ($this) {
            self::MARRIED => 'danger',
            self::SINGLE => 'success',
            self::STABLE_UNION => 'danger',
            self::DIVORCED => 'success',
        };
    }
}
