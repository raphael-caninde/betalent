<?php

namespace App\Enums\Tools\AuraCalendar;

enum CalendarEventTypeEnum: string
{
    case ATENDIMENTO = 'atendimento';
    case TRIAGEM     = 'triagem';
    case OUTRO       = 'outro';
    case PACKAGE     = 'package';
    case INDIVIDUAL  = 'individual';
}
