<?php

namespace App\Enums\Tools\AuraCalendar;

enum CalendarEventRecurrenceDurationEnum: string
{
    case END_OF_MONTH  = "end_of_month";
    case THREE_MONTHS  = "three_months_after";
    case TWELVE_MONTHS = "twelve_months_after";
}
