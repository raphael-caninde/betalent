<?php

namespace App\Enums\Tools\AuraCalendar;

enum CalendarEventReminderTimeEnum: string
{
    case BEFORE_36H   = '36h_before';
    case BEFORE_24H   = '24h_before';
    case BEFORE_12H   = '12h_before';
    case BEFORE_01H   = '1h_before';
    case BEFORE_30MIN = '30min_before';
}
