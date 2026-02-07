<?php

namespace App\Enums\Patients;

enum PatientContactTypeEnum: string
{
    case RESPONSIBLE = 'responsible';
    case SECONDARY   = 'secondary';
    case EMERGENCY   = 'emergency';

    public function label(): string
    {
        return match ($this) {
            self::RESPONSIBLE => 'Responsável',
            self::SECONDARY   => 'Secundário',
            self::EMERGENCY   => 'Emergência',
        };
    }
}
