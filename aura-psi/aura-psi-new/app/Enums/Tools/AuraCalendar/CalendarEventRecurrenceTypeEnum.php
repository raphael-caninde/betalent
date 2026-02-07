<?php

namespace App\Enums\Tools\AuraCalendar;

enum CalendarEventRecurrenceTypeEnum: string
{
    case NONE     = 'none';
    case WEEKLY   = 'weekly';
    case BIWEEKLY = 'biweekly';
    case MONTHLY  = 'monthly';
    case CUSTOM   = 'custom';
}
