<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasLabel;

enum ClientsStatusEnum: string implements HasLabel, HasColor
{
    case IN_TRAIL = 'in_trail';
    case INSUFICIENT_INCOME = 'Insufficient_income';
    case WAIT_PROPERTY = 'wait_property';
    case IN_SERVICE = 'in_service';
    case FOCUS_NOW = 'focus_now';
    case WAIT = 'wait';
    case LOST_CONTACT = 'lost_contact';

    public function getLabel(): ?string
    {
        return match ($this) {
            self::IN_TRAIL => 'Em trilha',
            self::INSUFICIENT_INCOME => 'Renda insuficiente',
            self::FOCUS_NOW => 'Focar agora',
            self::IN_SERVICE => 'Em atendimento',
            self::WAIT_PROPERTY => 'Aguardando imóvel',
            self::WAIT => 'Aguardando atendimento',
            self::LOST_CONTACT => 'Contato perdido',
        };
    }

    public function getColor(): string | array | null
    {
        return match ($this) {
            self::IN_TRAIL => 'success',
            self::INSUFICIENT_INCOME => 'warning',
            self::WAIT_PROPERTY => 'danger',
            self::IN_SERVICE => 'warning',
            self::FOCUS_NOW => 'danger',
            self::WAIT => 'danger',
            self::LOST_CONTACT => 'danger',
        };
    }
}
