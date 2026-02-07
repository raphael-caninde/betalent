<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasLabel;

enum PropertyStatusEnum: string implements HasLabel, HasColor
{
    case ACTIVE = 'active';
    case INACTIVE = 'inative';
    case IN_TRAIL = 'in_trail';
    case PENDING = 'pending';
    case PENDING_SUBSCRIPTION
    = 'pending_subscription';

    public function getLabel(): ?string
    {
        return match ($this) {
            self::ACTIVE => 'Ativo',
            self::INACTIVE => 'Inativo',
            self::IN_TRAIL => 'Em trilha',
            self::PENDING => 'Pendente',
            self::PENDING_SUBSCRIPTION => 'Assinatura Pendente',
        };
    }

    public function getColor(): ?string
    {
        return match ($this) {
            self::ACTIVE => 'success',
            self::INACTIVE => 'danger',
            self::IN_TRAIL => 'gray',
            self::PENDING => 'warning',
            self::PENDING_SUBSCRIPTION => 'orange'
        };
    }
}
