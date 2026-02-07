<?php

namespace App\Enums\Tools\Appointments;

enum AppointmentDayOfWeekEnum: string
{
    case MONDAY    = 'Segunda-feira';
    case TUESDAY   = 'Terça-feira';
    case WEDNESDAY = 'Quarta-feira';
    case THURSDAY  = 'Quinta-feira';
    case FRIDAY    = 'Sexta-feira';
    case Saturday  = 'Sábado';
}
