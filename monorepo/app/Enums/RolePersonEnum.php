<?php

namespace App\Enums;

use Filament\Support\Contracts\HasLabel;

enum RolePersonEnum: string implements HasLabel
{
    case CLIENT = 'Client';
    case SELLER = 'Seller';
    case SPOUSE = 'Spouse';
    case CAPTUR = 'Captur';
    case REAL_ESTATE = 'Real Estate';
    case SUPER_ADMIN = 'Super Admin';
    case RESPONSIBLE = 'Responsible';

    public function getLabel(): ?string
    {
        return match ($this) {
            self::CLIENT => 'Client',
            self::SELLER => 'Seller',
            self::SPOUSE => 'Spouse',
            self::CAPTUR => 'Captur',
            self::REAL_ESTATE => 'Real Estate',
            self::SUPER_ADMIN => 'Super Admin',
            self::RESPONSIBLE => 'Responsible',
        };
    }
}
